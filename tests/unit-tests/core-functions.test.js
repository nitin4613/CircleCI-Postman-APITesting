/**
 * Unit Tests for Core Functions
 * These are stable tests that should consistently pass
 */

// Mock core functions for demonstration
const coreFunctions = {
  add: (a, b) => a + b,
  multiply: (a, b) => a * b,
  divide: (a, b) => {
    if (b === 0) throw new Error('Division by zero');
    return a / b;
  },
  formatString: (str) => {
    if (typeof str !== 'string') throw new Error('Input must be a string');
    return str.trim().toLowerCase();
  },
  validateEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },
  arraySum: (arr) => {
    if (!Array.isArray(arr)) throw new Error('Input must be an array');
    return arr.reduce((sum, num) => sum + num, 0);
  }
};

describe('Core Functions Unit Tests', () => {
  describe('Mathematical Operations', () => {
    test('should add two numbers correctly', () => {
      expect(coreFunctions.add(2, 3)).toBe(5);
      expect(coreFunctions.add(-1, 1)).toBe(0);
      expect(coreFunctions.add(0, 0)).toBe(0);
    });

    test('should multiply two numbers correctly', () => {
      expect(coreFunctions.multiply(3, 4)).toBe(12);
      expect(coreFunctions.multiply(-2, 3)).toBe(-6);
      expect(coreFunctions.multiply(0, 100)).toBe(0);
    });

    test('should divide two numbers correctly', () => {
      expect(coreFunctions.divide(10, 2)).toBe(5);
      expect(coreFunctions.divide(7, 2)).toBe(3.5);
      expect(coreFunctions.divide(-10, 2)).toBe(-5);
    });

    test('should throw error on division by zero', () => {
      expect(() => coreFunctions.divide(10, 0)).toThrow('Division by zero');
    });
  });

  describe('String Operations', () => {
    test('should format string correctly', () => {
      expect(coreFunctions.formatString('  HELLO WORLD  ')).toBe('hello world');
      expect(coreFunctions.formatString('Test')).toBe('test');
      expect(coreFunctions.formatString('')).toBe('');
    });

    test('should throw error for non-string input', () => {
      expect(() => coreFunctions.formatString(123)).toThrow('Input must be a string');
      expect(() => coreFunctions.formatString(null)).toThrow('Input must be a string');
    });

    test('should validate email addresses correctly', () => {
      expect(coreFunctions.validateEmail('test@example.com')).toBe(true);
      expect(coreFunctions.validateEmail('user.name@domain.co.uk')).toBe(true);
      expect(coreFunctions.validateEmail('invalid-email')).toBe(false);
      expect(coreFunctions.validateEmail('test@')).toBe(false);
      expect(coreFunctions.validateEmail('@domain.com')).toBe(false);
    });
  });

  describe('Array Operations', () => {
    test('should calculate array sum correctly', () => {
      expect(coreFunctions.arraySum([1, 2, 3, 4, 5])).toBe(15);
      expect(coreFunctions.arraySum([])).toBe(0);
      expect(coreFunctions.arraySum([-1, -2, -3])).toBe(-6);
      expect(coreFunctions.arraySum([0, 0, 0])).toBe(0);
    });

    test('should throw error for non-array input', () => {
      expect(() => coreFunctions.arraySum('not an array')).toThrow('Input must be an array');
      expect(() => coreFunctions.arraySum(null)).toThrow('Input must be an array');
    });
  });

  describe('Edge Cases', () => {
    test('should handle floating point operations', () => {
      expect(coreFunctions.add(0.1, 0.2)).toBeCloseTo(0.3);
      expect(coreFunctions.multiply(0.1, 0.2)).toBeCloseTo(0.02);
    });

    test('should handle large numbers', () => {
      const large1 = 999999999;
      const large2 = 1000000001;
      expect(coreFunctions.add(large1, large2)).toBe(2000000000);
    });

    test('should handle unicode strings', () => {
      expect(coreFunctions.formatString('  HÉLLO WÖRLD  ')).toBe('héllo wörld');
      expect(coreFunctions.validateEmail('tëst@éxample.com')).toBe(true);
    });
  });
});