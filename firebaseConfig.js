/**
 * Real Firebase configuration template.
 * If you want to connect this application to a real Firebase project:
 * 1. Create a Firebase project at https://console.firebase.google.com
 * 2. Enable Authentication (Email/Password, Phone OTP)
 * 3. Enable Cloud Firestore
 * 4. Enable Cloud Messaging (FCM)
 * 5. Fill in your environment variables or replace the config below:
 */

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDummyKey_ReplaceWithYourActualKey",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "foodshare-prod.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "foodshare-prod",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "foodshare-prod.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1234567890:web:abcdef123456"
};

/**
 * Example Firestore Rules:
 * rules_version = '2';
 * service cloud.firestore {
 *   match /databases/{database}/documents {
 *     match /providers/{providerId} {
 *       allow read: if true;
 *       allow write: if request.auth != null && request.auth.uid == providerId;
 *     }
 *     match /ngos/{ngoId} {
 *       allow read: if true;
 *       allow write: if request.auth != null && request.auth.uid == ngoId;
 *     }
 *     match /foodPosts/{postId} {
 *       allow read: if true;
 *       allow create: if request.auth != null;
 *       allow update: if request.auth != null;
 *     }
 *   }
 * }
 */
