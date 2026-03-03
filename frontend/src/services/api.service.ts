import axios from 'axios';
import { CONFIG } from '../config';
import { useAuthStore } from '../state/auth.store';
import auth from '@react-native-firebase/auth';

const client = axios.create({
    baseURL: CONFIG.API_BASE_URL,
    timeout: 5000,
});

// Request Interceptor to inject token
client.interceptors.request.use(
    (config) => {
        const token = useAuthStore.getState().token;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response Interceptor to handle 401 & Token Refresh
client.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If error is 401 and not already retried
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const user = auth().currentUser;
                if (user) {
                    console.log('[API] Token expired, refreshing...');
                    const newToken = await user.getIdToken(true);

                    // Update Store
                    useAuthStore.getState().updateToken(newToken);

                    // Retry original request with new token
                    originalRequest.headers.Authorization = `Bearer ${newToken}`;
                    return client(originalRequest);
                }
            } catch (refreshError) {
                console.error('[API] Refresh token failed:', refreshError);
                // Optional: Logout if refresh fails completely
                // useAuthStore.getState().clearAuth();
            }
        }

        return Promise.reject(error);
    }
);

export const setAuthToken = (token: string | null) => {
    // Manual fallback if needed, but interceptor handles it now
    if (token) {
        client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
        delete client.defaults.headers.common['Authorization'];
    }
};

export default client;
