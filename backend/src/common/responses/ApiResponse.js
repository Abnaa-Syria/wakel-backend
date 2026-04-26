/**
 * Standardized API response builder for the Wakel Platform.
 * Every response from the API must use this format.
 */
class ApiResponse {
  /**
   * Success response
   */
  static success(res, { data = null, message = 'Operation completed successfully', meta = null, statusCode = 200 } = {}) {
    const response = {
      success: true,
      message,
      data,
    };
    if (meta) {
      response.meta = meta;
    }
    return res.status(statusCode).json(response);
  }

  /**
   * Created response (201)
   */
  static created(res, { data = null, message = 'Resource created successfully' } = {}) {
    return ApiResponse.success(res, { data, message, statusCode: 201 });
  }

  /**
   * Paginated list response
   */
  static paginated(res, { data = [], meta = {}, message = 'Data retrieved successfully' } = {}) {
    return res.status(200).json({
      success: true,
      message,
      data,
      meta: {
        page: meta.page || 1,
        pageSize: meta.pageSize || 20,
        totalItems: meta.totalItems || 0,
        totalPages: meta.totalPages || 0,
        hasNextPage: meta.hasNextPage || false,
        hasPreviousPage: meta.hasPreviousPage || false,
      },
    });
  }

  /**
   * Error response
   */
  static error(res, { message = 'An error occurred', errors = [], statusCode = 500 } = {}) {
    return res.status(statusCode).json({
      success: false,
      message,
      errors,
    });
  }

  /**
   * Validation error (422)
   */
  static validationError(res, { message = 'Validation failed', errors = [] } = {}) {
    return ApiResponse.error(res, { message, errors, statusCode: 422 });
  }

  /**
   * Not found (404)
   */
  static notFound(res, { message = 'Resource not found' } = {}) {
    return ApiResponse.error(res, { message, statusCode: 404 });
  }

  /**
   * Unauthorized (401)
   */
  static unauthorized(res, { message = 'Unauthorized access' } = {}) {
    return ApiResponse.error(res, { message, statusCode: 401 });
  }

  /**
   * Forbidden (403)
   */
  static forbidden(res, { message = 'Access denied' } = {}) {
    return ApiResponse.error(res, { message, statusCode: 403 });
  }

  /**
   * No content (204)
   */
  static noContent(res) {
    return res.status(204).send();
  }
}

module.exports = ApiResponse;

