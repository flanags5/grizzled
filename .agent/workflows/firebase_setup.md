---
description: How to get Firebase credentials for the project
---

# Getting Firebase Credentials

1.  **Go to Firebase Console**: Visit [console.firebase.google.com](https://console.firebase.google.com/).
2.  **Create/Select Project**: Click "Add project" or select your existing project.
3.  **Register App**:
    *   Click the Web icon (`</>`) to add a web app.
    *   Give it a nickname (e.g., "Blog").
    *   Click "Register app".
4.  **Get Config**:
    *   You will see a code block with `const firebaseConfig = { ... }`.
    *   Copy the values from this object to your `.env.local` file.
    *   Map them as follows:
        *   `apiKey` -> `NEXT_PUBLIC_FIREBASE_API_KEY`
        *   `authDomain` -> `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
        *   `projectId` -> `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
        *   `storageBucket` -> `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
        *   `messagingSenderId` -> `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
        *   `appId` -> `NEXT_PUBLIC_FIREBASE_APP_ID`

5.  **Get Admin Credentials (for Server-Side)**:
    *   Go to **Project Settings** (gear icon) > **Service accounts**.
    *   Click **Generate new private key**.
    *   A JSON file will download. Open it.
    *   Copy `client_email` -> `FIREBASE_CLIENT_EMAIL`
    *   Copy `private_key` -> `FIREBASE_PRIVATE_KEY` (Copy the entire string including `-----BEGIN PRIVATE KEY...`)

6.  **Enable Services**:
    *   **Authentication**: Go to Build > Authentication > Get Started. Enable **Email/Password**.
    *   **Firestore**: Go to Build > Firestore Database > Create Database. Start in **Test Mode** (for development).
    *   **Storage**: Go to Build > Storage > Get Started. Start in **Test Mode**.
