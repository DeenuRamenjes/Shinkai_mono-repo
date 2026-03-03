// Set to true for production APK build, false for development
const IS_PRODUCTION = false;

// API Base URL based on environment
const API_BASE_URL = IS_PRODUCTION
    ? 'https://shinkai-backend-server.onrender.com/api'  // Replace with your deployed backend URL
    : 'http://192.168.0.12:8000/api';       // Local LAN URL (for physical device)

export const CONFIG = {
    IS_PRODUCTION,
    API_BASE_URL,

    // Google Sign-In Configuration
    // Get this from Firebase Console -> Authentication -> Settings -> Google -> Web SDK configuration
    FIREBASE_WEB_CLIENT_ID: '119041353219-qlrrn9rra3f9df3usk2paphskftnqbff.apps.googleusercontent.com',
};
