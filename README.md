# Product Upload App

A React Native mobile application for managing a local product catalog. Users can add up to 5 products, each with a name, price, and photo taken from the camera or selected from the gallery. When the catalog is full, the app notifies the user and prevents further additions.

All data is stored in-memory for the session — no backend, no cloud sync, no account required.

---

## Features

- Add products with a name, price, and image
- Pick images from the device gallery or capture with the camera
- Real-time form validation with inline error messages
- Enforced catalog limit of 5 products
- Local push notification when the limit is reached, with an in-app alert fallback
- Fully offline — no network connection required

---

## Getting Started

**Prerequisites**

- Node.js 18 or later
- Expo CLI (`npm install -g expo-cli` or use `npx`)
- A physical device or emulator running Android or iOS

**Install dependencies**

```bash
npm install
```

**Start the development server**

```bash
npx expo start
```

Scan the QR code with the Expo Go app on your device, or press `a` to open an Android emulator or `i` for an iOS simulator.

---

## Running Tests

```bash
npm test
```

The test suite covers all business logic and UI behaviour through unit tests and property-based tests using [fast-check](https://github.com/dubzzz/fast-check). Tests are co-located with their source files.

---

## How It Works

Open the app and you will land on the home screen showing your current product catalog. Tap **Add Product** to open the creation form.

On the form, enter a product name and price, then tap the image area to choose a photo from your gallery or take one with the camera. All three fields must be filled before the **Add Product** button becomes active. Inline error messages appear beneath each field after you leave it, so you always know what needs fixing.

Once you submit, the product appears on the home screen. After adding your fifth product, the **Add Product** button is disabled and you receive a notification confirming the catalog is full.

---

## Tech Stack

- React Native with Expo (managed workflow)
- TypeScript
- React Navigation (stack navigator)
- React Context API with `useReducer` for state management
- `expo-image-picker` for camera and gallery access
- `expo-notifications` for local push notifications
- Jest and fast-check for testing
