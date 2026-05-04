const React = require('react');

const SafeAreaProvider = ({ children }) => children;
SafeAreaProvider.displayName = 'SafeAreaProvider';

const SafeAreaView = React.forwardRef(({ children, style, edges, ...props }, ref) =>
  React.createElement('View', { ...props, style, ref }, children)
);
SafeAreaView.displayName = 'SafeAreaView';

module.exports = {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  useSafeAreaFrame: () => ({ x: 0, y: 0, width: 390, height: 844 }),
  SafeAreaInsetsContext: React.createContext(null),
};
