import { initializeApp } from "firebase/app";
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  initializeAuth,
  type Auth,
} from "firebase/auth";
import { isWebView } from "./webview";

const firebaseConfig = {
  apiKey: "AIzaSyBk_ICTpByyUnFASzlBQvb3V4wMT-_g-iA",
  authDomain: "smartcampus-7f2a9.firebaseapp.com",
  projectId: "smartcampus-7f2a9",
  storageBucket: "smartcampus-7f2a9.firebasestorage.app",
  messagingSenderId: "942375166780",
  appId: "1:942375166780:web:9dd44a45d0ef13c03c7439",
  measurementId: "G-748B14XN2T",
};

const app = initializeApp(firebaseConfig);

/** IndexedDB persistence often hangs in Android WebView; use localStorage instead. */
function createAuth(): Auth {
  if (!isWebView()) {
    return getAuth(app);
  }
  try {
    return initializeAuth(app, {
      persistence: browserLocalPersistence,
    });
  } catch {
    return getAuth(app);
  }
}

export const auth = createAuth();
export const googleProvider = new GoogleAuthProvider();
