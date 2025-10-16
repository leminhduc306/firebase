# Firebase Authentication + Push Notifications

## Features
- Firebase Authentication (Email/Password)
- User profile management (email, phone, password, address)
- Push notifications with FCM

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Firebase Config
Update `firebaseConfig.js` with your Firebase project credentials (already configured for `fir-duclm`)

### 3. Firebase Console Setup
1. Enable **Authentication** → Email/Password
2. Create **Firestore Database**
3. Enable **Cloud Messaging**

### 4. Run
```bash
npm start
```

## Test Notifications

### Local Test (in app)
1. Login → Profile screen
2. Tap "🔔 Test Notification"

### FCM Test (from Firebase Console)
1. Login to app
2. Get FCM token from Firestore (`users` collection)
3. Firebase Console → Cloud Messaging → Send test message
4. Paste token → Send

## Build for Production (FCM)
```bash
eas build --platform android
```

## Project Structure
```
├── screens/          # Login, Register, Profile screens
├── utils/           # Notifications, save token
├── firebaseConfig.js # Firebase initialization
├── App.js           # Main navigation
└── app.json         # FCM configuration
```

## Firebase Project
- Project ID: `fir-duclm`
- Package: `com.project.firebase`
