import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCi7uRRH24P2dU29AkT1G5g9cGW8vv9GfA",
  authDomain: "legalai-ae187.firebaseapp.com",
  projectId: "legalai-ae187",
  storageBucket: "legalai-ae187.firebasestorage.app",
  messagingSenderId: "328646490187",
  appId: "1:328646490187:web:79c74974ad7e7df2b5f5ce",
  measurementId: "G-DHMR3B3ZTB"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Analytics
export const analytics = getAnalytics(app);

export default app;
