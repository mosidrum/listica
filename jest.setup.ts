// Required by React 19 testing libraries to suppress act() environment warnings.
// @testing-library/react-native uses React's act() internally and needs this flag
// to prevent console.error messages during state updates in tests.
// Without this, every state update inside act() logs a console.error even though
// the tests pass correctly.
// See: https://github.com/reactwg/react-18/discussions/102
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

// Suppress react-test-renderer deprecation warnings
// react-test-renderer is a peer dependency of @testing-library/react-native
// and shows deprecation warnings in React 19. We suppress these warnings
// to keep test output clean while waiting for the library to migrate.
const originalConsoleError = console.error;
console.error = (...args: unknown[]) => {
  const message = String(args[0]);
  if (message.includes('react-test-renderer is deprecated')) {
    return;
  }
  originalConsoleError(...args);
};
