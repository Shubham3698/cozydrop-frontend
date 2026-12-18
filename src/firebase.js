import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAoXoPkQ3kk96qDG5XVNNuYTyJYthL4X2Y",
  authDomain: "firtru-f2173.firebaseapp.com",
  projectId: "firtru-f2173",
  storageBucket: "firtru-f2173.firebasestorage.app",
  messagingSenderId: "688547244609",
  appId: "1:688547244609:web:4152eea7dee004d6a334c0",
  measurementId: "G-XJ7WDMY7GH",
};

const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();