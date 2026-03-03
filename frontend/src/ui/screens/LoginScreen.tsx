import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeStore } from '../../state/theme.store';
import { authService } from '../../services/auth.service';
import { useAuthStore } from '../../state/auth.store';
import { LogIn, ShieldCheck } from 'lucide-react-native';

const LoginScreen = () => {
    const [loading, setLoading] = useState(false);
    const { colors, accentColor } = useThemeStore();
    const setAuth = useAuthStore((state) => state.setAuth);

    const handleGoogleLogin = async () => {
        setLoading(true);
        try {
            const result = await authService.signInWithGoogle();
            if (result.success && result.user) {
                setAuth(result.user, result.token!);
            } else {
                console.error('Login failed:', (result as any).error);
            }
        } catch (error) {
            console.error('Google Sign-In Error:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: '#030303' }]} edges={['top', 'bottom']}>
            <StatusBar barStyle="light-content" />

            <View style={styles.glow} />

            <View style={styles.content}>
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <View style={[styles.logo, { backgroundColor: colors.text }]} />
                    </View>
                    <Text style={[styles.title, { color: colors.text }]}>SHINKAI</Text>
                    <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                        Secure Administrative Gateway
                    </Text>
                </View>

                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={[styles.loginButton, { borderColor: 'rgba(255,255,255,0.1)' }]}
                        onPress={handleGoogleLogin}
                        disabled={loading}
                        activeOpacity={0.7}
                    >
                        {loading ? (
                            <ActivityIndicator color={accentColor} />
                        ) : (
                            <View style={styles.buttonContent}>
                                <LogIn size={20} color={colors.text} strokeWidth={2.5} />
                                <Text style={[styles.buttonText, { color: colors.text }]}>
                                    Continue with Google
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    <View style={styles.securityNote}>
                        <ShieldCheck size={14} color={colors.textSecondary} />
                        <Text style={[styles.securityText, { color: colors.textSecondary }]}>
                            End-to-End Cryptography Enabled
                        </Text>
                    </View>
                </View>

                <Text style={styles.footer}>
                    AUTHORIZED ACCESS ONLY
                </Text>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    glow: {
        position: 'absolute',
        top: '10%',
        left: '10%',
        right: '10%',
        height: 300,
        backgroundColor: '#7C3AED',
        opacity: 0.1,
        borderRadius: 200,
        transform: [{ scale: 1.5 }],
    },
    content: {
        flex: 1,
        padding: 30,
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    header: {
        alignItems: 'center',
        marginTop: 60,
    },
    logoContainer: {
        width: 80,
        height: 80,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    logo: {
        width: 32,
        height: 32,
        borderRadius: 6,
    },
    title: {
        fontSize: 42,
        fontWeight: '900',
        letterSpacing: -1,
    },
    subtitle: {
        fontSize: 14,
        marginTop: 8,
        opacity: 0.8,
    },
    buttonContainer: {
        width: '100%',
        gap: 16,
    },
    loginButton: {
        height: 64,
        width: '100%',
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 16,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    buttonText: {
        fontSize: 16,
        fontWeight: '600',
    },
    securityNote: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        marginTop: 10,
    },
    securityText: {
        fontSize: 11,
        fontFamily: 'monospace',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    footer: {
        fontSize: 10,
        color: 'rgba(255,255,255,0.3)',
        fontFamily: 'monospace',
        letterSpacing: 3,
        marginBottom: 20,
    },
});

export default LoginScreen;
