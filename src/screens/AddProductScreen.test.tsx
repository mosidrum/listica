/**
 * Tests for AddProductScreen — unit tests + property-based tests.
 * Requirements: 2.4, 2.5, 3.4, 3.5, 3.6
 */

import * as fc from 'fast-check';
import React from 'react';
import { create as rendererCreate, act } from 'react-test-renderer';
import { validateForm } from '../services/validator';

// ---------------------------------------------------------------------------
// Mock React Native
// ---------------------------------------------------------------------------

jest.mock('react-native', () => {
  const React = require('react');
  return {
    View: ({ children, testID }: { children?: React.ReactNode; testID?: string }) =>
      React.createElement('View', { testID }, children),
    Text: ({ children, testID }: { children?: React.ReactNode; testID?: string }) =>
      React.createElement('Text', { testID }, children),
    TextInput: ({ testID, value, onChangeText, onBlur }: {
      testID?: string; value?: string;
      onChangeText?: (v: string) => void; onBlur?: () => void;
    }) => React.createElement('TextInput', { testID, value, onChangeText, onBlur }),
    Image: ({ testID, source }: { testID?: string; source?: { uri?: string } }) =>
      React.createElement('Image', { testID, source }),
    TouchableOpacity: ({ children, testID, disabled, onPress }: {
      children?: React.ReactNode; testID?: string; disabled?: boolean; onPress?: () => void;
    }) => React.createElement('TouchableOpacity', { testID, disabled, onPress }, children),
    ScrollView: ({ children }: { children?: React.ReactNode }) =>
      React.createElement('ScrollView', {}, children),
    KeyboardAvoidingView: ({ children }: { children?: React.ReactNode }) =>
      React.createElement('KeyboardAvoidingView', {}, children),
    StyleSheet: { create: (s: Record<string, unknown>) => s },
    Alert: { alert: jest.fn() },
    Platform: { OS: 'android' },
  };
});

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({ useNavigation: () => ({ navigate: mockNavigate }) }));
jest.mock('@react-navigation/stack', () => ({ createStackNavigator: jest.fn() }));

