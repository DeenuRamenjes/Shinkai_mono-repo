import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useThemeStore } from '../../state/theme.store';
import { darkTheme, lightTheme } from '../../ui/theme/theme';
import { useAuthStore } from '../../state/auth.store';
import { authService } from '../../services/auth.service';

const VaultScreen = () => {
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
        <View style={[styles.container, { backgroundColor: '#050505' }]}>
            <View style={[styles.glow, { backgroundColor: accentColor }]} />
            <Text style={[styles.title, { color: colors.text }]}>THE VAULT</Text>
            <View style={[styles.bar, { backgroundColor: accentColor }]} />
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                SECURE SECTOR 01
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    glow: {
        position: 'absolute',
        top: '20%',
        width: 300,
        height: 300,
        opacity: 0.1,
        borderRadius: 150,
    },
    title: {
        fontSize: 32,
        fontWeight: '900',
        letterSpacing: 4,
    },
    subtitle: {
        fontSize: 10,
        fontFamily: 'monospace',
        textTransform: 'uppercase',
        letterSpacing: 2,
        opacity: 0.5,
        marginTop: 10,
    },
    bar: {
        width: 40,
        height: 1,
        marginVertical: 10,
    }
});

export default VaultScreen;
