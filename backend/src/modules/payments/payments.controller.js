const paymentsService = require('./payments.service');
const ApiResponse = require('../../common/responses/ApiResponse');
const asyncHandler = require('../../common/helpers/asyncHandler');

const createPayment = asyncHandler(async (req, res) => {
  const payment = await paymentsService.createPayment(req.body);
  return ApiResponse.created(res, { data: payment, message: 'Payment created' });
});

const completePayment = asyncHandler(async (req, res) => {
  const payment = await paymentsService.completePayment(req.params.id);
  return ApiResponse.success(res, { data: payment, message: 'Payment completed' });
});

const failPayment = asyncHandler(async (req, res) => {
  const payment = await paymentsService.failPayment(req.params.id);
  return ApiResponse.success(res, { data: payment, message: 'Payment marked as failed' });
});

const refundPayment = asyncHandler(async (req, res) => {
  const payment = await paymentsService.refundPayment(req.params.id);
  return ApiResponse.success(res, { data: payment, message: 'Payment refunded' });
});

const getPayment = asyncHandler(async (req, res) => {
  const payment = await paymentsService.getPaymentById(req.params.id);
  return ApiResponse.success(res, { data: payment });
});

const getPayments = asyncHandler(async (req, res) => {
  const { payments, meta } = await paymentsService.listPayments(req.query);
  return ApiResponse.paginated(res, { data: payments, meta });
});

const getRevenueSummary = asyncHandler(async (req, res) => {
  const summary = await paymentsService.getRevenueSummary();
  return ApiResponse.success(res, { data: summary });
});

module.exports = {
  createPayment,
  completePayment,
  failPayment,
  refundPayment,
  getPayment,
  getPayments,
  getRevenueSummary,
};

