/**
 * Tests for AddProductScreen — unit tests + property-based tests.
 * Requirements: 2.4, 2.5, 3.4, 3.5, 3.6
 */

import * as fc from 'fast-check';
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react-native';
import { validateForm } from '../services/validator';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({ useNavigation: () => ({ navigate: mockNavigate }) }));
jest.mock('@react-navigation/stack', () => ({ createStackNavigator: jest.fn() }));

const mockAddProduct = jest.fn();
const mockState: { products: any[] } = { products: [] };
jest.mock('../context/ProductContext', () => ({
  useProductContext: () => ({ state: mockState, addProduct: mockAddProduct }),
}));

jest.mock('../services/imagePicker', () => ({
  pickFromGallery: jest.fn().mockResolvedValue(null),
  captureFromCamera: jest.fn().mockResolvedValue(null),
}));

jest.mock('../services/notificationService', () => ({
  requestPermissions: jest.fn().mockResolvedValue(true),
  scheduleLimitNotification: jest.fn().mockResolvedValue(undefined),
  showFallbackAlert: jest.fn(),
}));

const mockToastShow = jest.fn();
jest.mock('../services/toastService', () => ({
  toastService: {
    show: mockToastShow,
  },
}));

import AddProductScreen from './AddProductScreen';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function renderScreen() {
  return render(<AddProductScreen />);
}

beforeEach(() => {
  mockNavigate.mockClear();
  mockAddProduct.mockClear();
  mockToastShow.mockClear();
  // Reset mock state to empty products array
  mockState.products = [];
});

// ---------------------------------------------------------------------------
// No errors before field is touched (Requirement 3.6)
// ---------------------------------------------------------------------------

