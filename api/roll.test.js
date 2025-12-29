/**
 * Test suite for the dice roller API
 */

const rollHandler = require('./roll');

/**
 * Mock request and response objects for testing
 */
function createMockRequest(query = {}) {
  return { query };
}

function createMockResponse() {
  const res = {
    statusCode: null,
    body: null,
  };
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.send = (body) => {
    res.body = body;
    return res;
  };
  return res;
}

describe('Dice Roller API', () => {
  describe('Input Validation', () => {
    test('should return 400 when roll parameter is missing', () => {
      const req = createMockRequest({});
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error).toContain('Please specify the type of die');
    });

    test('should return 400 for invalid roll format', () => {
      const req = createMockRequest({ roll: 'invalid' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('error');
      expect(res.body.error).toContain('Invalid roll format');
    });

    test('should return 400 for negative number of dice', () => {
      const req = createMockRequest({ roll: '-1d6' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(400);
      expect(res.body).toHaveProperty('error');
    });

    test('should return 400 for zero dice', () => {
      const req = createMockRequest({ roll: '0d6' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toContain('positive numbers');
    });

    test('should return 400 for zero sides', () => {
      const req = createMockRequest({ roll: '1d0' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toContain('positive numbers');
    });

    test('should return 400 when exceeding max dice limit', () => {
      const req = createMockRequest({ roll: '101d6' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toContain('cannot exceed 100');
    });

    test('should return 400 when exceeding max sides limit', () => {
      const req = createMockRequest({ roll: '1d1001' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toContain('cannot exceed 1000');
    });
  });

  describe('Standard Rolls', () => {
    test('should return 200 for valid single die roll', () => {
      const req = createMockRequest({ roll: '1d6' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('roll', '1d6');
      expect(res.body).toHaveProperty('results');
      expect(res.body).toHaveProperty('total');
      expect(res.body).toHaveProperty('type', 'standard');
    });

    test('should roll correct number of dice', () => {
      const req = createMockRequest({ roll: '3d6' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(200);
      expect(res.body.results).toHaveLength(3);
      expect(res.body.type).toBe('standard');
    });

    test('should return results within valid range', () => {
      const req = createMockRequest({ roll: '1d20' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(200);
      expect(res.body.results[0]).toBeGreaterThanOrEqual(1);
      expect(res.body.results[0]).toBeLessThanOrEqual(20);
    });

    test('should calculate total correctly', () => {
      const req = createMockRequest({ roll: '5d6' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(200);
      const expectedTotal = res.body.results.reduce((sum, val) => sum + val, 0);
      expect(res.body.total).toBe(expectedTotal);
    });

    test('should handle d100 rolls', () => {
      const req = createMockRequest({ roll: '1d100' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(200);
      expect(res.body.results[0]).toBeGreaterThanOrEqual(1);
      expect(res.body.results[0]).toBeLessThanOrEqual(100);
    });
  });

  describe('Advantage Rolls', () => {
    test('should handle advantage roll format', () => {
      const req = createMockRequest({ roll: '1d20a' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(200);
      expect(res.body.type).toBe('advantage');
      expect(res.body.results).toHaveLength(1);
    });

    test('should handle multiple dice with advantage', () => {
      const req = createMockRequest({ roll: '3d6a' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(200);
      expect(res.body.type).toBe('advantage');
      expect(res.body.results).toHaveLength(3);
    });

    test('should return results within valid range for advantage', () => {
      const req = createMockRequest({ roll: '1d20a' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(200);
      res.body.results.forEach(result => {
        expect(result).toBeGreaterThanOrEqual(1);
        expect(result).toBeLessThanOrEqual(20);
      });
    });
  });

  describe('Disadvantage Rolls', () => {
    test('should handle disadvantage roll format', () => {
      const req = createMockRequest({ roll: '1d20d' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(200);
      expect(res.body.type).toBe('disadvantage');
      expect(res.body.results).toHaveLength(1);
    });

    test('should handle multiple dice with disadvantage', () => {
      const req = createMockRequest({ roll: '2d8d' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(200);
      expect(res.body.type).toBe('disadvantage');
      expect(res.body.results).toHaveLength(2);
    });

    test('should return results within valid range for disadvantage', () => {
      const req = createMockRequest({ roll: '1d12d' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(200);
      res.body.results.forEach(result => {
        expect(result).toBeGreaterThanOrEqual(1);
        expect(result).toBeLessThanOrEqual(12);
      });
    });
  });

  describe('Response Structure', () => {
    test('should have consistent response structure for standard rolls', () => {
      const req = createMockRequest({ roll: '2d6' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.body).toEqual({
        roll: expect.any(String),
        results: expect.any(Array),
        total: expect.any(Number),
        type: 'standard'
      });
    });

    test('should have consistent response structure for advantage', () => {
      const req = createMockRequest({ roll: '1d20a' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.body).toEqual({
        roll: expect.any(String),
        results: expect.any(Array),
        total: expect.any(Number),
        type: 'advantage'
      });
    });

    test('should have consistent response structure for disadvantage', () => {
      const req = createMockRequest({ roll: '1d20d' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.body).toEqual({
        roll: expect.any(String),
        results: expect.any(Array),
        total: expect.any(Number),
        type: 'disadvantage'
      });
    });
  });

  describe('Edge Cases', () => {
    test('should handle 1d1 (always returns 1)', () => {
      const req = createMockRequest({ roll: '1d1' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(200);
      expect(res.body.results[0]).toBe(1);
      expect(res.body.total).toBe(1);
    });

    test('should handle maximum allowed dice', () => {
      const req = createMockRequest({ roll: '100d6' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(200);
      expect(res.body.results).toHaveLength(100);
    });

    test('should handle maximum allowed sides', () => {
      const req = createMockRequest({ roll: '1d1000' });
      const res = createMockResponse();

      rollHandler(req, res);

      expect(res.statusCode).toBe(200);
      expect(res.body.results[0]).toBeGreaterThanOrEqual(1);
      expect(res.body.results[0]).toBeLessThanOrEqual(1000);
    });
  });
});
