const settingsService = require('./settings.service');
const ApiResponse = require('../../common/responses/ApiResponse');
const asyncHandler = require('../../common/helpers/asyncHandler');

const getAllSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.listAll();
  return ApiResponse.success(res, { data: settings });
});

const getSettingByKey = asyncHandler(async (req, res) => {
  const setting = await settingsService.getByKey(req.params.key);
  return ApiResponse.success(res, { data: setting });
});

const getSettingsByGroup = asyncHandler(async (req, res) => {
  const settings = await settingsService.getByGroup(req.params.group);
  return ApiResponse.success(res, { data: settings });
});

const upsertSetting = asyncHandler(async (req, res) => {
  const setting = await settingsService.upsert(req.params.key, req.body);
  return ApiResponse.success(res, { data: setting, message: 'Setting saved' });
});

const bulkUpsertSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.bulkUpsert(req.body.settings);
  return ApiResponse.success(res, { data: settings, message: `${settings.length} settings saved` });
});

const deleteSetting = asyncHandler(async (req, res) => {
  await settingsService.deleteSetting(req.params.key);
  return ApiResponse.success(res, { message: 'Setting deleted' });
});

module.exports = {
  getAllSettings,
  getSettingByKey,
  getSettingsByGroup,
  upsertSetting,
  bulkUpsertSettings,
  deleteSetting,
};

