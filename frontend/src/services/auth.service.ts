import { GoogleSignin } from '@react-native-google-signin/google-signin';
import auth, { GoogleAuthProvider } from '@react-native-firebase/auth';
import client, { setAuthToken } from './api.service';
import { CONFIG } from '../config';

GoogleSignin.configure({
    webClientId: CONFIG.FIREBASE_WEB_CLIENT_ID,
});

const signInWithGoogle = async () => {
    try {
        // Safety delay to ensure native activity is settled
        await new Promise<void>(resolve => setTimeout(resolve, 500));
        await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
        const result = await GoogleSignin.signIn();
        const idToken = result.data?.idToken || (result as any).idToken;

        if (!idToken) throw new Error('No ID Token found');

        const googleCredential = GoogleAuthProvider.credential(idToken);
        const userCredential = await auth().signInWithCredential(googleCredential);
        const firebaseIdToken = await userCredential.user.getIdToken();

        const response = await client.post('/auth/verify', {}, {
            headers: {
                Authorization: `Bearer ${firebaseIdToken}`,
            },
        });

        const backendUser = response.data.user;
        setAuthToken(firebaseIdToken);

        return { success: true, user: backendUser, token: firebaseIdToken };
    } catch (error: any) {
        console.error('Google Sign-In Error:', error);
        return { success: false, error: error.message };
    }
};

const signOut = async () => {
    try {
        await GoogleSignin.signOut();
        await auth().signOut();
        setAuthToken(null);
    } catch (error) {
        console.error('Sign-Out Error:', error);
    }
};

const refreshToken = async () => {
    try {
        const user = auth().currentUser;
        if (!user) return null;

        const newToken = await user.getIdToken(true);
        setAuthToken(newToken);
        return newToken;
    } catch (error) {
        console.error('Token Refresh Error:', error);
        return null;
    }
};

export const authService = {
    signInWithGoogle,
    signOut,
    refreshToken,
};
