const usersService = require('./users.service');
const ApiResponse = require('../../common/responses/ApiResponse');

class UsersController {
  async list(req, res, next) {
    try {
      const { users, meta } = await usersService.listUsers(req.query);
      return ApiResponse.paginated(res, { data: users, meta });
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const user = await usersService.getUserById(req.params.id);
      return ApiResponse.success(res, { data: user });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req, res, next) {
    try {
      const user = await usersService.updateUserStatus(req.params.id, req.body.status);
      return ApiResponse.success(res, { data: user, message: 'User status updated' });
    } catch (error) {
      next(error);
    }
  }

  async softDelete(req, res, next) {
    try {
      await usersService.softDeleteUser(req.params.id);
      return ApiResponse.success(res, { message: 'User deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UsersController();

