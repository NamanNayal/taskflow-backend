import { AppError } from '../../src/utils/AppError.js';
import { getPaginationOptions, formatPaginatedResponse } from '../../src/utils/pagination.js';

describe('Core Utilities & Error Unit Tests', () => {
  it('should instantiate AppError with correct properties', () => {
    const error = new AppError('Access denied', 'FORBIDDEN', 403);
    
    expect(error.message).toBe('Access denied');
    expect(error.code).toBe('FORBIDDEN');
    expect(error.statusCode).toBe(403);
    expect(error).toBeInstanceOf(Error);
  });

  describe('Pagination Options', () => {
    it('should calculate correct skip and take bounds', () => {
      const options = getPaginationOptions(2, 10);
      expect(options).toEqual({
        skip: 10,
        take: 10,
        page: 2,
        limit: 10
      });
    });

    it('should enforce maximum security limits', () => {
      const options = getPaginationOptions(1, 5000);
      expect(options.limit).toBe(100); // MAX_LIMIT cap
    });
  });

  describe('Formatted Paginated Response', () => {
    it('should format response structure with meta correctly', () => {
      const data = [{ id: 1 }, { id: 2 }];
      const response = formatPaginatedResponse(data, 25, 1, 10);

      expect(response).toEqual({
        data,
        meta: {
          total: 25,
          page: 1,
          limit: 10,
          total_pages: 3
        }
      });
    });
  });
});