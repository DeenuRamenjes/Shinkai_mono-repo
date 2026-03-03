import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withSequence,
    withDelay,
    Easing,
    runOnJS
} from 'react-native-reanimated';
import { useThemeStore } from '../../state/theme.store';

const { width } = Dimensions.get('window');

interface SplashScreenProps {
    onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
    const { colors, accentColor } = useThemeStore();

    const opacity = useSharedValue(0);
    const scale = useSharedValue(0.8);
    const letterSpacing = useSharedValue(20);
    const barWidth = useSharedValue(0);

    useEffect(() => {
        opacity.value = withTiming(1, { duration: 1000 });
        scale.value = withTiming(1, { duration: 1500, easing: Easing.out(Easing.exp) });
        letterSpacing.value = withTiming(2, { duration: 2000, easing: Easing.out(Easing.exp) });

        barWidth.value = withDelay(1000, withTiming(100, { duration: 1000 }));

        const timeout = setTimeout(() => {
            opacity.value = withTiming(0, { duration: 800 }, (finished) => {
                if (finished) runOnJS(onFinish)();
            });
        }, 3000);

        return () => clearTimeout(timeout);
    }, []);

    const logoStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ scale: scale.value }],
    }));

    const textStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        letterSpacing: letterSpacing.value,
    }));

    const barStyle = useAnimatedStyle(() => ({
        width: barWidth.value,
        backgroundColor: accentColor,
    }));

    return (
        <View style={[styles.container, { backgroundColor: '#020202' }]}>
            <Animated.View style={[styles.content, logoStyle]}>
                <View style={styles.logoBox}>
                    <View style={[styles.innerLogo, { backgroundColor: colors.text }]} />
                </View>

                <Animated.Text style={[styles.title, { color: colors.text }, textStyle]}>
                    SHINKAI
                </Animated.Text>

                <Animated.View style={[styles.bar, barStyle]} />

                <Animated.Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                    Initializing Secure Channels
                </Animated.Text>
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    content: {
        alignItems: 'center',
    },
    logoBox: {
        width: 64,
        height: 64,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    innerLogo: {
        width: 32,
        height: 32,
        borderRadius: 4,
    },
    title: {
        fontSize: 32,
        fontWeight: '900',
        textAlign: 'center',
    },
    bar: {
        height: 1,
        marginTop: 15,
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 10,
        fontFamily: 'monospace',
        textTransform: 'uppercase',
        letterSpacing: 2,
        opacity: 0.5,
    },
});
