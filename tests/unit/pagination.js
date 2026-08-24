import { getPaginationOptions, formatPaginatedResponse } from '../../src/utils/pagination.js';

describe('Pagination Utils', () => {
  describe('getPaginationOptions', () => {
    it('should calculate skip and take correctly with valid inputs', () => {
      const result = getPaginationOptions(2, 20);
      expect(result).toEqual({ skip: 20, take: 20, page: 2, limit: 20 });
    });

    it('should fallback to defaults when invalid strings are provided', () => {
      const result = getPaginationOptions('invalid', 'invalid');
      expect(result).toEqual({ skip: 0, take: 10, page: 1, limit: 10 });
    });

    it('should prevent negative pages and limits', () => {
      const result = getPaginationOptions(-5, -10);
      expect(result).toEqual({ skip: 0, take: 1, page: 1, limit: 1 });
    });

    // ADDED: The security test to ensure our database doesn't get DDOS'd
    it('should cap the limit at the maximum allowed value (100)', () => {
      const result = getPaginationOptions(1, 999999);
      expect(result).toEqual({ skip: 0, take: 100, page: 1, limit: 100 });
    });
  });

  describe('formatPaginatedResponse', () => {
    it('should format output structure correctly (flattened)', () => {
      const data = [{ id: 1 }, { id: 2 }];
      const result = formatPaginatedResponse(data, 25, 2, 10);
      
      expect(result).toEqual({
        data,
        total: 25,
        page: 2,
        limit: 10
      });
    });
  });
});