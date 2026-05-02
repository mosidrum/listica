# Engineering Approach

This document walks through the key decisions made while building the Product Upload App — from architecture to testing strategy.

---

## Starting Point: Spec-Driven Development

The project began with a formal specification before any code was written. Requirements, a design document, and an implementation task list were produced first, then used to drive every subsequent decision. This meant the shape of the data model, the correctness properties the system had to satisfy, and the testing strategy were all settled upfront rather than discovered during implementation.

---

## Architecture

The app follows a three-layer architecture:

**UI layer** — two screens (`HomeScreen`, `AddProductScreen`) that read from and write to the state layer. Neither screen contains business logic; they delegate validation to the Validator module and state mutations to ProductContext.

**State layer** — a single `ProductContext` backed by `useReducer`. The reducer is a pure function extracted into its own module (`productReducer.ts`) so it can be tested in isolation without pulling in any React or JSX dependencies. The context provider wraps the entire component tree at the root, giving every screen access to the product list and the `addProduct` action without prop drilling.

**Service layer** — three focused modules, each with a single responsibility:
- `validator.ts` — pure functions for field and form validation
- `notificationService.ts` — permission requests, notification scheduling, and the alert fallback
- `imagePicker.ts` — permission checks and camera/gallery launch, returning a URI or `null`

This separation made each module independently testable and kept the screens thin.

---

## State Management

The React Context API with `useReducer` was chosen deliberately over external libraries. The data model is simple — a single array of up to 5 products — and the only mutation is `ADD_PRODUCT`. Introducing Redux or Zustand would have added complexity without benefit.

The reducer enforces the product limit as a hard constraint: any `ADD_PRODUCT` action dispatched when `products.length >= 5` returns the existing state unchanged. This makes the limit invariant at the reducer level, not just at the UI level.

The `addProduct` function in the context provider handles the side effects that the pure reducer cannot: generating a unique ID via `Date.now().toString()` and triggering the notification service when the 5th product is added.

---

## Form Validation

Validation is handled by a dedicated `validator.ts` module rather than inline component logic. Each rule is a pure function returning a `{ valid, error }` result, which makes the rules easy to test exhaustively and easy to compose.

The `touched` state pattern is used to control when errors are shown. A field only displays its error message after the user has left it (blur), not while they are still typing. This avoids showing errors on a form the user has not yet interacted with.

The submit button's disabled state is derived directly from `validateForm`, which is the conjunction of all three field validators. There is no separate "has the user tried to submit" flag — the button simply reflects whether the form is currently valid.

---

## Testing Strategy

The project uses two complementary testing approaches.

### Unit Tests

Unit tests cover specific inputs and edge cases: empty strings, zero prices, null images, boundary conditions at the product limit, and the exact moment the notification fires. These tests are fast and precise — they tell you exactly which case broke.

### Property-Based Tests

Property-based tests use [fast-check](https://github.com/dubzzz/fast-check) to generate hundreds of arbitrary inputs and verify that high-level invariants always hold. Nine correctness properties were defined upfront in the design document and encoded as executable tests:

| Property | What it verifies |
|---|---|
| P1 | The product list never exceeds 5, regardless of how many additions are attempted |
| P2 | A valid product added to an under-limit list can be read back with identical field values |
| P3 | Calling `addProduct` on a full list leaves the list completely unchanged |
| P4 | Any whitespace-only string is always rejected by `validateName` |
| P5 | Any value ≤ 0 is always rejected by `validatePrice` |
| P6 | The submit button is always disabled when any field fails validation |
| P7 | The notification fires exactly once, at the moment the 5th product is added |
| P8 | Every product's name, price, and image are always rendered on the home screen |
| P9 | All product IDs in the list are always distinct |

The combination of unit tests and property tests gives confidence at two levels: specific examples work correctly, and the system's invariants hold across the full input space.

### Test Co-location

Tests live next to the source files they cover rather than in a central `__tests__` directory. This makes it immediately obvious which tests belong to which module and keeps related code together as the project grows.

---

## Notification Fallback

The notification service checks permission before scheduling. If permission is denied, it falls back to `Alert.alert` with the same message. This ensures the user always receives feedback when the limit is reached, regardless of their notification settings.

The notification is triggered inside `addProduct` rather than inside the reducer, because scheduling a notification is a side effect and pure reducers must not produce side effects. The trigger condition (`products.length + 1 === PRODUCT_LIMIT`) is evaluated before the dispatch, using the pre-dispatch length, which is the correct moment.

---

## Image Handling

Images are stored as local URIs returned by `expo-image-picker`. No upload, no base64 encoding, no persistence — the URI points to a file on the device for the duration of the session. This keeps the implementation simple and entirely offline.

The image picker presents a choice between camera and gallery via `Alert.alert` acting as an action sheet, which works consistently across both platforms without requiring a native action sheet component.

---

## What Was Left Out

A few things were intentionally excluded to keep the scope focused:

- **Persistence** — products are lost when the app is closed. Adding `AsyncStorage` would be a natural next step.
- **Product deletion or editing** — the spec only required adding products.
- **EAS or CI builds** — the build configuration targets local Gradle tooling only, as specified.
- **Backend or authentication** — the app is fully self-contained.
