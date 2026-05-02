/**
 * Tests for HomeScreen — unit tests + property-based tests.
 * Requirements: 6.1, 6.2, 6.3, 6.4, 4.3
 */

import * as fc from 'fast-check';
import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { Product } from '../types/index';

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn() }),
}));

jest.mock('@react-navigation/stack', () => ({
  createStackNavigator: jest.fn(),
}));

const mockContextState: { products: Product[] } = { products: [] };

jest.mock('../context/ProductContext', () => ({
  useProductContext: () => ({ state: mockContextState, addProduct: jest.fn() }),
}));

import HomeScreen from './HomeScreen';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const P = (id: string, name: string, price: number, image: string): Product => ({ id, name, price, image });
const PA = P('1', 'Widget Alpha', 9.99, 'file://img/alpha.jpg');
const PB = P('2', 'Gadget Beta', 24.5, 'file://img/beta.jpg');
const PC = P('3', 'Thing Gamma', 4.0, 'file://img/gamma.jpg');
const PD = P('4', 'Doohickey Delta', 99.0, 'file://img/delta.jpg');
const PE = P('5', 'Whatsit Epsilon', 1.0, 'file://img/epsilon.jpg');
const FIVE = [PA, PB, PC, PD, PE];

function renderWith(products: Product[]) {
  mockContextState.products = products;
  return render(<HomeScreen />);
}

afterEach(() => {
  mockContextState.products = [];
});

// ---------------------------------------------------------------------------
// Empty state (Requirement 6.2)
// ---------------------------------------------------------------------------

describe('HomeScreen — empty state (Requirement 6.2)', () => {
  it('renders the empty-state container when the product list is empty', () => {
    renderWith([]);
    expect(screen.getByTestId('empty-state')).toBeTruthy();
  });

  it('renders the empty-state message text when the product list is empty', () => {
    renderWith([]);
    expect(screen.getByText(/no products/i)).toBeTruthy();
  });

  it('does NOT render the empty-state container when products exist', () => {
    renderWith([PA]);
    expect(screen.queryByTestId('empty-state')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Product list rendering (Requirement 6.1)
// ---------------------------------------------------------------------------

describe('HomeScreen — product list rendering (Requirement 6.1)', () => {
  it('renders the product item container for a single product', () => {
    renderWith([PA]);
    expect(screen.getByTestId(`product-item-${PA.id}`)).toBeTruthy();
  });

  it('renders the product name for a single product', () => {
    renderWith([PA]);
    expect(screen.getByText(PA.name)).toBeTruthy();
  });

  it('renders the product price formatted as $X.XX for a single product', () => {
    renderWith([PA]);
    expect(screen.getByText(`$${PA.price.toFixed(2)}`)).toBeTruthy();
  });

  it('renders the product image for a single product', () => {
    renderWith([PA]);
    expect(screen.getByTestId(`product-image-${PA.id}`)).toBeTruthy();
  });

  it('renders name, price, and image testIDs for a single product', () => {
    renderWith([PA]);
    expect(screen.getByTestId(`product-name-${PA.id}`)).toBeTruthy();
    expect(screen.getByTestId(`product-price-${PA.id}`)).toBeTruthy();
    expect(screen.getByTestId(`product-image-${PA.id}`)).toBeTruthy();
  });

  it('renders name, price, and image for each of multiple products', () => {
    renderWith([PA, PB, PC]);
    for (const p of [PA, PB, PC]) {
      expect(screen.getByTestId(`product-item-${p.id}`)).toBeTruthy();
      expect(screen.getByText(p.name)).toBeTruthy();
      expect(screen.getByText(`$${p.price.toFixed(2)}`)).toBeTruthy();
      expect(screen.getByTestId(`product-image-${p.id}`)).toBeTruthy();
    }
  });

  it('renders all 5 products when the list is at the limit', () => {
    renderWith(FIVE);
    for (const p of FIVE) {
      expect(screen.getByTestId(`product-item-${p.id}`)).toBeTruthy();
    }
  });
});

// ---------------------------------------------------------------------------
// Add Product button state (Requirements 4.3, 6.3, 6.4)
// ---------------------------------------------------------------------------

describe('HomeScreen — Add Product button state (Requirements 4.3, 6.3, 6.4)', () => {
  it('renders the Add Product button', () => {
    renderWith([]);
    expect(screen.getByTestId('add-product-button')).toBeTruthy();
  });

  it('button is enabled when products.length === 0', () => {
    renderWith([]);
    expect(screen.getByTestId('add-product-button').props.accessibilityState?.disabled).toBeFalsy();
  });

  it('button is enabled when products.length === 1', () => {
    renderWith([PA]);
    expect(screen.getByTestId('add-product-button').props.accessibilityState?.disabled).toBeFalsy();
  });

  it('button is enabled when products.length === 4', () => {
    renderWith([PA, PB, PC, PD]);
    expect(screen.getByTestId('add-product-button').props.accessibilityState?.disabled).toBeFalsy();
  });

  it('button is disabled when products.length === 5', () => {
    renderWith(FIVE);
    expect(screen.getByTestId('add-product-button').props.accessibilityState?.disabled).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Property 8: All product fields are rendered on Home_Screen
// ---------------------------------------------------------------------------

const arbitraryProduct: fc.Arbitrary<Product> = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 50 }).filter((s) => s.trim().length > 0),
  price: fc.double({ min: 0.01, max: 9999, noNaN: true }),
  image: fc.constant('file://img/test.jpg'),
});

/**
 * Property 8: All product fields are rendered on Home_Screen.
 * Validates: Requirements 6.1
 * Tag: `Feature: listica, Property 8: All product fields are rendered on Home_Screen`
 */
describe('HomeScreen — Property 8: All product fields are rendered on Home_Screen', () => {
  it('renders name, price, and image testIDs for every product in any non-empty list', () => {
    fc.assert(
      fc.property(
        fc.array(arbitraryProduct, { minLength: 1, maxLength: 5 }),
        (products) => {
          const { unmount } = renderWith(products);
          let pass = true;
          for (const p of products) {
            if (!screen.queryByTestId(`product-name-${p.id}`)) { pass = false; break; }
            if (!screen.queryByTestId(`product-price-${p.id}`)) { pass = false; break; }
            if (!screen.queryByTestId(`product-image-${p.id}`)) { pass = false; break; }
          }
          unmount();
          return pass;
        },
      ),
      { numRuns: 50 },
    );
  });
});