describe('AddProductScreen — no errors before field is touched (Requirement 3.6)', () => {
  it('does not show name-error on initial render', () => {
    renderScreen();
    expect(screen.queryByTestId('name-error')).toBeNull();
  });

  it('does not show price-error on initial render', () => {
    renderScreen();
    expect(screen.queryByTestId('price-error')).toBeNull();
  });

  it('does not show image-error on initial render', () => {
    renderScreen();
    expect(screen.queryByTestId('image-error')).toBeNull();
  });

  it('does not show name-error after typing but before blur', () => {
    renderScreen();
    fireEvent.changeText(screen.getByTestId('name-input'), '');
    expect(screen.queryByTestId('name-error')).toBeNull();
  });

  it('does not show price-error after typing but before blur', () => {
    renderScreen();
    fireEvent.changeText(screen.getByTestId('price-input'), '-5');
    expect(screen.queryByTestId('price-error')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Inline errors after blur (Requirement 3.5)
// ---------------------------------------------------------------------------

describe('AddProductScreen — inline errors appear after blur on invalid fields (Requirement 3.5)', () => {
  it('shows name-error after blurring with empty value', () => {
    renderScreen();
    fireEvent(screen.getByTestId('name-input'), 'blur');
    expect(screen.getByTestId('name-error')).toBeTruthy();
  });

  it('shows name-error after blurring with whitespace-only value', () => {
    renderScreen();
    fireEvent.changeText(screen.getByTestId('name-input'), '   ');
    fireEvent(screen.getByTestId('name-input'), 'blur');
    expect(screen.getByTestId('name-error')).toBeTruthy();
  });

  it('does NOT show name-error after blurring with a valid value', () => {
    renderScreen();
    fireEvent.changeText(screen.getByTestId('name-input'), 'Valid Product');
    fireEvent(screen.getByTestId('name-input'), 'blur');
    expect(screen.queryByTestId('name-error')).toBeNull();
  });

  it('shows price-error after blurring with empty value', () => {
    renderScreen();
    fireEvent(screen.getByTestId('price-input'), 'blur');
    expect(screen.getByTestId('price-error')).toBeTruthy();
  });

  it('shows price-error after blurring with zero value', () => {
    renderScreen();
    fireEvent.changeText(screen.getByTestId('price-input'), '0');
    fireEvent(screen.getByTestId('price-input'), 'blur');
    expect(screen.getByTestId('price-error')).toBeTruthy();
  });

  it('shows price-error after blurring with negative value', () => {
    renderScreen();
    fireEvent.changeText(screen.getByTestId('price-input'), '-10');
    fireEvent(screen.getByTestId('price-input'), 'blur');
    expect(screen.getByTestId('price-error')).toBeTruthy();
  });

  it('shows price-error after blurring with non-numeric value', () => {
    renderScreen();
    fireEvent.changeText(screen.getByTestId('price-input'), 'abc');
    fireEvent(screen.getByTestId('price-input'), 'blur');
    expect(screen.getByTestId('price-error')).toBeTruthy();
  });

  it('does NOT show price-error after blurring with a valid value', () => {
    renderScreen();
    fireEvent.changeText(screen.getByTestId('price-input'), '9.99');
    fireEvent(screen.getByTestId('price-input'), 'blur');
    expect(screen.queryByTestId('price-error')).toBeNull();
  });

  it('name-error disappears when user corrects the name after blur', () => {
    renderScreen();
    fireEvent(screen.getByTestId('name-input'), 'blur');
    expect(screen.getByTestId('name-error')).toBeTruthy();
    fireEvent.changeText(screen.getByTestId('name-input'), 'Fixed Name');
    expect(screen.queryByTestId('name-error')).toBeNull();
  });

  it('price-error disappears when user corrects the price after blur', () => {
    renderScreen();
    fireEvent.changeText(screen.getByTestId('price-input'), '0');
    fireEvent(screen.getByTestId('price-input'), 'blur');
    expect(screen.getByTestId('price-error')).toBeTruthy();
    fireEvent.changeText(screen.getByTestId('price-input'), '19.99');
    expect(screen.queryByTestId('price-error')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Submit button disabled (Requirement 3.4)
// ---------------------------------------------------------------------------

describe('AddProductScreen — submit button disabled with invalid form state (Requirement 3.4)', () => {
  it('submit button is disabled on initial render', () => {
    renderScreen();
    expect(screen.getByTestId('submit-button').props.accessibilityState?.disabled).toBe(true);
  });

  it('submit button is disabled when only name is filled', () => {
    renderScreen();
    fireEvent.changeText(screen.getByTestId('name-input'), 'My Product');
    expect(screen.getByTestId('submit-button').props.accessibilityState?.disabled).toBe(true);
  });

  it('submit button is disabled when only price is filled', () => {
    renderScreen();
    fireEvent.changeText(screen.getByTestId('price-input'), '9.99');
    expect(screen.getByTestId('submit-button').props.accessibilityState?.disabled).toBe(true);
  });

  it('submit button is disabled when name and price are filled but image is null', () => {
    renderScreen();
    fireEvent.changeText(screen.getByTestId('name-input'), 'My Product');
    fireEvent.changeText(screen.getByTestId('price-input'), '9.99');
    expect(screen.getByTestId('submit-button').props.accessibilityState?.disabled).toBe(true);
  });

  it('submit button is disabled when name is whitespace-only', () => {
    renderScreen();
    fireEvent.changeText(screen.getByTestId('name-input'), '   ');
    fireEvent.changeText(screen.getByTestId('price-input'), '9.99');
    expect(screen.getByTestId('submit-button').props.accessibilityState?.disabled).toBe(true);
  });

  it('submit button is disabled when price is zero', () => {
    renderScreen();
    fireEvent.changeText(screen.getByTestId('name-input'), 'My Product');
    fireEvent.changeText(screen.getByTestId('price-input'), '0');
    expect(screen.getByTestId('submit-button').props.accessibilityState?.disabled).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Navigation on submit (Requirement 2.5)
// ---------------------------------------------------------------------------

describe('AddProductScreen — navigation back to Home_Screen on successful submit (Requirement 2.5)', () => {
  it('does NOT navigate when form is invalid (missing image)', () => {
    renderScreen();
    fireEvent.changeText(screen.getByTestId('name-input'), 'My Product');
    fireEvent.changeText(screen.getByTestId('price-input'), '9.99');
    fireEvent.press(screen.getByTestId('submit-button'));
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('calls addProduct and navigates to Home when form is fully valid', async () => {
    const imagePicker = require('../services/imagePicker');
    imagePicker.pickFromGallery.mockResolvedValueOnce('file://test-image.jpg');

    renderScreen();
    fireEvent.changeText(screen.getByTestId('name-input'), 'Test Product');
    fireEvent.changeText(screen.getByTestId('price-input'), '19.99');

    // Intercept Alert to immediately invoke the Gallery handler
    const { Alert } = require('react-native');
    jest.spyOn(Alert, 'alert').mockImplementationOnce(
      (...args: any[]) => {
        const buttons = args[2] as Array<{ text: string; onPress?: () => void }>;
        buttons?.find((b) => b.text === 'Gallery')?.onPress?.();
      },
    );

    fireEvent.press(screen.getByTestId('image-picker-button'));

    // Wait for the async pickFromGallery to resolve
    await act(async () => { await Promise.resolve(); });

    expect(screen.getByTestId('submit-button').props.accessibilityState?.disabled).toBe(false);

    fireEvent.press(screen.getByTestId('submit-button'));

    expect(mockAddProduct).toHaveBeenCalledWith({
      name: 'Test Product',
      price: 19.99,
      image: 'file://test-image.jpg',
    });
    expect(mockNavigate).toHaveBeenCalledWith('Home');
  });
});

// ---------------------------------------------------------------------------
// Property 6: Submit button disabled when any field is invalid
// ---------------------------------------------------------------------------

const arbitraryWhitespaceString: fc.Arbitrary<string> = fc
  .array(fc.constantFrom(' ', '\t', '\n', '\r'), { minLength: 0, maxLength: 20 })
  .map((chars) => chars.join(''));

const arbitraryInvalidPriceString: fc.Arbitrary<string> = fc.oneof(
  fc.constant('0'),
  fc.double({ min: -1_000_000, max: -0.001, noNaN: true }).map((n) => n.toString()),
  fc.string({ minLength: 1, maxLength: 10 }).filter((s) => isNaN(Number(s.trim())) && s.trim().length > 0),
  fc.constant(''),
);

const arbitraryValidName: fc.Arbitrary<string> = fc
  .string({ minLength: 1, maxLength: 50 }).filter((s) => s.trim().length > 0);

const arbitraryValidPrice: fc.Arbitrary<string> = fc
  .double({ min: 0.01, max: 1_000_000, noNaN: true }).map((n) => n.toString());

const arbitraryValidImage: fc.Arbitrary<string> = fc
  .string({ minLength: 1, maxLength: 200 }).filter((s) => s.trim().length > 0);

/**
 * Property 6: Submit button disabled when any field is invalid.
 * Validates: Requirements 3.4
 * Tag: `Feature: listica, Property 6: Submit button disabled when any field is invalid`
 */
describe('AddProductScreen — Property 6: Submit button disabled when any field is invalid', () => {
  it('validateForm returns false when name is whitespace-only', () => {
    fc.assert(
      fc.property(arbitraryWhitespaceString, arbitraryValidPrice, arbitraryValidImage,
        (name, price, image) => validateForm(name, price, image) === false),
      { numRuns: 100 },
    );
  });

  it('validateForm returns false when price is invalid', () => {
    fc.assert(
      fc.property(arbitraryValidName, arbitraryInvalidPriceString, arbitraryValidImage,
        (name, price, image) => validateForm(name, price, image) === false),
      { numRuns: 100 },
    );
  });

  it('validateForm returns false when image is null', () => {
    fc.assert(
      fc.property(arbitraryValidName, arbitraryValidPrice,
        (name, price) => validateForm(name, price, null) === false),
      { numRuns: 100 },
    );
  });

  it('validateForm returns false for any combination with at least one invalid field', () => {
    const arbitraryInvalid = fc.oneof(
      fc.record({ name: arbitraryWhitespaceString, price: arbitraryValidPrice, image: arbitraryValidImage }),
      fc.record({ name: arbitraryValidName, price: arbitraryInvalidPriceString, image: arbitraryValidImage }),
      fc.record({ name: arbitraryValidName, price: arbitraryValidPrice, image: fc.constant(null) as fc.Arbitrary<string | null> }),
      fc.record({ name: arbitraryWhitespaceString, price: arbitraryInvalidPriceString, image: fc.constant(null) as fc.Arbitrary<string | null> }),
    );
    fc.assert(
      fc.property(arbitraryInvalid, ({ name, price, image }) => validateForm(name, price, image) === false),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// Toast notification integration (Requirements 3.1, 3.2, 5.2, 5.3)
// ---------------------------------------------------------------------------

describe('AddProductScreen — toast notification integration', () => {
  it('shows success toast when product is added successfully (Requirement 3.1, 3.2)', async () => {
    const imagePicker = require('../services/imagePicker');
    imagePicker.pickFromGallery.mockResolvedValueOnce('file://test-image.jpg');

    renderScreen();
    fireEvent.changeText(screen.getByTestId('name-input'), 'Test Product');
    fireEvent.changeText(screen.getByTestId('price-input'), '19.99');

    // Intercept Alert to immediately invoke the Gallery handler
    const { Alert } = require('react-native');
    jest.spyOn(Alert, 'alert').mockImplementationOnce(
      (...args: any[]) => {
        const buttons = args[2] as Array<{ text: string; onPress?: () => void }>;
        buttons?.find((b) => b.text === 'Gallery')?.onPress?.();
      },
    );

    fireEvent.press(screen.getByTestId('image-picker-button'));
    await act(async () => { await Promise.resolve(); });

    fireEvent.press(screen.getByTestId('submit-button'));

    expect(mockToastShow).toHaveBeenCalledWith('Product added successfully', 'success', 3000);
    expect(mockNavigate).toHaveBeenCalledWith('Home');
  });

  it('shows error toast when product limit is reached (Requirement 5.2, 5.3)', async () => {
    // Set mock state to have 5 products (at limit)
    mockState.products = [
      { id: '1', name: 'Product 1', price: 10, image: 'img1' },
      { id: '2', name: 'Product 2', price: 20, image: 'img2' },
      { id: '3', name: 'Product 3', price: 30, image: 'img3' },
      { id: '4', name: 'Product 4', price: 40, image: 'img4' },
      { id: '5', name: 'Product 5', price: 50, image: 'img5' },
    ];

    const imagePicker = require('../services/imagePicker');
    imagePicker.pickFromGallery.mockResolvedValueOnce('file://test-image.jpg');

    renderScreen();
    fireEvent.changeText(screen.getByTestId('name-input'), 'Test Product');
    fireEvent.changeText(screen.getByTestId('price-input'), '19.99');

    // Intercept Alert to immediately invoke the Gallery handler
    const { Alert } = require('react-native');
    jest.spyOn(Alert, 'alert').mockImplementationOnce(
      (...args: any[]) => {
        const buttons = args[2] as Array<{ text: string; onPress?: () => void }>;
        buttons?.find((b) => b.text === 'Gallery')?.onPress?.();
      },
    );

    fireEvent.press(screen.getByTestId('image-picker-button'));
    await act(async () => { await Promise.resolve(); });

    fireEvent.press(screen.getByTestId('submit-button'));

    expect(mockToastShow).toHaveBeenCalledWith('Product limit reached (5 max)', 'error', 3000);
    expect(mockAddProduct).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('toast appears before navigation (Requirement 3.1)', async () => {
    const imagePicker = require('../services/imagePicker');
    imagePicker.pickFromGallery.mockResolvedValueOnce('file://test-image.jpg');

    renderScreen();
    fireEvent.changeText(screen.getByTestId('name-input'), 'Test Product');
    fireEvent.changeText(screen.getByTestId('price-input'), '19.99');

    const { Alert } = require('react-native');
    jest.spyOn(Alert, 'alert').mockImplementationOnce(
      (...args: any[]) => {
        const buttons = args[2] as Array<{ text: string; onPress?: () => void }>;
        buttons?.find((b) => b.text === 'Gallery')?.onPress?.();
      },
    );

    fireEvent.press(screen.getByTestId('image-picker-button'));
    await act(async () => { await Promise.resolve(); });

    // Track call order
    const callOrder: string[] = [];
    mockToastShow.mockImplementation(() => callOrder.push('toast'));
    mockNavigate.mockImplementation(() => callOrder.push('navigate'));

    fireEvent.press(screen.getByTestId('submit-button'));

    expect(callOrder).toEqual(['toast', 'navigate']);
  });
});
