import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useThemeStore } from '../../state/theme.store';
import { Terminal } from 'lucide-react-native';

const TerminalScreen = () => {
    const { colors, accentColor } = useThemeStore();

    return (
        <View style={[styles.container, { backgroundColor: '#050505' }]}>
            <View style={[styles.glow, { backgroundColor: accentColor }]} />
            <Terminal size={48} color={accentColor} strokeWidth={1} style={{ marginBottom: 20 }} />
            <Text style={[styles.title, { color: colors.text }]}>TERMINAL</Text>
            <View style={[styles.bar, { backgroundColor: accentColor }]} />
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                COMMAND CENTER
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

export default TerminalScreen;
