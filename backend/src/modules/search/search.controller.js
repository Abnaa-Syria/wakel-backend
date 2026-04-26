const searchService = require('./search.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class SearchController {
  async searchLawyers(req, res, next) {
    try {
      const { lawyers, meta } = await searchService.searchLawyers(req.query);
      return ApiResponse.paginated(res, { data: lawyers, meta });
    } catch (error) { next(error); }
  }

  async getFilterOptions(req, res, next) {
    try {
      const options = await searchService.getFilterOptions();
      return ApiResponse.success(res, { data: options });
    } catch (error) { next(error); }
  }
}

module.exports = new SearchController();

