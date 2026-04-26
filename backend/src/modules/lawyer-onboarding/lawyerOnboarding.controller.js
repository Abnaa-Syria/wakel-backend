const onboardingService = require('./lawyerOnboarding.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class LawyerOnboardingController {
  async getState(req, res, next) {
    try {
      const state = await onboardingService.getOnboardingState(req.user.id);
      return ApiResponse.success(res, { data: state });
    } catch (error) { next(error); }
  }

  async updateStep1(req, res, next) {
    try {
      const result = await onboardingService.updateStep1(req.user.id, req.body);
      return ApiResponse.success(res, { data: result, message: 'Step 1 saved' });
    } catch (error) { next(error); }
  }

  async updateStep2(req, res, next) {
    try {
      const result = await onboardingService.updateStep2(req.user.id, req.body);
      return ApiResponse.success(res, { data: result, message: 'Step 2 saved' });
    } catch (error) { next(error); }
  }

  async validateStep3(req, res, next) {
    try {
      const result = await onboardingService.validateStep3(req.user.id);
      return ApiResponse.success(res, { data: result });
    } catch (error) { next(error); }
  }

  async getStep4(req, res, next) {
    try {
      const result = await onboardingService.getStep4Data(req.user.id);
      return ApiResponse.success(res, { data: result });
    } catch (error) { next(error); }
  }

  async getStep5(req, res, next) {
    try {
      const result = await onboardingService.getStep5Data(req.user.id);
      return ApiResponse.success(res, { data: result });
    } catch (error) { next(error); }
  }

  async submit(req, res, next) {
    try {
      const result = await onboardingService.submitOnboarding(req.user.id);
      return ApiResponse.success(res, { data: result, message: 'Onboarding submitted for review' });
    } catch (error) { next(error); }
  }

  async approve(req, res, next) {
    try {
      const result = await onboardingService.approveOnboarding(req.params.id, req.user.id);
      return ApiResponse.success(res, { data: result, message: 'Lawyer approved' });
    } catch (error) { next(error); }
  }

  async reject(req, res, next) {
    try {
      const result = await onboardingService.rejectOnboarding(req.params.id, req.body.rejectionNotes, req.user.id);
      return ApiResponse.success(res, { data: result, message: 'Lawyer rejected' });
    } catch (error) { next(error); }
  }
}

module.exports = new LawyerOnboardingController();

