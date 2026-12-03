import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  createUserWithEmailAndPassword,
  getAuth,
  signOut,
  signInWithEmailAndPassword,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// Authentication stores only the email and password credentials. Profile fields
// and identity documents from the UI are not written to Firebase.
const firebaseConfig = {
  apiKey: "REDACTED_FROM_GIT_HISTORY",
  authDomain: "hopeline-fff13.firebaseapp.com",
  projectId: "hopeline-fff13",
  storageBucket: "hopeline-fff13.firebasestorage.app",
  messagingSenderId: "760597353194",
  appId: "1:760597353194:web:31bd6c79ad422b64377d93",
  measurementId: "G-47M539C41N",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export function signUpWithEmail(email, password) {
  return createUserWithEmailAndPassword(auth, email, password);
}

export function logInWithEmail(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export function logOut() {
  return signOut(auth);
}

export function authErrorMessage(error) {
  switch (error?.code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try logging in.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/weak-password":
      return "Choose a stronger password with at least 6 characters.";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "The email or password is incorrect. Check your details and try again.";
    case "auth/too-many-requests":
      return "There have been too many attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Could not connect. Check your internet connection and try again.";
    case "auth/operation-not-allowed":
      return "Email and password sign-in is not enabled for this Firebase project yet.";
    default:
      return "Authentication failed. Please try again.";
  }
}
