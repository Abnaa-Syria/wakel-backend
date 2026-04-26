const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Wakel Platform database...');

  // ============================
  // Countries
  // ============================
  const saudiArabia = await prisma.country.upsert({
    where: { code: 'SA' },
    update: {},
    create: { nameEn: 'Saudi Arabia', nameAr: 'المملكة العربية السعودية', code: 'SA', phoneCode: '+966', isActive: true, sortOrder: 1 },
  });

  const egypt = await prisma.country.upsert({
    where: { code: 'EG' },
    update: {},
    create: { nameEn: 'Egypt', nameAr: 'مصر', code: 'EG', phoneCode: '+20', isActive: true, sortOrder: 2 },
  });

  const uae = await prisma.country.upsert({
    where: { code: 'AE' },
    update: {},
    create: { nameEn: 'United Arab Emirates', nameAr: 'الإمارات العربية المتحدة', code: 'AE', phoneCode: '+971', isActive: true, sortOrder: 3 },
  });

  const kuwait = await prisma.country.upsert({
    where: { code: 'KW' },
    update: {},
    create: { nameEn: 'Kuwait', nameAr: 'الكويت', code: 'KW', phoneCode: '+965', isActive: true, sortOrder: 4 },
  });

  console.log('✅ Countries seeded');

  // ============================
  // Languages
  // ============================
  await prisma.language.upsert({ where: { code: 'ar' }, update: {}, create: { nameEn: 'Arabic', nameAr: 'العربية', code: 'ar', isActive: true, sortOrder: 1 } });
  await prisma.language.upsert({ where: { code: 'en' }, update: {}, create: { nameEn: 'English', nameAr: 'الإنجليزية', code: 'en', isActive: true, sortOrder: 2 } });
  console.log('✅ Languages seeded');

  // ============================
  // Governorates & Areas (Saudi Arabia)
  // ============================
  const riyadh = await prisma.governorate.create({ data: { nameEn: 'Riyadh', nameAr: 'الرياض', countryId: saudiArabia.id, sortOrder: 1 } });
  const jeddah = await prisma.governorate.create({ data: { nameEn: 'Jeddah', nameAr: 'جدة', countryId: saudiArabia.id, sortOrder: 2 } });
  const makkah = await prisma.governorate.create({ data: { nameEn: 'Makkah', nameAr: 'مكة المكرمة', countryId: saudiArabia.id, sortOrder: 3 } });
  const madinah = await prisma.governorate.create({ data: { nameEn: 'Madinah', nameAr: 'المدينة المنورة', countryId: saudiArabia.id, sortOrder: 4 } });
  const dammam = await prisma.governorate.create({ data: { nameEn: 'Dammam', nameAr: 'الدمام', countryId: saudiArabia.id, sortOrder: 5 } });

  // Areas
  await prisma.area.createMany({
    data: [
      { nameEn: 'Al Olaya', nameAr: 'العليا', governorateId: riyadh.id, sortOrder: 1 },
      { nameEn: 'Al Malaz', nameAr: 'الملز', governorateId: riyadh.id, sortOrder: 2 },
      { nameEn: 'Al Sulimaniyah', nameAr: 'السليمانية', governorateId: riyadh.id, sortOrder: 3 },
      { nameEn: 'Al Hamra', nameAr: 'الحمراء', governorateId: jeddah.id, sortOrder: 1 },
      { nameEn: 'Al Rawdah', nameAr: 'الروضة', governorateId: jeddah.id, sortOrder: 2 },
      { nameEn: 'Al Aziziyah', nameAr: 'العزيزية', governorateId: makkah.id, sortOrder: 1 },
      { nameEn: 'Al Haram', nameAr: 'الحرم', governorateId: madinah.id, sortOrder: 1 },
      { nameEn: 'Al Faisaliyah', nameAr: 'الفيصلية', governorateId: dammam.id, sortOrder: 1 },
    ],
  });
  console.log('✅ Governorates & Areas seeded');

  // ============================
  // Specializations
  // ============================
  const specializations = [
    { nameEn: 'Criminal Law', nameAr: 'القانون الجنائي', slug: 'criminal-law', sortOrder: 1 },
    { nameEn: 'Family Law', nameAr: 'قانون الأسرة', slug: 'family-law', sortOrder: 2 },
    { nameEn: 'Commercial Law', nameAr: 'القانون التجاري', slug: 'commercial-law', sortOrder: 3 },
    { nameEn: 'Real Estate Law', nameAr: 'القانون العقاري', slug: 'real-estate-law', sortOrder: 4 },
    { nameEn: 'Labor Law', nameAr: 'قانون العمل', slug: 'labor-law', sortOrder: 5 },
    { nameEn: 'Administrative Law', nameAr: 'القانون الإداري', slug: 'administrative-law', sortOrder: 6 },
    { nameEn: 'Intellectual Property', nameAr: 'الملكية الفكرية', slug: 'intellectual-property', sortOrder: 7 },
    { nameEn: 'Banking & Finance', nameAr: 'القانون المصرفي والمالي', slug: 'banking-finance', sortOrder: 8 },
    { nameEn: 'Insurance Law', nameAr: 'قانون التأمين', slug: 'insurance-law', sortOrder: 9 },
    { nameEn: 'International Law', nameAr: 'القانون الدولي', slug: 'international-law', sortOrder: 10 },
    { nameEn: 'Personal Status', nameAr: 'الأحوال الشخصية', slug: 'personal-status', sortOrder: 11 },
    { nameEn: 'Traffic Law', nameAr: 'قانون المرور', slug: 'traffic-law', sortOrder: 12 },
  ];

  for (const spec of specializations) {
    await prisma.specialization.upsert({ where: { slug: spec.slug }, update: {}, create: spec });
  }
  console.log('✅ Specializations seeded');

  // ============================
  // FAQs
  // ============================
  await prisma.fAQ.createMany({
    data: [
      { questionEn: 'How do I register as a client?', questionAr: 'كيف أسجل كعميل؟', answerEn: 'Click on the sign up button, fill in your details, and verify your email with the OTP code.', answerAr: 'اضغط على زر التسجيل، أدخل بياناتك، وقم بتأكيد بريدك الإلكتروني بكود التحقق.', category: 'general', sortOrder: 1 },
      { questionEn: 'How do I find a lawyer?', questionAr: 'كيف أجد محامياً؟', answerEn: 'Use the search feature to find lawyers by specialization, location, or name. You can also submit a request.', answerAr: 'استخدم ميزة البحث للعثور على محامين حسب التخصص أو الموقع أو الاسم. يمكنك أيضاً تقديم طلب.', category: 'general', sortOrder: 2 },
      { questionEn: 'How does the lawyer verification work?', questionAr: 'كيف يعمل التحقق من المحامي؟', answerEn: 'Lawyers must complete their profile and submit required documents. Our admin team reviews and verifies their credentials.', answerAr: 'يجب على المحامين إكمال ملفهم الشخصي وتقديم المستندات المطلوبة. يقوم فريقنا بمراجعة والتحقق من بياناتهم.', category: 'lawyers', sortOrder: 3 },
      { questionEn: 'What are the subscription plans?', questionAr: 'ما هي خطط الاشتراك؟', answerEn: 'We offer monthly and yearly subscription plans for lawyers with various features. Visit the plans page for details.', answerAr: 'نقدم خطط اشتراك شهرية وسنوية للمحامين مع ميزات متنوعة. قم بزيارة صفحة الخطط للتفاصيل.', category: 'subscriptions', sortOrder: 4 },
      { questionEn: 'How can I submit a legal request?', questionAr: 'كيف يمكنني تقديم طلب قانوني؟', answerEn: 'Navigate to the request section, choose the type (consultation or attendance), and follow the multi-step form.', answerAr: 'انتقل إلى قسم الطلبات، اختر النوع (استشارة أو حضور)، واتبع النموذج متعدد الخطوات.', category: 'requests', sortOrder: 5 },
    ],
  });
  console.log('✅ FAQs seeded');

  // ============================
  // Plans
  // ============================
  const basicMonthly = await prisma.plan.create({
    data: {
      nameEn: 'Basic Monthly', nameAr: 'الباقة الأساسية الشهرية',
      descriptionEn: 'Basic features for getting started', descriptionAr: 'ميزات أساسية للبدء',
      cycle: 'MONTHLY', price: 99.00, currency: 'SAR', isActive: true, sortOrder: 1,
      features: { create: [
        { featureEn: 'Profile listing', featureAr: 'عرض الملف الشخصي', isIncluded: true, sortOrder: 1 },
        { featureEn: 'Up to 10 proposals/month', featureAr: 'حتى 10 عروض شهرياً', isIncluded: true, sortOrder: 2 },
        { featureEn: 'Basic messaging', featureAr: 'الرسائل الأساسية', isIncluded: true, sortOrder: 3 },
        { featureEn: 'Priority listing', featureAr: 'أولوية العرض', isIncluded: false, sortOrder: 4 },
      ] },
    },
  });

  const proMonthly = await prisma.plan.create({
    data: {
      nameEn: 'Professional Monthly', nameAr: 'الباقة الاحترافية الشهرية',
      descriptionEn: 'Advanced features for professionals', descriptionAr: 'ميزات متقدمة للمحترفين',
      cycle: 'MONTHLY', price: 199.00, currency: 'SAR', isActive: true, sortOrder: 2,
      features: { create: [
        { featureEn: 'Profile listing', featureAr: 'عرض الملف الشخصي', isIncluded: true, sortOrder: 1 },
        { featureEn: 'Unlimited proposals', featureAr: 'عروض غير محدودة', isIncluded: true, sortOrder: 2 },
        { featureEn: 'Priority messaging', featureAr: 'أولوية الرسائل', isIncluded: true, sortOrder: 3 },
        { featureEn: 'Priority listing', featureAr: 'أولوية العرض', isIncluded: true, sortOrder: 4 },
        { featureEn: 'Profile badge', featureAr: 'شارة الملف الشخصي', isIncluded: true, sortOrder: 5 },
      ] },
    },
  });

  const proYearly = await prisma.plan.create({
    data: {
      nameEn: 'Professional Yearly', nameAr: 'الباقة الاحترافية السنوية',
      descriptionEn: 'Best value - yearly professional plan', descriptionAr: 'أفضل قيمة - الباقة السنوية الاحترافية',
      cycle: 'YEARLY', price: 1799.00, currency: 'SAR', isActive: true, sortOrder: 3,
      features: { create: [
        { featureEn: 'All Professional features', featureAr: 'جميع مميزات الباقة الاحترافية', isIncluded: true, sortOrder: 1 },
        { featureEn: 'Save 25% compared to monthly', featureAr: 'وفر 25% مقارنة بالشهري', isIncluded: true, sortOrder: 2 },
        { featureEn: 'Dedicated support', featureAr: 'دعم مخصص', isIncluded: true, sortOrder: 3 },
      ] },
    },
  });
  console.log('✅ Plans seeded');

  // ============================
  // Super Admin
  // ============================
  const adminPassword = await bcrypt.hash('Admin@12345', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@wakel.com' },
    update: {},
    create: {
      email: 'admin@wakel.com', phone: '+966500000001', passwordHash: adminPassword,
      role: 'SUPER_ADMIN', status: 'ACTIVE', emailVerified: true, phoneVerified: true,
      countryId: saudiArabia.id,
    },
  });
  console.log('✅ Super Admin seeded: admin@wakel.com / Admin@12345');

  // ============================
  // Demo Client
  // ============================
  const clientPassword = await bcrypt.hash('Client@12345', 12);
  const demoClient = await prisma.user.upsert({
    where: { email: 'client@wakel.com' },
    update: {},
    create: {
      email: 'client@wakel.com', phone: '+966500000002', passwordHash: clientPassword,
      role: 'CLIENT', status: 'ACTIVE', emailVerified: true, phoneVerified: true,
      countryId: saudiArabia.id,
      clientProfile: {
        create: { firstName: 'أحمد', lastName: 'محمد', displayName: 'أحمد محمد', governorateId: riyadh.id },
      },
    },
  });
  console.log('✅ Demo Client seeded: client@wakel.com / Client@12345');

  // ============================
  // Demo Lawyers
  // ============================
  const lawyerPassword = await bcrypt.hash('Lawyer@12345', 12);
  const allSpecs = await prisma.specialization.findMany();

  const demoLawyer1 = await prisma.user.upsert({
    where: { email: 'lawyer1@wakel.com' },
    update: {},
    create: {
      email: 'lawyer1@wakel.com', phone: '+966500000003', passwordHash: lawyerPassword,
      role: 'LAWYER', status: 'ACTIVE', emailVerified: true, phoneVerified: true,
      countryId: saudiArabia.id,
      lawyerProfile: {
        create: {
          firstName: 'خالد', lastName: 'العتيبي', displayName: 'خالد العتيبي',
          professionalTitle: 'محامي ومستشار قانوني', bio: 'محامي متخصص في القانون التجاري والعقاري مع خبرة تزيد عن 15 عاماً في المملكة العربية السعودية. حاصل على ماجستير في القانون من جامعة الملك سعود.',
          profileSlug: 'khaled-alotaibi', gender: 'MALE', dateOfBirth: new Date('1980-05-15'),
          nationality: 'Saudi', barRegistrationNumber: 'BAR-2005-001', registrationGrade: 'A',
          officeAddress: 'طريق الملك فهد، حي العليا، الرياض', officeTitle: 'مكتب العتيبي للمحاماة',
          yearsOfExperience: 15, consultationPriceFrom: 200, consultationPriceTo: 500,
          governorateId: riyadh.id, countryId: saudiArabia.id,
          onboardingStatus: 'APPROVED', verificationStatus: 'VERIFIED',
          profileCompleteness: 95, isPubliclyVisible: true, approvedAt: new Date(),
        },
      },
    },
    include: { lawyerProfile: true },
  });

  // Add specializations to lawyer
  if (demoLawyer1.lawyerProfile) {
    const specIds = allSpecs.slice(0, 3).map((s) => s.id);
    for (const specId of specIds) {
      await prisma.lawyerSpecialization.upsert({
        where: { lawyerProfileId_specializationId: { lawyerProfileId: demoLawyer1.lawyerProfile.id, specializationId: specId } },
        update: {},
        create: { lawyerProfileId: demoLawyer1.lawyerProfile.id, specializationId: specId },
      });
    }
  }

  const demoLawyer2 = await prisma.user.upsert({
    where: { email: 'lawyer2@wakel.com' },
    update: {},
    create: {
      email: 'lawyer2@wakel.com', phone: '+966500000004', passwordHash: lawyerPassword,
      role: 'LAWYER', status: 'ACTIVE', emailVerified: true, phoneVerified: true,
      countryId: saudiArabia.id,
      lawyerProfile: {
        create: {
          firstName: 'سارة', lastName: 'الحربي', displayName: 'سارة الحربي',
          professionalTitle: 'محامية متخصصة في قانون الأسرة', bio: 'محامية متخصصة في قضايا الأسرة والأحوال الشخصية مع خبرة 10 سنوات.',
          profileSlug: 'sarah-alharbi', gender: 'FEMALE', dateOfBirth: new Date('1988-03-20'),
          nationality: 'Saudi', barRegistrationNumber: 'BAR-2010-042', registrationGrade: 'B',
          officeAddress: 'شارع التحلية، حي السلامة، جدة', officeTitle: 'مكتب الحربي للاستشارات القانونية',
          yearsOfExperience: 10, consultationPriceFrom: 150, consultationPriceTo: 400,
          governorateId: jeddah.id, countryId: saudiArabia.id,
          onboardingStatus: 'APPROVED', verificationStatus: 'VERIFIED',
          profileCompleteness: 90, isPubliclyVisible: true, approvedAt: new Date(),
        },
      },
    },
    include: { lawyerProfile: true },
  });

  if (demoLawyer2.lawyerProfile) {
    const specIds = allSpecs.slice(1, 4).map((s) => s.id);
    for (const specId of specIds) {
      await prisma.lawyerSpecialization.upsert({
        where: { lawyerProfileId_specializationId: { lawyerProfileId: demoLawyer2.lawyerProfile.id, specializationId: specId } },
        update: {},
        create: { lawyerProfileId: demoLawyer2.lawyerProfile.id, specializationId: specId },
      });
    }
  }
  console.log('✅ Demo Lawyers seeded: lawyer1@wakel.com, lawyer2@wakel.com / Lawyer@12345');

  // ============================
  // Demo Legal Requests
  // ============================
  const clientProfile = await prisma.clientProfile.findFirst({ where: { user: { email: 'client@wakel.com' } } });
  if (clientProfile) {
    await prisma.legalRequest.create({
      data: {
        clientProfileId: clientProfile.id,
        requestType: 'CONSULTATION',
        title: 'استشارة قانونية في نزاع تجاري',
        description: 'أحتاج إلى استشارة قانونية بخصوص نزاع تجاري مع شريك في العمل حول توزيع الأرباح',
        status: 'OPEN',
        specializationId: allSpecs.find((s) => s.slug === 'commercial-law')?.id,
        governorateId: riyadh.id,
        budgetMin: 300,
        budgetMax: 1000,
        publishedAt: new Date(),
        currentStep: 3,
      },
    });

    await prisma.legalRequest.create({
      data: {
        clientProfileId: clientProfile.id,
        requestType: 'ATTENDANCE',
        title: 'حضور جلسة محكمة عقارية',
        description: 'أحتاج محامي لحضور جلسة محكمة بخصوص نزاع عقاري في الرياض',
        status: 'OPEN',
        specializationId: allSpecs.find((s) => s.slug === 'real-estate-law')?.id,
        governorateId: riyadh.id,
        courtName: 'المحكمة العامة بالرياض',
        budgetMin: 500,
        budgetMax: 2000,
        preferredDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        publishedAt: new Date(),
        currentStep: 3,
      },
    });
  }
  console.log('✅ Demo Legal Requests seeded');

  // ============================
  // Demo Reviews
  // ============================
  if (clientProfile && demoLawyer1.lawyerProfile) {
    await prisma.review.create({
      data: {
        lawyerProfileId: demoLawyer1.lawyerProfile.id,
        clientProfileId: clientProfile.id,
        score: 5,
        title: 'محامي ممتاز',
        comment: 'خبرة واسعة وتعامل محترف. أنصح بالتعامل معه بشدة.',
        moderationStatus: 'APPROVED',
      },
    });

    // Create rating summary
    await prisma.ratingSummary.upsert({
      where: { lawyerProfileId: demoLawyer1.lawyerProfile.id },
      create: { lawyerProfileId: demoLawyer1.lawyerProfile.id, averageScore: 5.00, totalReviews: 1, fiveStarCount: 1 },
      update: {},
    });
  }
  console.log('✅ Demo Reviews seeded');

  // ============================
  // System Settings
  // ============================
  const settings = [
    { key: 'platform_name', value: 'Wakel Platform', group: 'general', description: 'Platform display name' },
    { key: 'platform_name_ar', value: 'منصة وّكل', group: 'general', description: 'Arabic platform name' },
    { key: 'default_language', value: 'ar', group: 'general', description: 'Default platform language' },
    { key: 'support_email', value: 'support@wakel.com', group: 'contact', description: 'Support email address' },
    { key: 'support_phone', value: '+966123456789', group: 'contact', description: 'Support phone number' },
  ];

  for (const setting of settings) {
    await prisma.systemSetting.upsert({ where: { key: setting.key }, update: {}, create: setting });
  }
  console.log('✅ System Settings seeded');

  // ============================
  // Lawyer Profiles - Extra Details (Education, Experience, Certificates, Media, Documents)
  // ============================
  if (demoLawyer1.lawyerProfile && demoLawyer2.lawyerProfile) {
    // Create sample education records
    const existingEducation = await prisma.lawyerEducation.count();
    if (existingEducation === 0) {
      await prisma.lawyerEducation.createMany({
        data: [
          {
            lawyerProfileId: demoLawyer1.lawyerProfile.id,
            universityName: 'جامعة الملك سعود',
            degree: 'بكالوريوس قانون',
            fieldOfStudy: 'القانون التجاري',
            startYear: 1998,
            endYear: 2002,
            description: 'دراسة متخصصة في القانون التجاري والأنظمة السعودية.',
          },
          {
            lawyerProfileId: demoLawyer1.lawyerProfile.id,
            universityName: 'جامعة الملك سعود',
            degree: 'ماجستير قانون',
            fieldOfStudy: 'القانون العقاري',
            startYear: 2002,
            endYear: 2004,
            description: 'بحث معمق في قضايا العقار والنزاعات العقارية.',
          },
          {
            lawyerProfileId: demoLawyer2.lawyerProfile.id,
            universityName: 'جامعة الملك عبدالعزيز',
            degree: 'بكالوريوس قانون',
            fieldOfStudy: 'قانون الأسرة',
            startYear: 2006,
            endYear: 2010,
            description: 'تركيز على قضايا الأحوال الشخصية وقانون الأسرة.',
          },
        ],
      });
    }

    // Create sample experience records
    const existingExperience = await prisma.lawyerExperience.count();
    if (existingExperience === 0) {
      await prisma.lawyerExperience.createMany({
        data: [
          {
            lawyerProfileId: demoLawyer1.lawyerProfile.id,
            title: 'محامٍ متخصص في القضايا التجارية',
            organization: 'مكتب العتيبي للمحاماة',
            description: 'التمثيل القانوني في نزاعات الشركاء، العقود التجارية، والتحكيم.',
            startYear: 2005,
            isCurrent: true,
          },
          {
            lawyerProfileId: demoLawyer2.lawyerProfile.id,
            title: 'محامية قضايا أحوال شخصية',
            organization: 'مكتب الحربي للاستشارات القانونية',
            description: 'معالجة قضايا الطلاق، الحضانة، والنفقة.',
            startYear: 2012,
            isCurrent: true,
          },
        ],
      });
    }

    // Create sample certificates
    const existingCertificates = await prisma.lawyerCertificate.count();
    if (existingCertificates === 0) {
      await prisma.lawyerCertificate.createMany({
        data: [
          {
            lawyerProfileId: demoLawyer1.lawyerProfile.id,
            title: 'دورة متقدمة في التحكيم التجاري',
            issuingBody: 'مركز التحكيم التجاري الخليجي',
            issueDate: new Date('2015-03-01'),
            description: 'برنامج مكثف حول آليات التحكيم التجاري الدولي.',
          },
          {
            lawyerProfileId: demoLawyer2.lawyerProfile.id,
            title: 'شهادة في الوساطة الأسرية',
            issuingBody: 'معهد الدراسات القضائية',
            issueDate: new Date('2018-09-15'),
            description: 'تدريب على مهارات الوساطة والتسوية الودية في النزاعات الأسرية.',
          },
        ],
      });
    }

    // Create sample media (profile & office images, intro video)
    const existingMedia = await prisma.lawyerMedia.count();
    if (existingMedia === 0) {
      await prisma.lawyerMedia.createMany({
        data: [
          {
            lawyerProfileId: demoLawyer1.lawyerProfile.id,
            mediaType: 'PROFILE_IMAGE',
            url: 'https://dummyimage.com/400x400/0f766e/ffffff&text=Khaled',
            title: 'صورة شخصية',
            description: 'الصورة الرسمية لخالد العتيبي.',
            sortOrder: 1,
          },
          {
            lawyerProfileId: demoLawyer1.lawyerProfile.id,
            mediaType: 'OFFICE_IMAGE',
            url: 'https://dummyimage.com/800x400/0369a1/ffffff&text=Alotaibi+Law+Office',
            title: 'مكتب العتيبي للمحاماة',
            description: 'واجهة المكتب في حي العليا بالرياض.',
            sortOrder: 2,
          },
          {
            lawyerProfileId: demoLawyer2.lawyerProfile.id,
            mediaType: 'PROFILE_IMAGE',
            url: 'https://dummyimage.com/400x400/9333ea/ffffff&text=Sarah',
            title: 'صورة شخصية',
            description: 'الصورة الرسمية لسارة الحربي.',
            sortOrder: 1,
          },
          {
            lawyerProfileId: demoLawyer2.lawyerProfile.id,
            mediaType: 'INTRO_VIDEO',
            url: 'https://example.com/videos/sarah-intro.mp4',
            title: 'نبذة تعريفية عن سارة الحربي',
            description: 'فيديو تعريفي عن خبرتها في قضايا الأسرة.',
            sortOrder: 2,
          },
        ],
      });
    }

    // Create sample verified documents
    const existingDocs = await prisma.lawyerDocument.count();
    if (existingDocs === 0) {
      await prisma.lawyerDocument.createMany({
        data: [
          {
            lawyerProfileId: demoLawyer1.lawyerProfile.id,
            documentType: 'BAR_ASSOCIATION_CARD',
            fileUrl: 'https://example.com/docs/khaled-bar-card.pdf',
            fileName: 'khaled-bar-card.pdf',
            mimeType: 'application/pdf',
            isVerified: true,
            notes: 'تم التحقق من عضوية هيئة المحامين.',
          },
          {
            lawyerProfileId: demoLawyer2.lawyerProfile.id,
            documentType: 'BAR_ASSOCIATION_CARD',
            fileUrl: 'https://example.com/docs/sarah-bar-card.pdf',
            fileName: 'sarah-bar-card.pdf',
            mimeType: 'application/pdf',
            isVerified: true,
            notes: 'تم التحقق من عضوية هيئة المحامين.',
          },
        ],
      });
    }
  }
  console.log('✅ Lawyer extended details seeded');

  // ============================
  // Additional Demo Users (Admin, Support, Extra Clients)
  // ============================
  const extraPassword = await bcrypt.hash('Demo@12345', 12);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin2@wakel.com' },
    update: {},
    create: {
      email: 'admin2@wakel.com',
      phone: '+966500000010',
      passwordHash: extraPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
      emailVerified: true,
      phoneVerified: true,
      countryId: saudiArabia.id,
    },
  });

  const supportUser = await prisma.user.upsert({
    where: { email: 'support@wakel.com' },
    update: {},
    create: {
      email: 'support@wakel.com',
      phone: '+966500000011',
      passwordHash: extraPassword,
      role: 'SUPPORT_AGENT',
      status: 'ACTIVE',
      emailVerified: true,
      phoneVerified: true,
      countryId: saudiArabia.id,
    },
  });

  const extraClient1 = await prisma.user.upsert({
    where: { email: 'client2@wakel.com' },
    update: {},
    create: {
      email: 'client2@wakel.com',
      phone: '+966500000012',
      passwordHash: extraPassword,
      role: 'CLIENT',
      status: 'ACTIVE',
      emailVerified: true,
      phoneVerified: true,
      countryId: saudiArabia.id,
      clientProfile: {
        create: {
          firstName: 'محمد',
          lastName: 'العنزي',
          displayName: 'محمد العنزي',
          governorateId: jeddah.id,
        },
      },
    },
  });

  const extraClient2 = await prisma.user.upsert({
    where: { email: 'client3@wakel.com' },
    update: {},
    create: {
      email: 'client3@wakel.com',
      phone: '+966500000013',
      passwordHash: extraPassword,
      role: 'CLIENT',
      status: 'ACTIVE',
      emailVerified: true,
      phoneVerified: true,
      countryId: saudiArabia.id,
      clientProfile: {
        create: {
          firstName: 'نورة',
          lastName: 'السبيعي',
          displayName: 'نورة السبيعي',
          governorateId: makkah.id,
        },
      },
    },
  });
  console.log('✅ Extra users (admin, support, clients) seeded');

  // ============================
  // Additional Demo Lawyers with different onboarding/verification statuses
  // ============================
  const lawyerPassword2 = await bcrypt.hash('Lawyer2@12345', 12);

  const demoLawyer3 = await prisma.user.upsert({
    where: { email: 'lawyer3@wakel.com' },
    update: {},
    create: {
      email: 'lawyer3@wakel.com',
      phone: '+966500000014',
      passwordHash: lawyerPassword2,
      role: 'LAWYER',
      status: 'ACTIVE',
      emailVerified: true,
      phoneVerified: true,
      countryId: saudiArabia.id,
      lawyerProfile: {
        create: {
          firstName: 'عبدالله',
          lastName: 'الغامدي',
          displayName: 'عبدالله الغامدي',
          professionalTitle: 'محامٍ قيد المراجعة',
          bio: 'محامٍ شاب في طور الانضمام إلى المنصة، متخصص في قضايا العمل.',
          profileSlug: 'abdullah-alghamdi',
          gender: 'MALE',
          nationality: 'Saudi',
          officeAddress: 'حي النسيم، الرياض',
          officeTitle: 'مكتب الغامدي للمحاماة',
          governorateId: riyadh.id,
          countryId: saudiArabia.id,
          onboardingStatus: 'UNDER_REVIEW',
          verificationStatus: 'PENDING',
          profileCompleteness: 70,
          isPubliclyVisible: false,
        },
      },
    },
    include: { lawyerProfile: true },
  });

  const demoLawyer4 = await prisma.user.upsert({
    where: { email: 'lawyer4@wakel.com' },
    update: {},
    create: {
      email: 'lawyer4@wakel.com',
      phone: '+966500000015',
      passwordHash: lawyerPassword2,
      role: 'LAWYER',
      status: 'ACTIVE',
      emailVerified: true,
      phoneVerified: true,
      countryId: saudiArabia.id,
      lawyerProfile: {
        create: {
          firstName: 'فيصل',
          lastName: 'الدوسري',
          displayName: 'فيصل الدوسري',
          professionalTitle: 'محامٍ مرفوض',
          bio: 'محامٍ لم يستكمل المتطلبات اللازمة لقبول الملف.',
          profileSlug: 'faisal-aldosari',
          gender: 'MALE',
          nationality: 'Saudi',
          officeAddress: 'حي الحمراء، الدمام',
          officeTitle: 'مكتب الدوسري',
          governorateId: dammam.id,
          countryId: saudiArabia.id,
          onboardingStatus: 'REJECTED',
          verificationStatus: 'REJECTED',
          rejectionNotes: 'نقص في المستندات المطلوبة وعدم تطابق البيانات.',
          profileCompleteness: 40,
          isPubliclyVisible: false,
        },
      },
    },
    include: { lawyerProfile: true },
  });

  console.log('✅ Additional demo lawyers seeded');

  // ============================
  // Enriched Demo Legal Requests (all statuses & types)
  // ============================
  const clientProfiles = await prisma.clientProfile.findMany({
    where: { user: { email: { in: ['client@wakel.com', 'client2@wakel.com', 'client3@wakel.com'] } } },
    include: { user: true },
  });

  // Only seed complex requests if we don't already have many
  const existingRequests = await prisma.legalRequest.count();
  if (existingRequests < 10 && clientProfiles.length > 0) {
    const baseClient = clientProfiles[0];

    await prisma.legalRequest.createMany({
      data: [
        // Draft request (not yet published)
        {
          clientProfileId: baseClient.id,
          requestType: 'CONSULTATION',
          title: 'مسودة استشارة في قضية مرورية',
          description: 'لم يتم استكمال التفاصيل بعد.',
          status: 'DRAFT',
          specializationId: allSpecs.find((s) => s.slug === 'traffic-law')?.id,
          governorateId: riyadh.id,
          budgetMin: 100,
          budgetMax: 300,
          currentStep: 1,
        },
        // Published / Open request
        {
          clientProfileId: baseClient.id,
          requestType: 'CONSULTATION',
          title: 'استشارة طلاق وحضانة',
          description: 'أرغب في معرفة حقوقي القانونية في قضايا الطلاق والحضانة.',
          status: 'OPEN',
          specializationId: allSpecs.find((s) => s.slug === 'family-law')?.id,
          governorateId: jeddah.id,
          budgetMin: 200,
          budgetMax: 600,
          publishedAt: new Date(),
          currentStep: 3,
        },
        // Under review
        {
          clientProfileId: baseClient.id,
          requestType: 'DEPUTIZATION',
          title: 'طلب وكالة عامة',
          description: 'أحتاج إعداد وكالة عامة لشريكي في العمل.',
          status: 'UNDER_REVIEW',
          specializationId: allSpecs.find((s) => s.slug === 'commercial-law')?.id,
          governorateId: riyadh.id,
          budgetMin: 300,
          budgetMax: 800,
          publishedAt: new Date(),
          currentStep: 2,
        },
        // Assigned
        {
          clientProfileId: baseClient.id,
          requestType: 'ATTENDANCE',
          title: 'حضور جلسة في محكمة الأحوال الشخصية',
          description: 'حضور جلسة بخصوص نفقة وحضانة في جدة.',
          status: 'ASSIGNED',
          specializationId: allSpecs.find((s) => s.slug === 'family-law')?.id,
          governorateId: jeddah.id,
          courtName: 'محكمة الأحوال الشخصية بجدة',
          budgetMin: 500,
          budgetMax: 1500,
          publishedAt: new Date(),
          assignedAt: new Date(),
          currentStep: 3,
        },
        // In progress
        {
          clientProfileId: baseClient.id,
          requestType: 'CONSULTATION',
          title: 'استشارة نزاع عمالي مع شركة',
          description: 'خلاف حول مكافأة نهاية الخدمة وساعات العمل الإضافية.',
          status: 'IN_PROGRESS',
          specializationId: allSpecs.find((s) => s.slug === 'labor-law')?.id,
          governorateId: riyadh.id,
          budgetMin: 300,
          budgetMax: 900,
          publishedAt: new Date(),
          assignedAt: new Date(),
          currentStep: 4,
        },
        // Completed
        {
          clientProfileId: baseClient.id,
          requestType: 'CONSULTATION',
          title: 'استشارة سابقة في نزاع عقاري',
          description: 'تمت الاستشارة وانتهى الطلب بنجاح.',
          status: 'COMPLETED',
          specializationId: allSpecs.find((s) => s.slug === 'real-estate-law')?.id,
          governorateId: riyadh.id,
          budgetMin: 400,
          budgetMax: 1200,
          publishedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
          assignedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
          completedAt: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000),
          currentStep: 4,
        },
        // Cancelled
        {
          clientProfileId: baseClient.id,
          requestType: 'ATTENDANCE',
          title: 'طلب حضور جلسة ملغي',
          description: 'تم إلغاء القضية من قبل العميل.',
          status: 'CANCELLED',
          specializationId: allSpecs.find((s) => s.slug === 'criminal-law')?.id,
          governorateId: riyadh.id,
          budgetMin: 300,
          budgetMax: 700,
          publishedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          cancelledAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
          currentStep: 2,
        },
        // Rejected
        {
          clientProfileId: baseClient.id,
          requestType: 'DEPUTIZATION',
          title: 'طلب وكالة مرفوض',
          description: 'تم رفض الطلب بعد مراجعته من قبل الإدارة.',
          status: 'REJECTED',
          specializationId: allSpecs.find((s) => s.slug === 'administrative-law')?.id,
          governorateId: riyadh.id,
          budgetMin: 200,
          budgetMax: 600,
          publishedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
          currentStep: 2,
        },
        // Expired
        {
          clientProfileId: baseClient.id,
          requestType: 'CONSULTATION',
          title: 'طلب استشارة منتهي الصلاحية',
          description: 'لم يتم التفاعل مع الطلب خلال الفترة المحددة.',
          status: 'EXPIRED',
          specializationId: allSpecs.find((s) => s.slug === 'commercial-law')?.id,
          governorateId: riyadh.id,
          budgetMin: 200,
          budgetMax: 500,
          publishedAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000),
          expiresAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          currentStep: 2,
        },
      ],
    });
  }
  console.log('✅ Extended legal requests seeded');

  // ============================
  // Request Applications (Proposals from Lawyers)
  // ============================
  const populatedRequests = await prisma.legalRequest.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
  });

  if (populatedRequests.length && demoLawyer1.lawyerProfile && demoLawyer2.lawyerProfile) {
    const existingApplications = await prisma.requestApplication.count();
    if (existingApplications === 0) {
      const requestForProposals = populatedRequests[0];

      await prisma.requestApplication.createMany({
        data: [
          {
            legalRequestId: requestForProposals.id,
            lawyerProfileId: demoLawyer1.lawyerProfile.id,
            status: 'ACCEPTED',
            proposedPrice: 800,
            proposalMessage: 'أستطيع مساعدتك في هذه القضية خلال أسبوعين مع تقديم خطة عمل واضحة.',
            estimatedAvailability: 'خلال أسبوع',
          },
          {
            legalRequestId: requestForProposals.id,
            lawyerProfileId: demoLawyer2.lawyerProfile.id,
            status: 'REJECTED',
            proposedPrice: 900,
            proposalMessage: 'يمكنني تمثيلك وحضور الجلسات المطلوبة.',
            estimatedAvailability: 'خلال 3 أيام',
          },
        ],
      });
    }
  }
  console.log('✅ Request applications seeded');

  // ============================
  // Subscriptions, Payments & History
  // ============================
  const existingSubscriptions = await prisma.subscription.count();
  if (existingSubscriptions === 0 && demoLawyer1.lawyerProfile && demoLawyer2.lawyerProfile) {
    const today = new Date();

    const activeSubscription = await prisma.subscription.create({
      data: {
        lawyerProfileId: demoLawyer1.lawyerProfile.id,
        planId: proMonthly.id,
        status: 'ACTIVE',
        startDate: new Date(today.getFullYear(), today.getMonth(), 1),
        endDate: new Date(today.getFullYear(), today.getMonth() + 1, 1),
        history: {
          create: [
            { action: 'CREATED', details: { by: 'system', note: 'Subscription created during seeding.' } },
            { action: 'ACTIVATED', details: { by: 'payment', note: 'Payment confirmed.' } },
          ],
        },
        payments: {
          create: [
            {
              amount: 199.0,
              currency: 'SAR',
              status: 'COMPLETED',
              paymentMethod: 'CREDIT_CARD',
              transactionId: 'TXN-DEMO-0001',
              paidAt: today,
            },
          ],
        },
      },
    });

    const expiredSubscription = await prisma.subscription.create({
      data: {
        lawyerProfileId: demoLawyer2.lawyerProfile.id,
        planId: basicMonthly.id,
        status: 'EXPIRED',
        startDate: new Date(today.getFullYear(), today.getMonth() - 2, 1),
        endDate: new Date(today.getFullYear(), today.getMonth() - 1, 1),
        history: {
          create: [
            { action: 'CREATED', details: { by: 'system' } },
            { action: 'EXPIRED', details: { by: 'system', reason: 'No renewal.' } },
          ],
        },
        payments: {
          create: [
            {
              amount: 99.0,
              currency: 'SAR',
              status: 'COMPLETED',
              paymentMethod: 'BANK_TRANSFER',
              transactionId: 'TXN-DEMO-0002',
              paidAt: new Date(today.getFullYear(), today.getMonth() - 2, 2),
            },
          ],
        },
      },
    });

    // Pending subscription for lawyer3
    if (demoLawyer3.lawyerProfile) {
      await prisma.subscription.create({
        data: {
          lawyerProfileId: demoLawyer3.lawyerProfile.id,
          planId: proYearly.id,
          status: 'PENDING',
          history: {
            create: [{ action: 'CREATED', details: { by: 'admin', note: 'Awaiting payment confirmation.' } }],
          },
          payments: {
            create: [
              {
                amount: 1799.0,
                currency: 'SAR',
                status: 'PENDING',
                paymentMethod: 'CREDIT_CARD',
                transactionId: 'TXN-DEMO-0003',
              },
            ],
          },
        },
      });
    }
  }
  console.log('✅ Subscriptions, payments, and history seeded');

  // ============================
  // Conversations & Messages
  // ============================
  const anyConversation = await prisma.conversation.count();
  if (anyConversation === 0 && demoClient && demoLawyer1.lawyerProfile) {
    const sampleRequest = await prisma.legalRequest.findFirst({ where: { clientProfileId: clientProfile?.id } });

    const conversation = await prisma.conversation.create({
      data: {
        legalRequestId: sampleRequest?.id ?? null,
        subject: 'محادثة حول طلب الاستشارة',
        lastMessageAt: new Date(),
      },
    });

    // Participants
    await prisma.conversationParticipant.createMany({
      data: [
        { conversationId: conversation.id, userId: demoClient.id },
        { conversationId: conversation.id, userId: demoLawyer1.id },
      ],
    });

    // Messages
    const firstMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: demoClient.id,
        content: 'السلام عليكم، أود مناقشة تفاصيل النزاع التجاري بشكل أعمق.',
      },
    });

    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: demoLawyer1.id,
        content: 'وعليكم السلام، يسعدني ذلك. هل يمكن تزويدي بنسخة من العقد؟',
        isRead: false,
      },
    });

    // Attachment on first message
    await prisma.messageAttachment.create({
      data: {
        messageId: firstMessage.id,
        fileUrl: 'https://example.com/contracts/demo-contract.pdf',
        fileName: 'demo-contract.pdf',
        mimeType: 'application/pdf',
        fileSize: 1200000,
      },
    });
  }
  console.log('✅ Conversations & messages seeded');

  // ============================
  // Additional Reviews & Rating Summaries
  // ============================
  const reviewCount = await prisma.review.count();
  if (reviewCount < 5 && clientProfile && demoLawyer2.lawyerProfile) {
    await prisma.review.createMany({
      data: [
        {
          lawyerProfileId: demoLawyer2.lawyerProfile.id,
          clientProfileId: clientProfile.id,
          score: 4,
          title: 'خدمة جيدة',
          comment: 'تجاوب جيد وخبرة واضحة في قضايا الأسرة.',
          moderationStatus: 'APPROVED',
        },
        {
          lawyerProfileId: demoLawyer2.lawyerProfile.id,
          clientProfileId: clientProfile.id,
          score: 3,
          title: 'مقبول',
          comment: 'الخدمة جيدة لكن الاستجابة كانت أبطأ من المتوقع.',
          moderationStatus: 'PENDING',
        },
      ],
    });

    // Update / create rating summary for lawyer2
    const lawyer2Reviews = await prisma.review.findMany({
      where: { lawyerProfileId: demoLawyer2.lawyerProfile.id, moderationStatus: 'APPROVED' },
    });

    if (lawyer2Reviews.length > 0) {
      const total = lawyer2Reviews.length;
      const sum = lawyer2Reviews.reduce((acc, r) => acc + r.score, 0);
      const avg = sum / total;
      const fiveStarCount = lawyer2Reviews.filter((r) => r.score === 5).length;
      const fourStarCount = lawyer2Reviews.filter((r) => r.score === 4).length;

      await prisma.ratingSummary.upsert({
        where: { lawyerProfileId: demoLawyer2.lawyerProfile.id },
        create: {
          lawyerProfileId: demoLawyer2.lawyerProfile.id,
          averageScore: avg,
          totalReviews: total,
          fiveStarCount,
          fourStarCount,
        },
        update: {
          averageScore: avg,
          totalReviews: total,
          fiveStarCount,
          fourStarCount,
        },
      });
    }
  }
  console.log('✅ Additional reviews & rating summaries seeded');

  // ============================
  // Notifications
  // ============================
  const notificationsCount = await prisma.notification.count();
  if (notificationsCount === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: admin.id,
          type: 'SYSTEM',
          title: 'تم تهيئة منصة وّكل',
          body: 'تم إنشاء بيانات تجريبية للوحة التحكم بنجاح.',
          isRead: false,
        },
        {
          userId: demoClient.id,
          type: 'REQUEST_CREATED',
          title: 'تم استلام طلبك القانوني',
          body: 'تم إنشاء طلبك بنجاح، سيتم مراجعته من قبل المحامين المتخصصين.',
          isRead: true,
          readAt: new Date(),
        },
        {
          userId: demoLawyer1.id,
          type: 'PROFILE_APPROVED',
          title: 'تم قبول ملفك المهني',
          body: 'مبروك! تم قبول ملفك المهني ويمكنك الآن استقبال الطلبات.',
          isRead: true,
          readAt: new Date(),
        },
        {
          userId: demoLawyer2.id,
          type: 'NEW_REVIEW',
          title: 'تقييم جديد من عميل',
          body: 'حصلت على تقييم جديد من أحد العملاء.',
          isRead: false,
        },
      ],
    });
  }
  console.log('✅ Notifications seeded');

  // ============================
  // Admin Action Logs (Recent Activity for Dashboard)
  // ============================
  const logsCount = await prisma.adminActionLog.count();
  if (logsCount === 0) {
    await prisma.adminActionLog.createMany({
      data: [
        {
          adminId: admin.id,
          action: 'CREATE_PLAN',
          entity: 'Plan',
          entityId: basicMonthly.id,
          details: { nameEn: basicMonthly.nameEn, price: basicMonthly.price },
          ipAddress: '127.0.0.1',
          userAgent: 'SeedScript/1.0',
        },
        {
          adminId: admin.id,
          action: 'APPROVE_LAWYER_PROFILE',
          entity: 'LawyerProfile',
          entityId: demoLawyer1.lawyerProfile?.id,
          details: { lawyerEmail: demoLawyer1.email },
          ipAddress: '127.0.0.1',
          userAgent: 'SeedScript/1.0',
        },
        {
          adminId: adminUser.id,
          action: 'REJECT_LAWYER_PROFILE',
          entity: 'LawyerProfile',
          entityId: demoLawyer4.lawyerProfile?.id,
          details: { reason: 'Incomplete documents' },
          ipAddress: '127.0.0.1',
          userAgent: 'SeedScript/1.0',
        },
      ],
    });
  }
  console.log('✅ Admin action logs seeded');

  console.log('\n🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => { console.error('❌ Seeding failed:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });

