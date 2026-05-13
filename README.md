# 🎒 Starbags — Premium Artisan E-Commerce Platform

A production-ready, luxury-focused e-commerce application built with **React 18**, **Tailwind CSS**, and **Firebase**, featuring a universal **Dark Mode** and "Artisan Luxury" aesthetic.

---

## ✨ Features

### 🏪 Customer Storefront
- **Home page** — Hero section, category grid, featured products, promo banners
- **Shop page** — Filter by category, price range, search, sort (price, newest, rating)
- **Product detail** — Image gallery, reviews & ratings, related products, stock indicator
- **Shopping cart** — Persistent cart (Firebase for logged-in, localStorage for guests)
- **Wishlist** — Save products for later, synced to Firebase
- **Checkout** — 3-step checkout (Shipping → Payment → Review)
- **Order confirmation** — Order summary with unique ID
- **Orders history** — View all past orders with status tracking
- **User profile** — Update name, change password

### 🔧 Admin Panel (`/admin`)
- **Dashboard** — Revenue, orders, products, customers at a glance + recent activity
- **Products** — Add/Edit/Delete products with **Firebase Storage image upload**
- **Inventory** — Monitor stock levels, inline stock updates, low-stock alerts
- **Orders** — View all orders, update order status (pending → processing → shipped → delivered)
- **Customers** — View all registered users, grant/revoke admin role
- **Analytics** — Monthly revenue chart, order status breakdown, category revenue, inventory alerts

### 🔐 Authentication
- Email/password signup and login via Firebase Auth
- Role-based access control (customer vs admin)
- Protected routes for checkout, orders, profile
- Admin-only routes with redirect

---

## 🚀 Setup

### 1. Clone & Install

```bash
git clone <your-repo>
cd shopnova-ecommerce
npm install
```

### 2. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Authentication** → Email/Password
4. Enable **Firestore Database** (Start in test mode initially)
5. Enable **Storage** (Start in test mode initially)
6. Go to Project Settings → Your apps → Add web app → Copy config

### 3. Configure Firebase

Open `src/firebase.js` and replace with your config:

```js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
};
```

### 4. Firestore Security Rules

In Firebase Console → Firestore → Rules:

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Users
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if request.auth != null && request.auth.uid == userId;
      allow read, write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    // Products - public read, admin write
    match /products/{productId} {
      allow read: if true;
      allow write: if request.auth != null &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';

      // Reviews - authenticated users can write
      match /reviews/{reviewId} {
        allow read: if true;
        allow create: if request.auth != null;
      }
    }

    // Orders - users see own, admin sees all
    match /orders/{orderId} {
      allow create: if request.auth != null;
      allow read, update: if request.auth != null && (
        resource.data.userId == request.auth.uid ||
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin'
      );
    }

    // Carts & Wishlists - own data only
    match /carts/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /wishlists/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 5. Firebase Storage Rules

```js
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /products/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null &&
        firestore.get(/databases/(default)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

### 6. Run the App

```bash
npm run dev
```

Opens at `http://localhost:3000`

### 7. Create Your First Admin

1. Register an account at `/register`
2. In Firebase Console → Firestore → `users` collection
3. Find your user document → Edit → change `role` field from `"customer"` to `"admin"`
4. Visit `/admin` to access the admin panel

---

## 📁 Project Structure

```
src/
├── admin/
│   ├── AdminDashboard.jsx    # Layout + Dashboard stats
│   ├── AdminProducts.jsx     # Products CRUD + Firebase Storage upload
│   ├── AdminInventory.jsx    # Stock management
│   ├── AdminOrders.jsx       # Order management
│   ├── AdminCustomers.jsx    # Customer management + role control
│   └── AdminAnalytics.jsx    # Charts and analytics
├── components/
│   ├── Navbar.jsx            # Responsive navigation + search
│   ├── Footer.jsx            # Footer links
│   └── ProductCard.jsx       # Reusable product card
├── context/
│   ├── AuthContext.jsx       # Firebase Auth + user role
│   ├── CartContext.jsx       # Cart (Firebase + localStorage)
│   └── WishlistContext.jsx   # Wishlist (Firebase)
├── pages/
│   ├── HomePage.jsx          # Landing page
│   ├── ShopPage.jsx          # Product listing with filters
│   ├── ProductDetailPage.jsx # Single product + reviews
│   ├── CartPage.jsx          # Shopping cart
│   ├── CheckoutPage.jsx      # 3-step checkout
│   ├── ProfilePage.jsx       # User profile
│   ├── AuthPages.jsx         # Login + Register
│   └── MiscPages.jsx         # Orders, Wishlist, Order Confirmation
├── firebase.js               # Firebase initialization
├── App.jsx                   # Routes
├── main.jsx                  # Entry point
└── index.css                 # Tailwind + global styles
```

---

## 🔧 Build for Production

```bash
npm run build
```

Deploy the `dist/` folder to **Firebase Hosting**, **Vercel**, or **Netlify**.

### Firebase Hosting (recommended)

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

---

## 💡 Demo Coupon

The promo banner shows code `WELCOME20`. To implement discounts, add coupon validation in `CheckoutPage.jsx`.

---

## 🛡️ Tech Stack

| Technology | Purpose |
|------------|---------|
| React 18 | Core Framework |
| Vite | High-performance Build Tool |
| Tailwind CSS | Premium Design System |
| Firebase | Auth, DB, and Asset Storage |
| Razorpay | Payment Gateway (Integration ready) |
| React Hot Toast | Interaction Feedback |
