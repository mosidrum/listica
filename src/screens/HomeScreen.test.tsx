/**
 * Tests for HomeScreen — unit tests + property-based tests.
 * Requirements: 6.1, 6.2, 6.3, 6.4, 4.3
 */

import * as fc from 'fast-check';
import React from 'react';
import { create as rendererCreate, act } from 'react-test-renderer';
import { Product } from '../types/index';

// ---------------------------------------------------------------------------
// Mock React Native
// ---------------------------------------------------------------------------

jest.mock('react-native', () => ({
  View: ({ children, testID }: { children?: React.ReactNode; testID?: string }) =>
    React.createElement('View', { testID }, children),
  Text: ({ children, testID }: { children?: React.ReactNode; testID?: string }) =>
    React.createElement('Text', { testID }, children),
  Image: ({ testID, source }: { testID?: string; source?: { uri?: string } }) =>
    React.createElement('Image', { testID, source }),
  FlatList: ({
    data,
    renderItem,
    ListEmptyComponent,
    testID,
  }: {
    data: Product[];
    renderItem: (info: { item: Product }) => React.ReactNode;
    ListEmptyComponent?: React.ReactNode | (() => React.ReactNode);
    testID?: string;
  }) => {
    const items =
      data && data.length > 0
        ? data.map((item) => renderItem({ item }))
        : typeof ListEmptyComponent === 'function'
        ? [ListEmptyComponent()]
        : ListEmptyComponent
        ? [ListEmptyComponent]
        : [];
    return React.createElement('FlatList', { testID }, ...items);
  },
  TouchableOpacity: ({
    children,
    testID,
    disabled,
  }: {
    children?: React.ReactNode;
    testID?: string;
    disabled?: boolean;
  }) => React.createElement('TouchableOpacity', { testID, disabled }, children),
  StyleSheet: { create: (s: Record<string, unknown>) => s },
  Alert: { alert: jest.fn() },
}));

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
// Tree traversal helpers
// ---------------------------------------------------------------------------

type RenderedNode = {
  type: string;
  props: Record<string, unknown>;
  children?: RenderedNode[] | null;
};

function collectTestIDs(node: RenderedNode | string | null | undefined): string[] {
  if (!node || typeof node === 'string') return [];
  const ids: string[] = [];
  if (node.props?.testID) ids.push(node.props.testID as string);
  if (node.children) for (const c of node.children) ids.push(...collectTestIDs(c as RenderedNode));
  return ids;
}

function collectTextContent(node: RenderedNode | string | null | undefined): string[] {
  if (!node) return [];
  if (typeof node === 'string') return [node];
  const texts: string[] = [];
  if (node.type === 'Text' && node.children) {
    const full = (node.children as Array<RenderedNode | string>)
      .filter((c): c is string => typeof c === 'string').join('');
    if (full) texts.push(full);
  }
  if (node.children) for (const c of node.children) texts.push(...collectTextContent(c as RenderedNode));
  return texts;
}

function collectImageURIs(node: RenderedNode | string | null | undefined): string[] {
  if (!node || typeof node === 'string') return [];
  const uris: string[] = [];
  if (node.type === 'Image' && node.props?.source) {
    const src = node.props.source as { uri?: string };
    if (src.uri) uris.push(src.uri);
  }
  if (node.children) for (const c of node.children) uris.push(...collectImageURIs(c as RenderedNode));
  return uris;
}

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

function renderHomeScreen(products: Product[]): RenderedNode | null {
  mockContextState.products = products;
  let instance: ReturnType<typeof rendererCreate> | undefined;
  act(() => { instance = rendererCreate(React.createElement(HomeScreen)); });
  return instance!.toJSON() as unknown as RenderedNode | null;
}

// ---------------------------------------------------------------------------
// Test data
// ---------------------------------------------------------------------------

const P = (id: string, name: string, price: number, image: string): Product => ({ id, name, price, image });
const PA = P('1', 'Widget Alpha', 9.99, 'file://img/alpha.jpg');
const PB = P('2', 'Gadget Beta', 24.5, 'file://img/beta.jpg');
const PC = P('3', 'Thing Gamma', 4.0, 'file://img/gamma.jpg');
const PD = P('4', 'Doohickey Delta', 99.0, 'file://img/delta.jpg');
const PE = P('5', 'Whatsit Epsilon', 1.0, 'file://img/epsilon.jpg');
const FIVE = [PA, PB, PC, PD, PE];

afterEach(() => { mockContextState.products = []; });

// ---------------------------------------------------------------------------
// Empty state — unit tests (Requirement 6.2)
// ---------------------------------------------------------------------------

describe('HomeScreen — empty state (Requirement 6.2)', () => {
  it('renders the empty-state container when the product list is empty', () => {
    expect(collectTestIDs(renderHomeScreen([])!)).toContain('empty-state');
  });

  it('renders the empty-state message text when the product list is empty', () => {
    expect(collectTextContent(renderHomeScreen([])!).some((t) => t.toLowerCase().includes('no products'))).toBe(true);
  });

  it('does NOT render the empty-state container when products exist', () => {
    expect(collectTestIDs(renderHomeScreen([PA])!)).not.toContain('empty-state');
  });
});

// ---------------------------------------------------------------------------
// Product list rendering — unit tests (Requirement 6.1)
// ---------------------------------------------------------------------------

