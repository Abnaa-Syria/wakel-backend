const config = require('../../config');

/**
 * Parse pagination params from request query.
 * Returns skip, take, page, pageSize for Prisma queries.
 */
function parsePagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const pageSize = Math.min(
    config.pagination.maxPageSize,
    Math.max(1, parseInt(query.pageSize, 10) || config.pagination.defaultPageSize)
  );
  const skip = (page - 1) * pageSize;

  return { page, pageSize, skip, take: pageSize };
}

/**
 * Build pagination meta object for response.
 */
function buildPaginationMeta(totalItems, page, pageSize) {
  const totalPages = Math.ceil(totalItems / pageSize);
  return {
    page,
    pageSize,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

module.exports = { parsePagination, buildPaginationMeta };

