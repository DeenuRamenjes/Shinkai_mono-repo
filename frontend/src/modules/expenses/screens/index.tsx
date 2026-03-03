import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    Switch,
} from 'react-native';
import { useExpenseStore } from '../store';

const COLORS = {
    bg: '#030303',
    bgLight: 'rgba(255, 255, 255, 0.03)',
    border: 'rgba(168, 85, 247, 0.1)',
    text: '#ffffff',
    textMuted: '#9ca3af',
    primary: '#a855f7',
    primaryGlow: 'rgba(168, 85, 247, 0.2)',
};

// AddTransactionScreen - Placeholder for now
export const AddTransactionScreen = () => (
    <SafeAreaView style={styles.container}>
        <View style={styles.content}>
            <Text style={styles.title}>add transaction</Text>
            <Text style={styles.subtitle}>coming soon...</Text>
        </View>
    </SafeAreaView>
);

// CategoriesScreen - Placeholder for now
export const CategoriesScreen = () => (
    <SafeAreaView style={styles.container}>
        <View style={styles.content}>
            <Text style={styles.title}>categories</Text>
            <Text style={styles.subtitle}>coming soon...</Text>
        </View>
    </SafeAreaView>
);

// AccountsScreen - Placeholder for now
export const AccountsScreen = () => (
    <SafeAreaView style={styles.container}>
        <View style={styles.content}>
            <Text style={styles.title}>accounts</Text>
            <Text style={styles.subtitle}>coming soon...</Text>
        </View>
    </SafeAreaView>
);

export function SettingsScreen() {
    const { settings, updateSettings } = useExpenseStore();
    const [theme, setTheme] = useState(settings?.theme || 'dark');
    const [notifications, setNotifications] = useState(settings?.notifications !== false);
    const [currency, setCurrency] = useState(settings?.currency || 'INR');

    const handleCurrencyChange = (newCurrency: string) => {
        setCurrency(newCurrency);
        updateSettings({ currency: newCurrency });
    };

    const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
        setTheme(newTheme);
        updateSettings({ theme: newTheme });
    };

    const handleNotificationsToggle = () => {
        const newValue = !notifications;
        setNotifications(newValue);
        updateSettings({ notifications: newValue });
    };

    const currencies = ['INR', 'USD', 'EUR', 'GBP', 'JPY'];
    const themes = ['dark', 'light', 'system'];

    return (
        <SafeAreaView style={styles.settingsContainer}>
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.settingsHeader}>
                    <Text style={styles.settingsTitle}>{"// config"}</Text>
                </View>

                {/* Currency Settings */}
                <View style={styles.settingsSection}>
                    <Text style={styles.sectionLabel}>{"→ currency"}</Text>
                    <View style={styles.currencyGrid}>
                        {currencies.map((curr) => (
                            <TouchableOpacity
                                key={curr}
                                style={[
                                    styles.currencyButton,
                                    currency === curr && styles.currencyButtonActive,
                                ]}
                                onPress={() => handleCurrencyChange(curr)}
                            >
                                <Text
                                    style={[
                                        styles.currencyText,
                                        currency === curr && styles.currencyTextActive,
                                    ]}
                                >
                                    {curr}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Theme Settings */}
                <View style={styles.settingsSection}>
                    <Text style={styles.sectionLabel}>{"→ theme"}</Text>
                    <View style={styles.currencyGrid}>
                        {themes.map((themeOption) => (
                            <TouchableOpacity
                                key={themeOption}
                                style={[
                                    styles.currencyButton,
                                    theme === themeOption && styles.currencyButtonActive,
                                ]}
                                onPress={() => handleThemeChange(themeOption as 'light' | 'dark' | 'system')}
                            >
                                <Text
                                    style={[
                                        styles.currencyText,
                                        theme === themeOption && styles.currencyTextActive,
                                    ]}
                                >
                                    {themeOption}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Preferences */}
                <View style={styles.settingsSection}>
                    <Text style={styles.sectionLabel}>{"→ preferences"}</Text>

                    <View style={styles.settingRow}>
                        <View style={styles.settingLabel}>
                            <Text style={{ fontSize: 18, marginRight: 8 }}>🔔</Text>
                            <Text style={styles.settingText}>notifications</Text>
                        </View>
                        <Switch
                            value={notifications}
                            onValueChange={handleNotificationsToggle}
                            trackColor={{ false: '#374151', true: COLORS.primary }}
                            thumbColor={notifications ? COLORS.primaryGlow : '#9ca3af'}
                        />
                    </View>
                </View>

                {/* Info */}
                <View style={styles.settingsSection}>
                    <Text style={styles.sectionLabel}>{"→ info"}</Text>
                    <View style={styles.infoBox}>
                        <Text style={styles.infoText}>version: 1.0.0</Text>
                        <Text style={styles.infoText}>db_status: synced</Text>
                        <Text style={styles.infoText}>cache: enabled</Text>
                    </View>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 8,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
        textTransform: 'lowercase',
    },
    subtitle: {
        fontSize: 16,
        color: '#9ca3af',
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
        textTransform: 'lowercase',
    },

    // Settings Screen Styles
    settingsContainer: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 16,
    },
    settingsHeader: {
        marginTop: 16,
        marginBottom: 24,
    },
    settingsTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.text,
        fontFamily: 'Courier New',
        letterSpacing: 0.5,
    },
    settingsSection: {
        marginBottom: 24,
    },
    sectionLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.primary,
        marginBottom: 12,
        fontFamily: 'Courier New',
        letterSpacing: 0.4,
        textTransform: 'lowercase',
    },
    currencyGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    currencyButton: {
        width: '30%',
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.bgLight,
        alignItems: 'center',
        marginBottom: 8,
    },
    currencyButtonActive: {
        borderColor: COLORS.primary,
        borderWidth: 2,
        backgroundColor: COLORS.primaryGlow,
    },
    currencyText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
    },
    currencyTextActive: {
        color: COLORS.primary,
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.bgLight,
        marginBottom: 10,
    },
    settingLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    settingText: {
        fontSize: 13,
        fontWeight: '500',
        color: COLORS.text,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
        textTransform: 'lowercase',
    },
    infoBox: {
        paddingVertical: 14,
        paddingHorizontal: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.bgLight,
    },
    infoText: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
        marginBottom: 6,
    },
});
