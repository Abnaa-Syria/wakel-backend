/**
 * Parse sorting params from request query.
 * Supports format: sortBy=field&sortOrder=asc|desc
 * Also supports: sort=field:asc,field2:desc
 */
function parseSorting(query, allowedFields = []) {
  const orderBy = [];

  // Simple sortBy + sortOrder
  if (query.sortBy) {
    const field = query.sortBy;
    const order = query.sortOrder === 'desc' ? 'desc' : 'asc';
    if (allowedFields.length === 0 || allowedFields.includes(field)) {
      orderBy.push({ [field]: order });
    }
  }

  // Complex sort param: field:asc,field2:desc
  if (query.sort) {
    const parts = query.sort.split(',');
    for (const part of parts) {
      const [field, direction] = part.trim().split(':');
      const order = direction === 'desc' ? 'desc' : 'asc';
      if (allowedFields.length === 0 || allowedFields.includes(field)) {
        orderBy.push({ [field]: order });
      }
    }
  }

  // Default to createdAt desc if no sorting specified
  if (orderBy.length === 0) {
    orderBy.push({ createdAt: 'desc' });
  }

  return orderBy;
}

module.exports = { parseSorting };

