# Plums & Pearls Mobile App

Full-fledged cross-platform mobile application for **Plums and Pearls FZE LLC** (Industrial Automation Solutions).

Built with **React Native + Expo** with complete feature control, maintaining the visual vibe, brand aesthetic, and typography of the website.

---

## 📱 Features

1. **Brand Identity & Vibe:**
   - Deep Industrial Navy (`#1a2a44`, `#0f182b`) & High-Energy Coral (`#ff6f61`).
   - Glassmorphism, smooth cards, and dark modern interface.
   - Dynamic partner brand carousel with high-resolution brand logos.

2. **Catalog & Search:**
   - Instant live search with debouncing.
   - Dynamic category pills (`Automation`, `Control`, `Motion`, `Power`, `Security`, etc.).
   - Pull-to-refresh & infinite scroll list.
   - Detailed product view with high-res zoom, specs, and direct WhatsApp / Call quote integration.

3. **Admin Control Suite (Add, Edit, Delete):**
   - **Secure Token-Based Login**: Directly authenticates against MySQL `admin_users` table with 30-day encrypted Bearer tokens.
   - **Add New Product**: Device camera photo capture or photo gallery picker, custom category creation, description, and real-time upload to `/prd/`.
   - **Edit Product**: Update titles, categories, specifications, or replace photos.
   - **Delete Product**: Instant deletion with double-confirmation modal.
   - **Partner Brands Manager**: Add new brand partners with logos or remove existing brands.
   - **Security**: Change admin password from inside the mobile app.
   - **Server Endpoint Switcher**: Toggle between Hostinger production (`https://plumsnpearls.com`) and local development URLs.

---

## 🚀 Running the App

### 1. Start the Dev Server
From the `mobile/` directory:
```bash
cmd /c npm start
```
or
```bash
npx expo start
```

### 2. View on Your Phone (Android / iPhone)
1. Install **Expo Go** from Google Play Store or Apple App Store.
2. Scan the QR code displayed in the terminal using your phone camera (iOS) or the Expo Go app (Android).
3. The app will launch immediately with live reload!

### 3. View in Web Browser
```bash
npx expo start --web
```

---

## 📦 Building Standalone Android APK

To generate an installable APK for Android:
```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```
This generates a downloadable `.apk` file that can be installed on any Android phone without an app store.
