const adminActionLogsService = require('./adminActionLogs.service');
const ApiResponse = require('../../common/responses/ApiResponse');
const asyncHandler = require('../../common/helpers/asyncHandler');

const getLogs = asyncHandler(async (req, res) => {
  const { logs, meta } = await adminActionLogsService.list(req.query);
  return ApiResponse.paginated(res, { data: logs, meta });
});

const getEntities = asyncHandler(async (req, res) => {
  const entities = await adminActionLogsService.getDistinctEntities();
  return ApiResponse.success(res, { data: entities });
});

const getActions = asyncHandler(async (req, res) => {
  const actions = await adminActionLogsService.getDistinctActions();
  return ApiResponse.success(res, { data: actions });
});

module.exports = { getLogs, getEntities, getActions };

