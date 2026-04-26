import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  signInWithCustomToken
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDzOiC0JZncF-J378MFSXZkdUPVweAiLw4",
  authDomain: "librafolio.firebaseapp.com",
  projectId: "librafolio",
  storageBucket: "librafolio.firebasestorage.app",
  messagingSenderId: "327903829689",
  appId: "1:327903829689:web:b659ae0e1eb12765610568",
  measurementId: "G-F09N3EBK5F"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Providers
export const googleProvider = new GoogleAuthProvider();

export {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  signInWithCustomToken
};
