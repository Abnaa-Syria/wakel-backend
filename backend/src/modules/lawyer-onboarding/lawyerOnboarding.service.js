const prisma = require('../../config/database');
const { NotFoundError, BadRequestError } = require('../../common/errors/AppError');
const { ONBOARDING_STATUSES } = require('../../common/constants');
const { generateUniqueSlug } = require('../../common/helpers/slug');

class LawyerOnboardingService {
  /**
   * Get the current onboarding state for a lawyer.
   */
  async getOnboardingState(userId) {
    const profile = await prisma.lawyerProfile.findUnique({
      where: { userId },
      include: {
        specializations: { include: { specialization: true } },
        documents: true,
        education: true,
        experiences: true,
        certificates: true,
        media: true,
        governorate: true,
        area: true,
        country: true,
      },
    });

    if (!profile) throw new NotFoundError('Lawyer profile not found');

    const completeness = this._calculateCompleteness(profile);

    return {
      profile,
      completeness,
      onboardingStatus: profile.onboardingStatus,
      verificationStatus: profile.verificationStatus,
    };
  }

  /**
   * Step 1: Update personal/contact details.
   */
  async updateStep1(userId, data) {
    const profile = await this._getProfile(userId);

    const updated = await prisma.lawyerProfile.update({
      where: { userId },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        displayName: data.firstName && data.lastName ? `${data.firstName} ${data.lastName}` : profile.displayName,
        gender: data.gender,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : undefined,
        nationality: data.nationality,
        alternativePhone: data.alternativePhone,
        onboardingStatus: profile.onboardingStatus === ONBOARDING_STATUSES.DRAFT
          ? ONBOARDING_STATUSES.INCOMPLETE
          : profile.onboardingStatus,
      },
    });

    // Update user phone/email if provided
    if (data.phone) {
      await prisma.user.update({
        where: { id: userId },
        data: { phone: data.phone },
      });
    }

