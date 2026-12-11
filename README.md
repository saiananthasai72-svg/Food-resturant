# FoodieHub — Artisanal Restaurant Ordering & Management Platform

FoodieHub is a full-stack restaurant web application built with **React**, **TypeScript**, **Tailwind CSS**, and an **Express.js** backend featuring JWT authentication, bcrypt password hashing, verified-purchase food reviews, Cash on Delivery ordering, and a protected Manager Dashboard.

## Key Features

- **Editorial Restaurant Storefront**: Deep forest green, cream, gold, and crisp white visual system with curated dish photography.
- **Full Culinary Menu**: 7 categories (`Starters`, `Pizza`, `Burgers`, `Biryani`, `Indian Food`, `Desserts`, `Drinks`), live search, category filtering, sorting, and dish review modals.
- **Customer Authentication**: Registration (Full Name, Email, Phone, Password, Confirm Password), login, profile management, and order history.
- **Shopping Cart & Cash on Delivery Checkout**: Automatic subtotal/delivery calculation (complimentary over $45), persistent cart sync, order confirmation receipts, and live 5-step order status tracking.
- **Verified-Purchase Food Ratings & Reviews**: Only customers who purchased a dish can review it (with duplicate prevention per order item) and automatic average rating recalculation.
- **Protected Manager Dashboard**:
  - Real-time KPIs (`Total Orders`, `Total Customers`, `Total Food Items`, `Total Revenue`, `Average Food Rating`)
  - Interactive charts (`Daily Orders`, `Monthly Revenue`, `Popular Food`, `Customer Ratings`)
  - Full CRUD for menu items, prices, image uploads, and categories
  - Live order status updates, review moderation, customer directory, and contact inquiry inbox

## Project Structure

- `backend/` — Express REST API controllers, routes, JWT/role middleware, validation, seed data, and persistent JSON datastore (`backend/data/store.json`).
- `src/` — React + TypeScript + Tailwind CSS frontend (`components/`, `context/`, `pages/`, `services/`, `types/`).
- `server.ts` — Unified Express + Vite full-stack entrypoint on port `3000`.

## Running Locally

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
npm start
```

## Creating the First Manager Account

FoodieHub does not ship with a hardcoded manager password. On first run:

1. Click **Manager** in the navigation bar (or visit `#/manager-login`).
2. Complete the **First-Run Owner Setup** form with your Full Name, Email, Phone, and Password (minimum 8 characters).
3. Once claimed, the one-time setup form locks automatically and all subsequent visits require Manager sign-in.
4. Optionally, set `MANAGER_ACCESS_PASSCODE` in your environment secrets to require or override manager access with a server-side passcode.
