import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
} from 'react-native';

const COLORS = {
    bg: '#030303',
    text: '#ffffff',
    textSecondary: '#a0a0a0',
    primary: '#a855f7',
    success: '#10b981',
    error: '#ef4444',
    input: '#1a1a1a',
};

export type DialogType = 'success' | 'error' | 'info' | 'warning';

interface DialogProps {
    visible: boolean;
    title: string;
    message: string;
    type?: DialogType;
    onClose: () => void;
    onConfirm?: () => void;
    confirmText?: string;
    showConfirmButton?: boolean;
}

export function Dialog({
    visible,
    title,
    message,
    type = 'info',
    onClose,
    onConfirm,
    confirmText = 'OK',
    showConfirmButton = true,
}: DialogProps) {
    const getTypeColor = () => {
        switch (type) {
            case 'success':
                return COLORS.success;
            case 'error':
                return COLORS.error;
            case 'warning':
                return '#f97316';
            default:
                return COLORS.primary;
        }
    };

    const getTypeIcon = () => {
        switch (type) {
            case 'success':
                return '✓';
            case 'error':
                return '✕';
            case 'warning':
                return '⚠';
            default:
                return 'ℹ';
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.container}>
                    {/* Icon */}
                    <View
                        style={[
                            styles.iconContainer,
                            { backgroundColor: `${getTypeColor()}22` },
                        ]}
                    >
                        <Text
                            style={[
                                styles.icon,
                                { color: getTypeColor() },
                            ]}
                        >
                            {getTypeIcon()}
                        </Text>
                    </View>

                    {/* Title */}
                    <Text style={styles.title}>{title}</Text>

                    {/* Message */}
                    <Text style={styles.message}>{message}</Text>

                    {/* Buttons */}
                    <View style={styles.buttonContainer}>
                        {showConfirmButton && (
                            <>
                                {onConfirm && (
                                    <TouchableOpacity
                                        style={[
                                            styles.button,
                                            styles.primaryButton,
                                            { borderColor: getTypeColor() },
                                        ]}
                                        onPress={() => {
                                            onConfirm();
                                            onClose();
                                        }}
                                    >
                                        <Text
                                            style={[
                                                styles.buttonText,
                                                { color: getTypeColor() },
                                            ]}
                                        >
                                            {confirmText}
                                        </Text>
                                    </TouchableOpacity>
                                )}
                                <TouchableOpacity
                                    style={[styles.button, styles.secondaryButton]}
                                    onPress={onClose}
                                >
                                    <Text style={styles.buttonTextSecondary}>Close</Text>
                                </TouchableOpacity>
                            </>
                        )}
                        {!showConfirmButton && (
                            <TouchableOpacity
                                style={[
                                    styles.button,
                                    styles.primaryButton,
                                    { borderColor: getTypeColor() },
                                ]}
                                onPress={onClose}
                            >
                                <Text
                                    style={[
                                        styles.buttonText,
                                        { color: getTypeColor() },
                                    ]}
                                >
                                    {confirmText}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        backgroundColor: COLORS.bg,
        borderWidth: 1,
        borderColor: `${COLORS.primary}33`,
        borderRadius: 16,
        paddingHorizontal: 24,
        paddingVertical: 28,
        width: '85%',
        maxWidth: 400,
        alignItems: 'center',
    },
    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    icon: {
        fontSize: 28,
        fontWeight: 'bold',
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: COLORS.text,
        fontFamily: 'Courier New',
        marginBottom: 12,
        textAlign: 'center',
    },
    message: {
        fontSize: 14,
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
        lineHeight: 20,
        marginBottom: 24,
        textAlign: 'center',
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 10,
        width: '100%',
    },
    button: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    primaryButton: {
        backgroundColor: 'transparent',
    },
    secondaryButton: {
        backgroundColor: `${COLORS.primary}11`,
        borderColor: `${COLORS.primary}33`,
    },
    buttonText: {
        fontSize: 13,
        fontWeight: '700',
        fontFamily: 'Courier New',
    },
    buttonTextSecondary: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
    },
});