    return updated;
  }

  /**
   * Step 2: Update professional details.
   */
  async updateStep2(userId, data) {
    const profile = await this._getProfile(userId);

    // Generate slug if not yet set
    let profileSlug = profile.profileSlug;
    if (!profileSlug && (data.firstName || profile.firstName)) {
      const baseName = `${data.firstName || profile.firstName} ${data.lastName || profile.lastName || ''}`.trim();
      profileSlug = await generateUniqueSlug(baseName);
    }

    const updated = await prisma.lawyerProfile.update({
      where: { userId },
      data: {
        barRegistrationNumber: data.barRegistrationNumber,
        registrationGrade: data.registrationGrade,
        officeAddress: data.officeAddress,
        officeTitle: data.officeTitle,
        graduationYear: data.graduationYear,
        yearsOfExperience: data.yearsOfExperience,
        governorateId: data.governorateId,
        areaId: data.areaId,
        countryId: data.countryId,
        profileSlug,
      },
    });

    // Update specializations
    if (data.specializationIds && Array.isArray(data.specializationIds)) {
      // Remove existing
      await prisma.lawyerSpecialization.deleteMany({
        where: { lawyerProfileId: profile.id },
      });

      // Add new
      if (data.specializationIds.length > 0) {
        await prisma.lawyerSpecialization.createMany({
          data: data.specializationIds.map((specId) => ({
            lawyerProfileId: profile.id,
            specializationId: specId,
          })),
        });
      }
    }

    return updated;
  }

  /**
   * Step 3: Upload documents — handled via document upload endpoints.
   * This method just validates that required docs exist.
   */
  async validateStep3(userId) {
    const profile = await this._getProfile(userId);
    const docs = await prisma.lawyerDocument.findMany({
      where: { lawyerProfileId: profile.id },
    });

    const docTypes = docs.map((d) => d.documentType);
    const requiredDocs = ['BAR_ASSOCIATION_CARD', 'NATIONAL_ID_FRONT', 'NATIONAL_ID_BACK'];
    const missingDocs = requiredDocs.filter((d) => !docTypes.includes(d));

    return {
      documents: docs,
      isComplete: missingDocs.length === 0,
      missingDocuments: missingDocs,
    };
  }

  /**
   * Step 4: Education, experience, certificates — handled via sub-module endpoints.
   */
  async getStep4Data(userId) {
    const profile = await this._getProfile(userId);
    const [education, experiences, certificates] = await Promise.all([
      prisma.lawyerEducation.findMany({ where: { lawyerProfileId: profile.id } }),
      prisma.lawyerExperience.findMany({ where: { lawyerProfileId: profile.id } }),
      prisma.lawyerCertificate.findMany({ where: { lawyerProfileId: profile.id } }),
    ]);

    return { education, experiences, certificates };
  }

  /**
   * Step 5: Media (profile image, office images, intro videos).
   */
  async getStep5Data(userId) {
    const profile = await this._getProfile(userId);
    const media = await prisma.lawyerMedia.findMany({
      where: { lawyerProfileId: profile.id },
      orderBy: { sortOrder: 'asc' },
    });

    return { media, profileImageUrl: profile.profileImageUrl };
  }

  /**
   * Submit onboarding for review.
   */
  async submitOnboarding(userId) {
    const profile = await this._getProfile(userId);

    // Check completeness
    const completeness = this._calculateCompleteness(profile);
    if (completeness < 70) {
      throw new BadRequestError(`Profile completeness is ${completeness}%. Minimum 70% required to submit.`);
    }

    if (profile.onboardingStatus === ONBOARDING_STATUSES.SUBMITTED ||
        profile.onboardingStatus === ONBOARDING_STATUSES.UNDER_REVIEW) {
      throw new BadRequestError('Onboarding is already submitted or under review');
    }

    if (profile.onboardingStatus === ONBOARDING_STATUSES.APPROVED) {
      throw new BadRequestError('Onboarding is already approved');
    }

    return prisma.lawyerProfile.update({
      where: { userId },
      data: {
        onboardingStatus: ONBOARDING_STATUSES.SUBMITTED,
        verificationStatus: 'PENDING',
        profileCompleteness: completeness,
      },
    });
  }

  /**
   * Admin: Approve a lawyer's onboarding.
   */
  async approveOnboarding(profileId, adminId) {
    const profile = await prisma.lawyerProfile.findUnique({ where: { id: profileId } });
    if (!profile) throw new NotFoundError('Lawyer profile not found');

    return prisma.lawyerProfile.update({
      where: { id: profileId },
      data: {
        onboardingStatus: ONBOARDING_STATUSES.APPROVED,
        verificationStatus: 'VERIFIED',
        isPubliclyVisible: true,
        approvedAt: new Date(),
        rejectionNotes: null,
      },
    });
  }

  /**
   * Admin: Reject a lawyer's onboarding.
   */
  async rejectOnboarding(profileId, rejectionNotes, adminId) {
    const profile = await prisma.lawyerProfile.findUnique({ where: { id: profileId } });
    if (!profile) throw new NotFoundError('Lawyer profile not found');

    return prisma.lawyerProfile.update({
      where: { id: profileId },
      data: {
        onboardingStatus: ONBOARDING_STATUSES.REJECTED,
        verificationStatus: 'REJECTED',
        isPubliclyVisible: false,
        rejectedAt: new Date(),
        rejectionNotes,
      },
    });
  }

  // ============================
  // PRIVATE HELPERS
  // ============================

  async _getProfile(userId) {
    const profile = await prisma.lawyerProfile.findUnique({
      where: { userId },
      include: {
        specializations: true,
        documents: true,
        education: true,
        experiences: true,
        certificates: true,
        media: true,
      },
    });

    if (!profile) throw new NotFoundError('Lawyer profile not found');
    return profile;
  }

  _calculateCompleteness(profile) {
    let total = 0;
    let filled = 0;

    // Step 1: Personal details (25%)
    const step1Fields = ['firstName', 'lastName', 'gender', 'dateOfBirth', 'nationality'];
    total += step1Fields.length;
    filled += step1Fields.filter((f) => profile[f] != null).length;

    // Step 2: Professional details (25%)
    const step2Fields = ['barRegistrationNumber', 'registrationGrade', 'officeAddress', 'yearsOfExperience', 'governorateId'];
    total += step2Fields.length;
    filled += step2Fields.filter((f) => profile[f] != null).length;
    // Specializations
    total += 1;
    if (profile.specializations && profile.specializations.length > 0) filled += 1;

    // Step 3: Documents (20%)
    total += 3;
    if (profile.documents) {
      const docTypes = profile.documents.map((d) => d.documentType);
      if (docTypes.includes('BAR_ASSOCIATION_CARD')) filled += 1;
      if (docTypes.includes('NATIONAL_ID_FRONT')) filled += 1;
      if (docTypes.includes('NATIONAL_ID_BACK')) filled += 1;
    }

    // Step 4: Education/Experience (15%)
    total += 2;
    if (profile.education && profile.education.length > 0) filled += 1;
    if (profile.experiences && profile.experiences.length > 0) filled += 1;

    // Step 5: Media (15%)
    total += 2;
    if (profile.profileImageUrl) filled += 1;
    if (profile.media && profile.media.length > 0) filled += 1;

    return Math.round((filled / total) * 100);
  }
}

module.exports = new LawyerOnboardingService();

