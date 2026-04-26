/**
 * Build Prisma where clause from request query filters.
 * Supports exact match, contains, and range filters.
 *
 * @param {object} query - Request query object
 * @param {object} filterConfig - Configuration mapping query params to Prisma fields
 *
 * filterConfig example:
 * {
 *   status: { field: 'status', type: 'exact' },
 *   search: { field: 'displayName', type: 'contains' },
 *   minPrice: { field: 'consultationPriceFrom', type: 'gte' },
 *   maxPrice: { field: 'consultationPriceTo', type: 'lte' },
 *   governorateId: { field: 'governorateId', type: 'exact' },
 *   isActive: { field: 'isActive', type: 'boolean' },
 * }
 */
function buildWhereClause(query, filterConfig) {
  const where = {};

  for (const [queryParam, config] of Object.entries(filterConfig)) {
    const value = query[queryParam];
    if (value === undefined || value === null || value === '') continue;

    const { field, type } = config;

    switch (type) {
      case 'exact':
        where[field] = value;
        break;

      case 'contains':
        where[field] = { contains: value };
        break;

      case 'startsWith':
        where[field] = { startsWith: value };
        break;

      case 'gte':
        where[field] = { ...(where[field] || {}), gte: parseFloat(value) };
        break;

      case 'lte':
        where[field] = { ...(where[field] || {}), lte: parseFloat(value) };
        break;

      case 'gt':
        where[field] = { ...(where[field] || {}), gt: parseFloat(value) };
        break;

      case 'lt':
        where[field] = { ...(where[field] || {}), lt: parseFloat(value) };
        break;

      case 'boolean':
        where[field] = value === 'true' || value === true;
        break;

      case 'in':
        where[field] = { in: Array.isArray(value) ? value : value.split(',') };
        break;

      case 'dateGte':
        where[field] = { ...(where[field] || {}), gte: new Date(value) };
        break;

      case 'dateLte':
        where[field] = { ...(where[field] || {}), lte: new Date(value) };
        break;

      default:
        where[field] = value;
    }
  }

  return where;
}

module.exports = { buildWhereClause };

