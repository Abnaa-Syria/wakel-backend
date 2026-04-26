const authService = require('./auth.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class AuthController {
  async registerClient(req, res, next) {
    try {
      const result = await authService.registerClient(req.body);
      return ApiResponse.created(res, {
        data: result,
        message: 'Client registered successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async registerLawyer(req, res, next) {
    try {
      const result = await authService.registerLawyer(req.body);
      return ApiResponse.created(res, {
        data: result,
        message: 'Lawyer registered successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async login(req, res, next) {
    try {
      const result = await authService.login(req.body);
      return ApiResponse.success(res, {
        data: result,
        message: 'Login successful',
      });
    } catch (error) {
      next(error);
    }
  }

  async logout(req, res, next) {
    try {
      await authService.logout(req.user.id);
      return ApiResponse.success(res, { message: 'Logged out successfully' });
    } catch (error) {
      next(error);
    }
  }

  async me(req, res, next) {
    try {
      const user = await authService.getCurrentUser(req.user.id);
      return ApiResponse.success(res, { data: user });
    } catch (error) {
      next(error);
    }
  }

  async refreshToken(req, res, next) {
    try {
      const tokens = await authService.refreshToken(req.body.refreshToken);
      return ApiResponse.success(res, {
        data: tokens,
        message: 'Token refreshed successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async sendOtp(req, res, next) {
    try {
      const result = await authService.sendOtp(req.body);
      return ApiResponse.success(res, { data: result });
    } catch (error) {
      next(error);
    }
  }

  async verifyOtp(req, res, next) {
    try {
      const result = await authService.verifyOtp(req.body);
      return ApiResponse.success(res, { data: result });
    } catch (error) {
      next(error);
    }
  }

  async forgotPassword(req, res, next) {
    try {
      const result = await authService.forgotPassword(req.body);
      return ApiResponse.success(res, { data: result });
    } catch (error) {
      next(error);
    }
  }

  async resetPassword(req, res, next) {
    try {
      const result = await authService.resetPassword(req.body);
      return ApiResponse.success(res, { data: result });
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req, res, next) {
    try {
      const result = await authService.changePassword(req.user.id, req.body);
      return ApiResponse.success(res, { data: result });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();

