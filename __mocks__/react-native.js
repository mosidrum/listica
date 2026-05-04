// Mock for react-native to prevent ES module import errors in Jest
// This mock provides the minimal exports needed for @testing-library/react-native
const React = require('react');

// Mock component factory
const mockComponent = (name) => {
  const Component = React.forwardRef((props, ref) => {
    return React.createElement(name, { ...props, ref });
  });
  Component.displayName = name;
  return Component;
};

module.exports = {
  // Platform
  Platform: {
    OS: 'ios',
    Version: '14.0',
    select: jest.fn((obj) => obj.ios || obj.default),
  },

  // StyleSheet
  StyleSheet: {
    create: jest.fn((styles) => styles),
    flatten: jest.fn((style) => style),
    compose: jest.fn((style1, style2) => [style1, style2]),
  },

  // Alert
  Alert: {
    alert: jest.fn(),
  },

  // Dimensions
  Dimensions: {
    get: jest.fn(() => ({ width: 375, height: 667 })),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  },

  // Components
  View: mockComponent('View'),
  Text: mockComponent('Text'),
  TextInput: mockComponent('TextInput'),
  TouchableOpacity: mockComponent('TouchableOpacity'),
  TouchableHighlight: mockComponent('TouchableHighlight'),
  TouchableWithoutFeedback: mockComponent('TouchableWithoutFeedback'),
  ScrollView: mockComponent('ScrollView'),
  Image: mockComponent('Image'),
  Button: mockComponent('Button'),
  FlatList: React.forwardRef((props, ref) => {
    const { data, renderItem, ListEmptyComponent, testID, ...rest } = props;
    
    // If data is empty and ListEmptyComponent exists, render it
    if ((!data || data.length === 0) && ListEmptyComponent) {
      const EmptyComponent = typeof ListEmptyComponent === 'function' 
        ? ListEmptyComponent 
        : () => ListEmptyComponent;
      return React.createElement('FlatList', { testID, ref, ...rest }, React.createElement(EmptyComponent));
    }
    
    // Render items if data exists
    if (data && data.length > 0 && renderItem) {
      const children = data.map((item, index) => {
        const element = renderItem({ item, index, separators: {} });
        // Clone element with key prop to avoid React warnings
        return React.cloneElement(element, { key: item.id || index });
      });
      return React.createElement('FlatList', { testID, ref, ...rest }, children);
    }
    
    // Default empty FlatList
    return React.createElement('FlatList', { testID, ref, ...rest });
  }),
  SectionList: mockComponent('SectionList'),
  ActivityIndicator: mockComponent('ActivityIndicator'),
  Modal: mockComponent('Modal'),
  Pressable: mockComponent('Pressable'),
  SafeAreaView: mockComponent('SafeAreaView'),
  KeyboardAvoidingView: mockComponent('KeyboardAvoidingView'),
  RefreshControl: mockComponent('RefreshControl'),
  Switch: mockComponent('Switch'),
  StatusBar: mockComponent('StatusBar'),

  // Animated
  Animated: {
    View: mockComponent('Animated.View'),
    Text: mockComponent('Animated.Text'),
    Image: mockComponent('Animated.Image'),
    ScrollView: mockComponent('Animated.ScrollView'),
    Value: jest.fn(() => ({
      setValue: jest.fn(),
      interpolate: jest.fn(() => ({ setValue: jest.fn() })),
    })),
    timing: jest.fn((value, config) => ({
      start: jest.fn((callback) => {
        // Execute callback asynchronously to handle async callbacks properly
        if (callback) {
          setTimeout(async () => {
            await callback({ finished: true });
          }, 0);
        }
      }),
    })),
    spring: jest.fn((value, config) => ({
      start: jest.fn((callback) => {
        if (callback) {
          setTimeout(async () => {
            await callback({ finished: true });
          }, 0);
        }
      }),
    })),
    decay: jest.fn((value, config) => ({
      start: jest.fn((callback) => {
        if (callback) {
          setTimeout(async () => {
            await callback({ finished: true });
          }, 0);
        }
      }),
    })),
    sequence: jest.fn((animations) => ({
      start: jest.fn((callback) => {
        if (callback) {
          setTimeout(async () => {
            await callback({ finished: true });
          }, 0);
        }
      }),
    })),
    parallel: jest.fn((animations) => ({
      start: jest.fn((callback) => {
        if (callback) {
          setTimeout(async () => {
            await callback({ finished: true });
          }, 0);
        }
      }),
    })),
    stagger: jest.fn((delay, animations) => ({
      start: jest.fn((callback) => {
        if (callback) {
          setTimeout(async () => {
            await callback({ finished: true });
          }, 0);
        }
      }),
    })),
    loop: jest.fn((animation) => ({
      start: jest.fn((callback) => {
        if (callback) {
          setTimeout(async () => {
            await callback({ finished: true });
          }, 0);
        }
      }),
    })),
    event: jest.fn(),
    createAnimatedComponent: jest.fn((component) => component),
  },

  // Keyboard
  Keyboard: {
    dismiss: jest.fn(),
    addListener: jest.fn(() => ({ remove: jest.fn() })),
    removeListener: jest.fn(),
  },

  // AppState
  AppState: {
    currentState: 'active',
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
    removeEventListener: jest.fn(),
  },

  // Linking
  Linking: {
    openURL: jest.fn(),
    canOpenURL: jest.fn(() => Promise.resolve(true)),
    getInitialURL: jest.fn(() => Promise.resolve(null)),
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
  },

  // PixelRatio
  PixelRatio: {
    get: jest.fn(() => 2),
    getFontScale: jest.fn(() => 1),
    getPixelSizeForLayoutSize: jest.fn((size) => size * 2),
    roundToNearestPixel: jest.fn((size) => size),
  },

  // Appearance
  Appearance: {
    getColorScheme: jest.fn(() => 'light'),
    addChangeListener: jest.fn(() => ({ remove: jest.fn() })),
  },

  // NativeModules
  NativeModules: {},

  // NativeEventEmitter
  NativeEventEmitter: jest.fn(() => ({
    addListener: jest.fn(() => ({ remove: jest.fn() })),
    removeListener: jest.fn(),
    removeAllListeners: jest.fn(),
  })),

  // findNodeHandle
  findNodeHandle: jest.fn(),

  // AccessibilityInfo
  AccessibilityInfo: {
    isScreenReaderEnabled: jest.fn(() => Promise.resolve(false)),
    addEventListener: jest.fn(() => ({ remove: jest.fn() })),
    announceForAccessibility: jest.fn(),
  },
};
