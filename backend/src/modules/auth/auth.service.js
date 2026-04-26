const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../../config/database');
const config = require('../../config');
const { ROLES, USER_STATUSES, OTP_PURPOSES } = require('../../common/constants');
const {
  ConflictError,
  UnauthorizedError,
  NotFoundError,
  BadRequestError,
} = require('../../common/errors/AppError');

class AuthService {
  /**
   * Register a new client user.
   */
  async registerClient({ email, phone, password, firstName, lastName, countryId }) {
    await this._checkDuplicateUser(email, phone);

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        phone: phone || null,
        passwordHash,
        role: ROLES.CLIENT,
        status: USER_STATUSES.PENDING_VERIFICATION,
        countryId: countryId || null,
        clientProfile: {
          create: {
            firstName: firstName || null,
            lastName: lastName || null,
            displayName: firstName && lastName ? `${firstName} ${lastName}` : null,
          },
        },
      },
      include: { clientProfile: true },
    });

    const tokens = this._generateTokens(user);
    await this._saveRefreshToken(user.id, tokens.refreshToken);

    return {
      user: this._sanitizeUser(user),
      ...tokens,
    };
  }

  /**
   * Register a new lawyer user.
   */
  async registerLawyer({ email, phone, password, firstName, lastName, countryId }) {
    await this._checkDuplicateUser(email, phone);

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        phone: phone || null,
        passwordHash,
        role: ROLES.LAWYER,
        status: USER_STATUSES.PENDING_VERIFICATION,
        countryId: countryId || null,
        lawyerProfile: {
          create: {
            firstName: firstName || null,
            lastName: lastName || null,
            displayName: firstName && lastName ? `${firstName} ${lastName}` : null,
            countryId: countryId || null,
          },
        },
      },
      include: { lawyerProfile: true },
    });

    const tokens = this._generateTokens(user);
    await this._saveRefreshToken(user.id, tokens.refreshToken);

    return {
      user: this._sanitizeUser(user),
      ...tokens,
    };
  }

  /**
   * Login with email and password.
   */
  async login({ email, password }) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { clientProfile: true, lawyerProfile: true },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (user.deletedAt) {
      throw new UnauthorizedError('This account has been deleted');
    }

    if (user.status === USER_STATUSES.BANNED) {
      throw new UnauthorizedError('Your account has been banned');
    }

    if (user.status === USER_STATUSES.SUSPENDED) {
      throw new UnauthorizedError('Your account has been suspended');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const tokens = this._generateTokens(user);
    await this._saveRefreshToken(user.id, tokens.refreshToken);

    return {
      user: this._sanitizeUser(user),
      ...tokens,
    };
  }

  /**
   * Logout user by clearing refresh token.
   */
  async logout(userId) {
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }

  /**
   * Get current authenticated user.
   */
  async getCurrentUser(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        clientProfile: true,
        lawyerProfile: {
          include: {
            specializations: { include: { specialization: true } },
          },
        },
        country: true,
        language: true,
      },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return this._sanitizeUser(user);
  }

  /**
   * Refresh access token using refresh token.
   */
  async refreshToken(refreshToken) {
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user || user.refreshToken !== refreshToken) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    const tokens = this._generateTokens(user);
    await this._saveRefreshToken(user.id, tokens.refreshToken);

    return tokens;
  }

  /**
   * Send OTP code.
   */
  async sendOtp({ email, phone, purpose = OTP_PURPOSES.VERIFICATION }) {
    let user;
    if (email) {
      user = await prisma.user.findUnique({ where: { email } });
    } else if (phone) {
      user = await prisma.user.findUnique({ where: { phone } });
    }

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Generate a 6-digit OTP
    const code = this._generateOtpCode();
    const expiresAt = new Date(Date.now() + config.otp.expiryMinutes * 60 * 1000);

    // Invalidate old OTPs for this user and purpose
    await prisma.otpCode.updateMany({
      where: { userId: user.id, purpose, verified: false },
      data: { verified: true },
    });

    await prisma.otpCode.create({
      data: {
        userId: user.id,
        code,
        purpose,
        expiresAt,
      },
    });

    // In production, send via SMS/Email service
    // For development, log the OTP
    console.log(`[DEV] OTP for ${email || phone}: ${code}`);

    return { message: 'OTP sent successfully' };
  }

  /**
   * Verify OTP code.
   */
  async verifyOtp({ email, phone, code, purpose = OTP_PURPOSES.VERIFICATION }) {
    let user;
    if (email) {
      user = await prisma.user.findUnique({ where: { email } });
    } else if (phone) {
      user = await prisma.user.findUnique({ where: { phone } });
    }

    if (!user) {
      throw new NotFoundError('User not found');
    }

    const otpRecord = await prisma.otpCode.findFirst({
      where: {
        userId: user.id,
        purpose,
        verified: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) {
      throw new BadRequestError('No valid OTP found. Please request a new one.');
    }

    if (otpRecord.attempts >= config.otp.maxAttempts) {
      throw new BadRequestError('Maximum OTP attempts exceeded. Please request a new code.');
    }

    if (otpRecord.code !== code) {
      await prisma.otpCode.update({
        where: { id: otpRecord.id },
        data: { attempts: { increment: 1 } },
      });
      throw new BadRequestError('Invalid OTP code');
    }

    // Mark OTP as verified
    await prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { verified: true },
    });

    // Update user verification status
    const updateData = {};
    if (purpose === OTP_PURPOSES.VERIFICATION) {
      if (email) updateData.emailVerified = true;
      if (phone) updateData.phoneVerified = true;
      if (user.status === USER_STATUSES.PENDING_VERIFICATION) {
        updateData.status = USER_STATUSES.ACTIVE;
      }
    }

    if (Object.keys(updateData).length > 0) {
      await prisma.user.update({
        where: { id: user.id },
        data: updateData,
      });
    }

    return { message: 'OTP verified successfully', verified: true };
  }

  /**
   * Forgot password — sends OTP for password reset.
   */
  async forgotPassword({ email }) {
    return this.sendOtp({ email, purpose: OTP_PURPOSES.PASSWORD_RESET });
  }

  /**
   * Reset password using OTP code.
   */
  async resetPassword({ email, code, newPassword }) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Verify OTP
    await this.verifyOtp({ email, code, purpose: OTP_PURPOSES.PASSWORD_RESET });

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash, refreshToken: null },
    });

    return { message: 'Password reset successfully' };
  }

  /**
   * Change password for authenticated user.
   */
  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundError('User not found');
    }

    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      throw new BadRequestError('Current password is incorrect');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });

    return { message: 'Password changed successfully' };
  }

  // ============================
  // PRIVATE HELPERS
  // ============================

  async _checkDuplicateUser(email, phone) {
    const existingByEmail = await prisma.user.findUnique({ where: { email } });
    if (existingByEmail) {
      throw new ConflictError('An account with this email already exists');
    }

    if (phone) {
      const existingByPhone = await prisma.user.findUnique({ where: { phone } });
      if (existingByPhone) {
        throw new ConflictError('An account with this phone number already exists');
      }
    }
  }

  _generateTokens(user) {
    const payload = { userId: user.id, role: user.role };

    const accessToken = jwt.sign(payload, config.jwt.accessSecret, {
      expiresIn: config.jwt.accessExpiry,
    });

    const refreshToken = jwt.sign(payload, config.jwt.refreshSecret, {
      expiresIn: config.jwt.refreshExpiry,
    });

    return { accessToken, refreshToken };
  }

  async _saveRefreshToken(userId, refreshToken) {
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken },
    });
  }

  _generateOtpCode() {
    const digits = config.otp.length;
    const min = Math.pow(10, digits - 1);
    const max = Math.pow(10, digits) - 1;
    return String(Math.floor(min + Math.random() * (max - min + 1)));
  }

  _sanitizeUser(user) {
    const { passwordHash, refreshToken, ...sanitized } = user;
    return sanitized;
  }
}

module.exports = new AuthService();

