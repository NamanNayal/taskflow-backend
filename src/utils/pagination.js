// Hard limit to protect the database from massive queries
const MAX_LIMIT = 100;

export const getPaginationOptions = (page = 1, limit = 10) => {
  const parsedPage = Math.max(1, parseInt(page, 10) || 1);
  
  // FIXED: Ensure limit is at least 1, but never exceeds MAX_LIMIT
  const parsedLimit = Math.min(Math.max(1, parseInt(limit, 10) || 10), MAX_LIMIT);
  
  return {
    skip: (parsedPage - 1) * parsedLimit,
    take: parsedLimit,
    page: parsedPage,
    limit: parsedLimit
  };
};

export const formatPaginatedResponse = (data, total, page, limit) => {
  return {
    data,
    total,
    page,
    limit
  };
};