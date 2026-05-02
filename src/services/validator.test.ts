/**
 * Tests for the Validator module — unit tests + property-based tests.
 * Requirements: 3.1, 3.2, 3.3
 */

import * as fc from 'fast-check';
import {
  validateName,
  validatePrice,
  validateImage,
  validateForm,
} from './validator';

// ---------------------------------------------------------------------------
// validateName — unit tests
// ---------------------------------------------------------------------------

describe('validateName', () => {
  it('returns valid: false for an empty string', () => {
    const result = validateName('');
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('returns valid: false for a whitespace-only string (spaces)', () => {
    const result = validateName('   ');
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('returns valid: false for a whitespace-only string (tabs and newlines)', () => {
    const result = validateName('\t\n\r');
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('returns valid: true for a normal product name', () => {
    const result = validateName('Widget Pro');
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('returns valid: true for a single non-whitespace character', () => {
    const result = validateName('A');
    expect(result.valid).toBe(true);
  });

  it('returns valid: true for a name with surrounding whitespace (trimmed)', () => {
    const result = validateName('  Widget  ');
    expect(result.valid).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// validatePrice — unit tests
// ---------------------------------------------------------------------------

describe('validatePrice', () => {
  it('returns valid: false for zero', () => {
    const result = validatePrice('0');
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('returns valid: false for a negative integer', () => {
    const result = validatePrice('-5');
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('returns valid: false for a negative decimal', () => {
    const result = validatePrice('-0.01');
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('returns valid: false for a non-numeric string', () => {
    const result = validatePrice('abc');
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('returns valid: false for an empty string', () => {
    const result = validatePrice('');
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('returns valid: false for whitespace only', () => {
    const result = validatePrice('   ');
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('returns valid: true for a positive integer price', () => {
    const result = validatePrice('10');
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('returns valid: true for a positive decimal price', () => {
    const result = validatePrice('9.99');
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('returns valid: true for a price with surrounding whitespace', () => {
    const result = validatePrice('  25  ');
    expect(result.valid).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// validateImage — unit tests
// ---------------------------------------------------------------------------

describe('validateImage', () => {
  it('returns valid: false for null', () => {
    const result = validateImage(null);
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('returns valid: true for a valid file URI', () => {
    const result = validateImage('file:///path/to/image.jpg');
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('returns valid: true for any non-null URI string', () => {
    const result = validateImage('content://media/external/images/1');
    expect(result.valid).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// validateForm — unit tests
// ---------------------------------------------------------------------------

describe('validateForm', () => {
  it('returns true when all fields are valid', () => {
    expect(validateForm('Widget', '9.99', 'file:///image.jpg')).toBe(true);
  });

  it('returns false when name is empty', () => {
    expect(validateForm('', '9.99', 'file:///image.jpg')).toBe(false);
  });

  it('returns false when name is whitespace only', () => {
    expect(validateForm('   ', '9.99', 'file:///image.jpg')).toBe(false);
  });

  it('returns false when price is zero', () => {
    expect(validateForm('Widget', '0', 'file:///image.jpg')).toBe(false);
  });

  it('returns false when price is negative', () => {
    expect(validateForm('Widget', '-1', 'file:///image.jpg')).toBe(false);
  });

  it('returns false when price is non-numeric', () => {
    expect(validateForm('Widget', 'abc', 'file:///image.jpg')).toBe(false);
  });

  it('returns false when image is null', () => {
    expect(validateForm('Widget', '9.99', null)).toBe(false);
  });

  it('returns false when multiple fields are invalid', () => {
    expect(validateForm('', '0', null)).toBe(false);
  });

  it('returns false when name and price are invalid but image is valid', () => {
    expect(validateForm('', '-5', 'file:///image.jpg')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Property 4: Whitespace-only name is invalid
// ---------------------------------------------------------------------------

/**
 * For any string composed entirely of whitespace characters, validateName
 * SHALL return valid: false.
 * Validates: Requirements 3.1
 * Tag: `Feature: product-upload-app, Property 4: Whitespace-only name is invalid`
 */
describe('validateName — Property 4: Whitespace-only name is invalid', () => {
  it('returns valid: false for any whitespace-only string', () => {
    fc.assert(
      fc.property(
        fc.stringMatching(/^[ \t\n\r]+$/),
        (whitespaceString: string) => {
          const result = validateName(whitespaceString);
          return result.valid === false;
        },
      ),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// Property 5: Non-positive price is invalid
// ---------------------------------------------------------------------------

/**
 * For any numeric string representing a value <= 0, validatePrice SHALL
 * return valid: false.
 * Validates: Requirements 3.2
 * Tag: `Feature: product-upload-app, Property 5: Non-positive price is invalid`
 */
describe('validatePrice — Property 5: Non-positive price is invalid', () => {
  it('returns valid: false for any non-positive numeric string', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.constant(0),
          fc.integer({ min: -1_000_000, max: -1 }),
          fc.float({ min: -1_000_000, max: -Number.EPSILON, noNaN: true }),
        ).map((n: number) => String(n)),
        (priceString: string) => {
          const result = validatePrice(priceString);
          return result.valid === false;
        },
      ),
      { numRuns: 100 },
    );
  });
});
