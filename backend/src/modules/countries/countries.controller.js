const countriesService = require('./countries.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class CountriesController {
  async list(req, res, next) {
    try {
      const { items, meta } = await countriesService.list(req.query);
      return ApiResponse.paginated(res, { data: items, meta });
    } catch (error) { next(error); }
  }

  async getById(req, res, next) {
    try {
      const item = await countriesService.getById(req.params.id);
      return ApiResponse.success(res, { data: item });
    } catch (error) { next(error); }
  }

  async create(req, res, next) {
    try {
      const item = await countriesService.create(req.body);
      return ApiResponse.created(res, { data: item });
    } catch (error) { next(error); }
  }

  async update(req, res, next) {
    try {
      const item = await countriesService.update(req.params.id, req.body);
      return ApiResponse.success(res, { data: item, message: 'Country updated' });
    } catch (error) { next(error); }
  }

  async delete(req, res, next) {
    try {
      await countriesService.delete(req.params.id);
      return ApiResponse.success(res, { message: 'Country deleted' });
    } catch (error) { next(error); }
  }
}

module.exports = new CountriesController();

