# ToastContainer Component

## Overview

The `ToastContainer` component is a container that integrates the `Toast` component with the `ToastService`. It listens to toast state changes from the service and renders toast notifications accordingly.

## Usage

### 1. Add ToastContainer to Your App

The `ToastContainer` should be added at the root level of your application (typically in `App.tsx`) so it can display toasts from anywhere in the app:

```tsx
import { ToastContainer } from './src/components';

export default function App() {
  return (
    <ProductProvider>
      <NavigationContainer>
        <RootNavigator />
        <ToastContainer />
      </NavigationContainer>
    </ProductProvider>
  );
}
```

### 2. Show Toasts from Anywhere

Once the `ToastContainer` is added to your app, you can show toasts from any component by using the `toastService`:

```tsx
import { toastService } from '../services/toastService';

// Show a success toast
toastService.show('Product added successfully', 'success', 3000);

// Show an error toast
toastService.show('Product limit reached (5 max)', 'error', 3000);

// Show an info toast
toastService.show('Loading...', 'info', 2000);
```

## Features

- **Automatic Subscription**: The container automatically subscribes to the toast service when mounted
- **Queue Management**: Multiple toasts are queued and displayed one at a time
- **Auto-dismiss**: Toasts automatically dismiss after the specified duration
- **Clean Unmount**: Properly cleans up subscriptions when unmounted

## Integration with Toast Component

The `ToastContainer` renders the `Toast` component with the following props:

- `message`: The message from the current toast
- `type`: The type of toast (success, error, info)
- `visible`: Always `true` when a toast is active
- `onDismiss`: Callback that dismisses the current toast via the service
- `duration`: The duration before auto-dismiss

## Requirements Addressed

- **3.1**: Display toast notification when product is successfully added
- **3.5**: Position near top without obscuring critical content

## Testing

The component includes comprehensive tests covering:

- Rendering nothing when no toast is active
- Rendering the Toast component when a toast is shown
- Passing correct props to the Toast component
- Updating when a new toast is shown
- Hiding toast when dismissed
- Handling multiple toasts in queue
- Cleaning up subscriptions on unmount

Run tests with:

```bash
npm test -- ToastContainer.test.tsx
```