const mockAddProduct = jest.fn();
jest.mock('../context/ProductContext', () => ({
  useProductContext: () => ({ state: { products: [] }, addProduct: mockAddProduct }),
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

import AddProductScreen from './AddProductScreen';

// ---------------------------------------------------------------------------
// Tree traversal helpers
// ---------------------------------------------------------------------------

type RenderedNode = {
  type: string;
  props: Record<string, unknown>;
  children?: RenderedNode[] | null;
};

function findByTestID(node: RenderedNode | string | null | undefined, testID: string): RenderedNode | null {
  if (!node || typeof node === 'string') return null;
  if (node.props?.testID === testID) return node;
  if (node.children) {
    for (const c of node.children) {
      const found = findByTestID(c as RenderedNode, testID);
      if (found) return found;
    }
  }
  return null;
}

function collectTestIDs(node: RenderedNode | string | null | undefined): string[] {
  if (!node || typeof node === 'string') return [];
  const ids: string[] = [];
  if (node.props?.testID) ids.push(node.props.testID as string);
  if (node.children) for (const c of node.children) ids.push(...collectTestIDs(c as RenderedNode));
  return ids;
}

// ---------------------------------------------------------------------------
// Render + interaction helpers
// ---------------------------------------------------------------------------

function renderAddProductScreen() {
  let instance: ReturnType<typeof rendererCreate> | undefined;
  act(() => { instance = rendererCreate(React.createElement(AddProductScreen)); });
  return instance!;
}

function simulateChangeText(renderer: ReturnType<typeof rendererCreate>, testID: string, value: string) {
  act(() => {
    const node = findByTestID(renderer.toJSON() as unknown as RenderedNode, testID);
    if (!node) throw new Error(`Node "${testID}" not found`);
    (node.props.onChangeText as (v: string) => void)(value);
  });
}

function simulateBlur(renderer: ReturnType<typeof rendererCreate>, testID: string) {
  act(() => {
    const node = findByTestID(renderer.toJSON() as unknown as RenderedNode, testID);
    if (!node) throw new Error(`Node "${testID}" not found`);
    (node.props.onBlur as () => void)();
  });
}

function simulatePress(renderer: ReturnType<typeof rendererCreate>, testID: string) {
  act(() => {
    const node = findByTestID(renderer.toJSON() as unknown as RenderedNode, testID);
    if (!node) throw new Error(`Node "${testID}" not found`);
    (node.props.onPress as () => void)();
  });
}

beforeEach(() => { mockNavigate.mockClear(); mockAddProduct.mockClear(); });

// ---------------------------------------------------------------------------
// No errors before field is touched — unit tests (Requirement 3.6)
// ---------------------------------------------------------------------------

describe('AddProductScreen — no errors before field is touched (Requirement 3.6)', () => {
  it('does not show name-error on initial render', () => {
    expect(collectTestIDs(renderAddProductScreen().toJSON() as unknown as RenderedNode)).not.toContain('name-error');
  });

  it('does not show price-error on initial render', () => {
    expect(collectTestIDs(renderAddProductScreen().toJSON() as unknown as RenderedNode)).not.toContain('price-error');
  });

  it('does not show image-error on initial render', () => {
    expect(collectTestIDs(renderAddProductScreen().toJSON() as unknown as RenderedNode)).not.toContain('image-error');
  });

  it('does not show name-error after typing but before blur', () => {
    const r = renderAddProductScreen();
    simulateChangeText(r, 'name-input', '');
    expect(collectTestIDs(r.toJSON() as unknown as RenderedNode)).not.toContain('name-error');
  });

  it('does not show price-error after typing but before blur', () => {
    const r = renderAddProductScreen();
    simulateChangeText(r, 'price-input', '-5');
    expect(collectTestIDs(r.toJSON() as unknown as RenderedNode)).not.toContain('price-error');
  });
});

// ---------------------------------------------------------------------------
// Inline errors after blur — unit tests (Requirement 3.5)
// ---------------------------------------------------------------------------

describe('AddProductScreen — inline errors appear after blur on invalid fields (Requirement 3.5)', () => {
  it('shows name-error after blurring with empty value', () => {
    const r = renderAddProductScreen();
    simulateBlur(r, 'name-input');
    expect(collectTestIDs(r.toJSON() as unknown as RenderedNode)).toContain('name-error');
  });

  it('shows name-error after blurring with whitespace-only value', () => {
    const r = renderAddProductScreen();
    simulateChangeText(r, 'name-input', '   ');
    simulateBlur(r, 'name-input');
    expect(collectTestIDs(r.toJSON() as unknown as RenderedNode)).toContain('name-error');
  });

  it('does NOT show name-error after blurring with a valid value', () => {
    const r = renderAddProductScreen();
    simulateChangeText(r, 'name-input', 'Valid Product');
    simulateBlur(r, 'name-input');
    expect(collectTestIDs(r.toJSON() as unknown as RenderedNode)).not.toContain('name-error');
  });

  it('shows price-error after blurring with empty value', () => {
    const r = renderAddProductScreen();
    simulateBlur(r, 'price-input');
    expect(collectTestIDs(r.toJSON() as unknown as RenderedNode)).toContain('price-error');
  });

  it('shows price-error after blurring with zero value', () => {
    const r = renderAddProductScreen();
    simulateChangeText(r, 'price-input', '0');
    simulateBlur(r, 'price-input');
    expect(collectTestIDs(r.toJSON() as unknown as RenderedNode)).toContain('price-error');
  });

  it('shows price-error after blurring with negative value', () => {
    const r = renderAddProductScreen();
    simulateChangeText(r, 'price-input', '-10');
    simulateBlur(r, 'price-input');
    expect(collectTestIDs(r.toJSON() as unknown as RenderedNode)).toContain('price-error');
  });

  it('shows price-error after blurring with non-numeric value', () => {
    const r = renderAddProductScreen();
    simulateChangeText(r, 'price-input', 'abc');
    simulateBlur(r, 'price-input');
    expect(collectTestIDs(r.toJSON() as unknown as RenderedNode)).toContain('price-error');
  });

  it('does NOT show price-error after blurring with a valid value', () => {
    const r = renderAddProductScreen();
    simulateChangeText(r, 'price-input', '9.99');
    simulateBlur(r, 'price-input');
    expect(collectTestIDs(r.toJSON() as unknown as RenderedNode)).not.toContain('price-error');
  });

  it('name-error disappears when user corrects the name after blur', () => {
    const r = renderAddProductScreen();
    simulateBlur(r, 'name-input');
    expect(collectTestIDs(r.toJSON() as unknown as RenderedNode)).toContain('name-error');
    simulateChangeText(r, 'name-input', 'Fixed Name');
    expect(collectTestIDs(r.toJSON() as unknown as RenderedNode)).not.toContain('name-error');
  });

  it('price-error disappears when user corrects the price after blur', () => {
    const r = renderAddProductScreen();
    simulateChangeText(r, 'price-input', '0');
    simulateBlur(r, 'price-input');
    expect(collectTestIDs(r.toJSON() as unknown as RenderedNode)).toContain('price-error');
    simulateChangeText(r, 'price-input', '19.99');
    expect(collectTestIDs(r.toJSON() as unknown as RenderedNode)).not.toContain('price-error');
  });
});

// ---------------------------------------------------------------------------
// Submit button disabled — unit tests (Requirement 3.4)
// ---------------------------------------------------------------------------

describe('AddProductScreen — submit button disabled with invalid form state (Requirement 3.4)', () => {
  it('submit button is disabled on initial render', () => {
    expect(findByTestID(renderAddProductScreen().toJSON() as unknown as RenderedNode, 'submit-button')!.props.disabled).toBe(true);
  });

  it('submit button is disabled when only name is filled', () => {
    const r = renderAddProductScreen();
    simulateChangeText(r, 'name-input', 'My Product');
    expect(findByTestID(r.toJSON() as unknown as RenderedNode, 'submit-button')!.props.disabled).toBe(true);
  });

  it('submit button is disabled when only price is filled', () => {
    const r = renderAddProductScreen();
    simulateChangeText(r, 'price-input', '9.99');
    expect(findByTestID(r.toJSON() as unknown as RenderedNode, 'submit-button')!.props.disabled).toBe(true);
  });

  it('submit button is disabled when name and price are filled but image is null', () => {
    const r = renderAddProductScreen();
    simulateChangeText(r, 'name-input', 'My Product');
    simulateChangeText(r, 'price-input', '9.99');
    expect(findByTestID(r.toJSON() as unknown as RenderedNode, 'submit-button')!.props.disabled).toBe(true);
  });

  it('submit button is disabled when name is whitespace-only', () => {
    const r = renderAddProductScreen();
    simulateChangeText(r, 'name-input', '   ');
    simulateChangeText(r, 'price-input', '9.99');
    expect(findByTestID(r.toJSON() as unknown as RenderedNode, 'submit-button')!.props.disabled).toBe(true);
  });

  it('submit button is disabled when price is zero', () => {
    const r = renderAddProductScreen();
    simulateChangeText(r, 'name-input', 'My Product');
    simulateChangeText(r, 'price-input', '0');
    expect(findByTestID(r.toJSON() as unknown as RenderedNode, 'submit-button')!.props.disabled).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Navigation on submit — unit tests (Requirement 2.5)
// ---------------------------------------------------------------------------

describe('AddProductScreen — navigation back to Home_Screen on successful submit (Requirement 2.5)', () => {
  it('does NOT navigate when form is invalid (missing image)', () => {
    const r = renderAddProductScreen();
    simulateChangeText(r, 'name-input', 'My Product');
    simulateChangeText(r, 'price-input', '9.99');
    const btn = findByTestID(r.toJSON() as unknown as RenderedNode, 'submit-button');
    const onPress = btn!.props.onPress as (() => void) | undefined;
    if (onPress) act(() => { onPress(); });
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('calls addProduct and navigates to Home when form is fully valid', async () => {
    const imagePicker = require('../services/imagePicker');
    imagePicker.pickFromGallery.mockResolvedValueOnce('file://test-image.jpg');

    const r = renderAddProductScreen();
    simulateChangeText(r, 'name-input', 'Test Product');
    simulateChangeText(r, 'price-input', '19.99');

    const mockAlert = require('react-native').Alert;
    mockAlert.alert.mockImplementationOnce(
      (_t: string, _m: string, buttons: Array<{ text: string; onPress?: () => void }>) => {
        const gallery = buttons.find((b) => b.text === 'Gallery');
        if (gallery?.onPress) gallery.onPress();
      },
    );

    act(() => {
      const pickerBtn = findByTestID(r.toJSON() as unknown as RenderedNode, 'image-picker-button');
      (pickerBtn!.props.onPress as () => void)();
    });

    await act(async () => { await Promise.resolve(); });

    expect(findByTestID(r.toJSON() as unknown as RenderedNode, 'submit-button')!.props.disabled).toBe(false);

    simulatePress(r, 'submit-button');

    expect(mockAddProduct).toHaveBeenCalledTimes(1);
    expect(mockAddProduct).toHaveBeenCalledWith({ name: 'Test Product', price: 19.99, image: 'file://test-image.jpg' });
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
 * Tag: `Feature: product-upload-app, Property 6: Submit button disabled when any field is invalid`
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
