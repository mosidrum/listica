// Required by react-test-renderer in React 19 to suppress act() environment warnings.
// Without this, every state update inside act() logs a console.error even though
// the tests pass correctly.
// See: https://github.com/reactwg/react-18/discussions/102
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;
