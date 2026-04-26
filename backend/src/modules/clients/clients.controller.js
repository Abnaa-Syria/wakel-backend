const clientsService = require('./clients.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class ClientsController {
  async list(req, res, next) {
    try {
      const { clients, meta } = await clientsService.listClients(req.query);
      return ApiResponse.paginated(res, { data: clients, meta });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const client = await clientsService.getClientById(req.params.id);
      return ApiResponse.success(res, { data: client });
    } catch (error) {
      next(error);
    }
  }

  async getMyProfile(req, res, next) {
    try {
      const client = await clientsService.getClientByUserId(req.user.id);
      return ApiResponse.success(res, { data: client });
    } catch (error) {
      next(error);
    }
  }

  async updateMyProfile(req, res, next) {
    try {
      const client = await clientsService.updateClientProfile(req.user.id, req.body);
      return ApiResponse.success(res, { data: client, message: 'Profile updated successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ClientsController();

