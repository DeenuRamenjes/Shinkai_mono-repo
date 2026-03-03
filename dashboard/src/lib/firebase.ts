import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyD7tSf1n-JZbCgZVJXdTkrblihpNc0ycgo", // Derived from google-services.json
    authDomain: "shinkai-27fb1.firebaseapp.com",
    projectId: "shinkai-27fb1",
    storageBucket: "shinkai-27fb1.firebasestorage.app",
    messagingSenderId: "119041353219",
    appId: "1:119041353219:web:your-web-id-here" // USER needs to supply this or found in console
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { auth, googleProvider };
