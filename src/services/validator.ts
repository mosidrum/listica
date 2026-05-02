/**
 * Validator module for the product-upload-app.
 * Provides field-level and form-level validation functions.
 * Requirements: 3.1, 3.2, 3.3
 */

import { ValidationResult } from '../types';

/**
 * Validates the product name field.
 * Returns valid: false for empty or whitespace-only strings.
 * Requirement 3.1
 */
export function validateName(name: string): ValidationResult {
  if (name.trim().length === 0) {
    return { valid: false, error: 'Product name is required.' };
  }
  return { valid: true };
}

/**
 * Validates the product price field.
 * Returns valid: false for non-numeric values, zero, or negative values.
 * Requirement 3.2
 */
export function validatePrice(price: string): ValidationResult {
  const trimmed = price.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: 'Product price is required.' };
  }
  const parsed = Number(trimmed);
  if (isNaN(parsed)) {
    return { valid: false, error: 'Product price must be a valid number.' };
  }
  if (parsed <= 0) {
    return { valid: false, error: 'Product price must be greater than zero.' };
  }
  return { valid: true };
}

/**
 * Validates the product image field.
 * Returns valid: false for null URI.
 * Requirement 3.3
 */
export function validateImage(uri: string | null): ValidationResult {
  if (uri === null) {
    return { valid: false, error: 'A product image is required.' };
  }
  return { valid: true };
}

/**
 * Validates the entire product form.
 * Returns true only when all three fields pass validation.
 * Requirements: 3.1, 3.2, 3.3
 */
export function validateForm(
  name: string,
  price: string,
  image: string | null
): boolean {
  return (
    validateName(name).valid &&
    validatePrice(price).valid &&
    validateImage(image).valid
  );
}
