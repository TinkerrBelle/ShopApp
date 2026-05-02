# Architecture & Design Decisions

## Overview

ShopApp is a React Native mobile application built with Expo. This document explains the key architectural decisions made during development.

---

## 1. Expo Router (File-Based Routing)

**Decision:** Use Expo Router instead of React Navigation directly.

**Why:**
- File-based routing mirrors Next.js conventions — intuitive and scalable
- Dynamic routes (`product/[id].tsx`, `order/[id].tsx`) are clean and self-documenting
- Tab groups (`(tabs)/`) are handled declaratively with zero boilerplate
- Deep linking and web support come out of the box

**Trade-off:** Slightly more opinionated than raw React Navigation, but the convention over configuration approach speeds up development significantly.

---

## 2. State Management — Two-Layer Approach

**Decision:** React Query for server state, Context + useReducer for client state.

**Why not Redux?**
- Redux adds significant boilerplate for a project of this scope
- React Query already handles the hardest part — caching, loading states, error states, refetching, and stale data for API calls
- Context + useReducer is sufficient and idiomatic for local UI state like the cart

**Server State (React Query):**
- Products and categories are fetched and cached automatically
- `staleTime: 5 minutes` means products don't refetch on every screen visit
- Error and loading states are built in — no manual `isLoading` flags needed for API data
- Pull-to-refresh via `refetch()` is trivial to implement

**Client State (Context + useReducer):**
- Cart state lives in `CartContext` with a typed reducer
- Actions are explicit and predictable (`ADD_ITEM`, `REMOVE_ITEM`, `UPDATE_QUANTITY`, `CLEAR_CART`)
- Cart is persisted to AsyncStorage and rehydrated on app launch

---

## 3. Local Authentication

**Decision:** Implement auth entirely with AsyncStorage, no backend.

**Why:**
- The assessment requires no backend integration
- Demonstrates understanding of auth flow patterns (guards, redirects, session persistence) without needing a server
- Registered users are stored as a list in AsyncStorage — simulating a simple user database
- Passwords are stored as plain text (acceptable for a demo — in production would use hashing)

**Auth Flow:**
1. User registers → saved to AsyncStorage users list + current user saved
2. User logs in → email/password matched against stored users
3. Session persists across app restarts via AsyncStorage
4. Checkout screen has an auth guard — redirects to login if no session exists
5. Logout clears the current user from AsyncStorage

---

## 4. Form Validation — React Hook Form + Zod

**Decision:** Use React Hook Form with Zod schema validation.

**Why:**
- React Hook Form is performant — re-renders only the changed field, not the whole form
- Zod provides type-safe schema validation that integrates directly with TypeScript
- `@hookform/resolvers/zod` bridges both libraries cleanly
- Validation rules are declared once in the schema and reused everywhere
- The expiry field demonstrates custom transformation logic (auto-inserting `/`)

---

## 5. Data Persistence — AsyncStorage

**Decision:** Use AsyncStorage for cart, orders, and auth.

**Structure:**