
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

/**
 * FIREBASE SETUP:
 * 1. Go to https://console.firebase.google.com/
 * 2. Create a project.
 * 3. Add a Web App and copy your config object here.
 * 4. Enable "Cloud Firestore" in the sidebar.
 */
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service
export const firestore = getFirestore(app);
