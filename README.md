# ShopApp 🛍️

A full-featured React Native shopping application built with Expo, TypeScript, and modern mobile development patterns.

## Screenshots
<!-- Add your screenshots here after taking them -->
| Home                           | Product Detail | Cart |
|--------------------------------|---------------|------|
| ![Home](./screenshots/home.jpeg) | ![Detail](./screenshots/detail.jpeg) | ![Cart](./screenshots/cart.jpeg) |

| Checkout | Order Confirmation | Orders |
|----------|-------------------|--------|
| ![Checkout](./screenshots/checkout.jpeg) | ![Confirmation](./screenshots/confirmation.jpeg) | ![Orders](./screenshots/orders.jpeg) |

---

## Features

- 🛍️ **Product Listing** — Browse 20 products with real images, ratings and prices
- 🔍 **Search & Filter** — Search by name, filter by category in real time
- 📦 **Product Detail** — Full product info with animated Add to Cart button
- 🛒 **Cart Management** — Add, remove, adjust quantities with cart persisted to device storage
- 🔐 **Authentication** — Register and login with local AsyncStorage-based auth
- 💳 **Checkout** — Form validation with React Hook Form + Zod, mock payment processing
- ✅ **Order Confirmation** — Full order summary with estimated delivery
- 📋 **Order History** — Active and completed orders with detail view
- 👤 **Profile** — User initials avatar, account details, sign out

---

## Tech Stack

| Purpose | Library |
|---------|---------|
| Framework | Expo SDK 54 + Expo Router (file-based routing) |
| Language | TypeScript |
| Styling | React Native StyleSheet |
| Server State | TanStack React Query v5 |
| Client State | React Context API + useReducer |
| Persistence | AsyncStorage |
| Forms | React Hook Form + Zod |
| API | fakestoreapi.com |

---

## Project Structure
ShopApp/
├── app/                        # Expo Router pages
│   ├── _layout.tsx             # Root layout — providers
│   ├── login.tsx               # Login screen
│   ├── register.tsx            # Register screen
│   ├── checkout.tsx            # Checkout screen
│   ├── order-confirmation.tsx  # Order confirmation
│   ├── (tabs)/                 # Tab group
│   │   ├── _layout.tsx         # Tab bar config
│   │   ├── index.tsx           # Home — product listing
│   │   ├── cart.tsx            # Cart screen
│   │   ├── orders.tsx          # Orders screen
│   │   └── profile.tsx         # Profile screen
│   ├── product/
│   │   └── [id].tsx            # Product detail (dynamic route)
│   └── order/
│       └── [id].tsx            # Order detail (dynamic route)
├── components/                 # Reusable UI components
│   ├── ProductCard.tsx
│   ├── CartBadge.tsx
│   ├── LoadingSpinner.tsx
│   └── ErrorView.tsx
├── context/                    # Global state
│   ├── CartContext.tsx
│   └── AuthContext.tsx
├── hooks/                      # React Query hooks
│   └── useProducts.ts
├── services/                   # API layer
│   └── api.ts
├── types/                      # TypeScript interfaces
│   └── index.ts
└── utils/                      # Helpers
└── storage.ts

---

## Setup & Installation

### Prerequisites
- Node.js 18+
- Expo Go app on your phone ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779))
- Or Android Studio / Xcode for emulator

### Steps

**1. Clone the repository**
```bash
git clone https://github.com/TinkerrBelle/ShopApp.git
cd ShopApp
```

**2. Install dependencies**
```bash
npm install --legacy-peer-deps
``` 

**3. Start the development server**
```bash
npx expo start --clear
```

**4. Run on device**
- Scan the QR code with Expo Go (Android)
- Scan the QR code with Camera app (iOS)
- Press `a` for Android emulator
- Press `i` for iOS simulator (macOS only)

### Notes
- No `.env` file needed — the app uses [fakestoreapi.com](https://fakestoreapi.com) which requires no API key
- All user data (auth, cart, orders) is stored locally on device via AsyncStorage
- Use `--legacy-peer-deps` for all `npm install` commands due to Expo 54 + React 19 peer dependency constraints

---

## Test Credentials

You can register a new account directly in the app, or use these pre-registered test credentials:

> Register your own account — the app uses local storage so any email/password combination you register with will work on your device.

---

## API

This app uses [Fake Store API](https://fakestoreapi.com) — a free, open REST API that provides realistic product data with no authentication required.

| Endpoint | Usage |
|----------|-------|
| `GET /products` | Fetch all products |
| `GET /products/:id` | Fetch single product |
| `GET /products/categories` | Fetch category list |