describe('HomeScreen — product list rendering (Requirement 6.1)', () => {
  it('renders the product item container for a single product', () => {
    expect(collectTestIDs(renderHomeScreen([PA])!)).toContain(`product-item-${PA.id}`);
  });

  it('renders the product name for a single product', () => {
    expect(collectTextContent(renderHomeScreen([PA])!).some((t) => t.includes(PA.name))).toBe(true);
  });

  it('renders the product price formatted as $X.XX for a single product', () => {
    expect(collectTextContent(renderHomeScreen([PA])!).some((t) => t.includes(PA.price.toFixed(2)))).toBe(true);
  });

  it('renders the product image URI for a single product', () => {
    expect(collectImageURIs(renderHomeScreen([PA])!)).toContain(PA.image);
  });

  it('renders name, price, and image testIDs for a single product', () => {
    const ids = collectTestIDs(renderHomeScreen([PA])!);
    expect(ids).toContain(`product-name-${PA.id}`);
    expect(ids).toContain(`product-price-${PA.id}`);
    expect(ids).toContain(`product-image-${PA.id}`);
  });

  it('renders name, price, and image for each of multiple products', () => {
    const products = [PA, PB, PC];
    const root = renderHomeScreen(products)!;
    const ids = collectTestIDs(root), texts = collectTextContent(root), uris = collectImageURIs(root);
    for (const p of products) {
      expect(ids).toContain(`product-item-${p.id}`);
      expect(ids).toContain(`product-name-${p.id}`);
      expect(ids).toContain(`product-price-${p.id}`);
      expect(ids).toContain(`product-image-${p.id}`);
      expect(texts.some((t) => t.includes(p.name))).toBe(true);
      expect(texts.some((t) => t.includes(p.price.toFixed(2)))).toBe(true);
      expect(uris).toContain(p.image);
    }
  });

  it('renders all 5 products when the list is at the limit', () => {
    const ids = collectTestIDs(renderHomeScreen(FIVE)!);
    for (const p of FIVE) expect(ids).toContain(`product-item-${p.id}`);
  });
});

// ---------------------------------------------------------------------------
// Add Product button state — unit tests (Requirements 4.3, 6.3, 6.4)
// ---------------------------------------------------------------------------

describe('HomeScreen — Add Product button state (Requirements 4.3, 6.3, 6.4)', () => {
  it('renders the Add Product button', () => {
    expect(collectTestIDs(renderHomeScreen([])!)).toContain('add-product-button');
  });

  it('button is ENABLED when products.length === 0', () => {
    expect(findByTestID(renderHomeScreen([])!, 'add-product-button')!.props.disabled).toBeFalsy();
  });

  it('button is ENABLED when products.length === 1', () => {
    expect(findByTestID(renderHomeScreen([PA])!, 'add-product-button')!.props.disabled).toBeFalsy();
  });

  it('button is ENABLED when products.length === 4', () => {
    expect(findByTestID(renderHomeScreen([PA, PB, PC, PD])!, 'add-product-button')!.props.disabled).toBeFalsy();
  });

  it('button is DISABLED when products.length === 5', () => {
    expect(findByTestID(renderHomeScreen(FIVE)!, 'add-product-button')!.props.disabled).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Property 8: All product fields are rendered on Home_Screen
// ---------------------------------------------------------------------------

const arbitraryProduct: fc.Arbitrary<Product> = fc.record({
  id: fc.string({ minLength: 1, maxLength: 20 }).filter((s) => s.trim().length > 0),
  name: fc.string({ minLength: 1, maxLength: 50 }).filter((s) => s.trim().length > 0),
  price: fc.double({ min: 0.01, max: 1_000_000, noNaN: true }),
  image: fc.string({ minLength: 1, maxLength: 200 }).filter((s) => s.trim().length > 0),
});

/**
 * Property 8: All product fields are rendered on Home_Screen.
 * Validates: Requirements 6.1
 * Tag: `Feature: product-upload-app, Property 8: All product fields are rendered on Home_Screen`
 */
describe('HomeScreen — Property 8: All product fields are rendered on Home_Screen', () => {
  it('renders name, price, and image for every product in any non-empty product list', () => {
    fc.assert(
      fc.property(
        fc.array(arbitraryProduct, { minLength: 1, maxLength: 5 }),
        (products) => {
          const root = renderHomeScreen(products);
          if (!root) return false;
          const ids = collectTestIDs(root), texts = collectTextContent(root), uris = collectImageURIs(root);
          for (const p of products) {
            if (!ids.includes(`product-item-${p.id}`)) return false;
            if (!texts.some((t) => t.includes(p.name))) return false;
            if (!texts.some((t) => t.includes(p.price.toFixed(2)))) return false;
            if (!uris.includes(p.image)) return false;
          }
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  it('renders name, price, and image testIDs for every product in any non-empty product list', () => {
    fc.assert(
      fc.property(
        fc.array(arbitraryProduct, { minLength: 1, maxLength: 5 }),
        (products) => {
          const root = renderHomeScreen(products);
          if (!root) return false;
          const ids = collectTestIDs(root);
          for (const p of products) {
            if (!ids.includes(`product-name-${p.id}`)) return false;
            if (!ids.includes(`product-price-${p.id}`)) return false;
            if (!ids.includes(`product-image-${p.id}`)) return false;
          }
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });
});
