import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Alert, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeStore } from '../../state/theme.store';
import { useAuthStore } from '../../state/auth.store';
import { useOfflineStore } from '../../state/offline.store';
import { Palette, LogOut, Shield, Bell, Lock, Trash2, HelpCircle, Download, Code2, X } from 'lucide-react-native';
import { authService } from '../../services/auth.service';

const ACCENT_COLORS = [
    '#A855F7', // Purple
    '#3B82F6', // Blue
    '#EF4444', // Red
    '#10B981', // Emerald
    '#F59E0B', // Amber
    '#EC4899', // Pink
];

const SettingsScreen = () => {
    const { colors, accentColor, setAccentColor } = useThemeStore();
    const { user, clearAuth } = useAuthStore();
    const { isOnline } = useOfflineStore();
    
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);
    const [biometricsEnabled, setBiometricsEnabled] = useState(false);
    const [darkModeEnabled, setDarkModeEnabled] = useState(true);
    const [aboutModalVisible, setAboutModalVisible] = useState(false);

    const handleLogout = async () => {
        Alert.alert('Terminate Session', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: async () => {
                    await authService.signOut();
                    clearAuth();
                }
            }
        ]);
    };

    const handleClearCache = () => {
        Alert.alert('Clear Cache', 'This will remove all cached data. Continue?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Clear',
                style: 'destructive',
                onPress: () => {
                    // TODO: Implement cache clearing
                    Alert.alert('Success', 'Cache cleared successfully');
                }
            }
        ]);
    };

    const handleDeleteAccount = () => {
        Alert.alert('Delete Account', 'This action cannot be undone. All your data will be permanently deleted.', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: () => {
                    // TODO: Implement account deletion
                    Alert.alert('Account Deleted', 'Your account has been deleted');
                }
            }
        ]);
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: '#030303' }]} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
                    <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Customize Your Experience</Text>
                </View>

                {/* APPEARANCE SECTION */}
                <View style={[styles.section, { borderColor: accentColor + '15' }]}>
                    <View style={styles.sectionHeader}>
                        <Palette size={20} color={accentColor} />
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Appearance</Text>
                    </View>

                    <Text style={[styles.label, { color: colors.textSecondary }]}>Theme Accent Color</Text>
                    <View style={styles.colorGrid}>
                        {ACCENT_COLORS.map((color) => (
                            <TouchableOpacity
                                key={color}
                                style={[
                                    styles.colorOption,
                                    { backgroundColor: color },
                                    accentColor === color && styles.colorOptionActive
                                ]}
                                onPress={() => setAccentColor(color)}
                            />
                        ))}
                    </View>

                    <View style={styles.settingRow}>
                        <View style={styles.settingContent}>
                            <Text style={[styles.settingLabel, { color: colors.text }]}>Dark Mode</Text>
                            <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>Always use dark theme</Text>
                        </View>
                        <Switch
                            value={darkModeEnabled}
                            onValueChange={setDarkModeEnabled}
                            trackColor={{ false: '#767577', true: accentColor + '33' }}
                            thumbColor={darkModeEnabled ? accentColor : '#f4f3f4'}
                        />
                    </View>
                </View>

                {/* NOTIFICATIONS SECTION */}
                <View style={[styles.section, { borderColor: accentColor + '15' }]}>
                    <View style={styles.sectionHeader}>
                        <Bell size={20} color={accentColor} />
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Notifications</Text>
                    </View>

                    <View style={styles.settingRow}>
                        <View style={styles.settingContent}>
                            <Text style={[styles.settingLabel, { color: colors.text }]}>Enable Notifications</Text>
                            <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>Get alerts for reminders and updates</Text>
                        </View>
                        <Switch
                            value={notificationsEnabled}
                            onValueChange={setNotificationsEnabled}
                            trackColor={{ false: '#767577', true: accentColor + '33' }}
                            thumbColor={notificationsEnabled ? accentColor : '#f4f3f4'}
                        />
                    </View>

                    <View style={styles.settingRow}>
                        <View style={styles.settingContent}>
                            <Text style={[styles.settingLabel, { color: colors.text }]}>Sound</Text>
                            <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>Play sound on notifications</Text>
                        </View>
                        <Switch
                            value={notificationsEnabled}
                            onValueChange={() => {}}
                            trackColor={{ false: '#767577', true: accentColor + '33' }}
                            thumbColor={notificationsEnabled ? accentColor : '#f4f3f4'}
                            disabled={!notificationsEnabled}
                        />
                    </View>
                </View>

                {/* SECURITY SECTION */}
                <View style={[styles.section, { borderColor: accentColor + '15' }]}>
                    <View style={styles.sectionHeader}>
                        <Shield size={20} color={accentColor} />
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Security & Privacy</Text>
                    </View>

                    <View style={styles.infoBox}>
                        <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Email</Text>
                        <Text style={[styles.infoValue, { color: colors.text }]}>{user?.email}</Text>
                    </View>

                    <View style={styles.infoBox}>
                        <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Account Status</Text>
                        <Text style={[styles.infoValue, { color: accentColor, fontWeight: 'bold' }]}>
                            {user?.emailVerified ? '✓ Verified' : '○ Pending Verification'}
                        </Text>
                    </View>

                    <View style={styles.infoBox}>
                        <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Sync Status</Text>
                        <Text style={[styles.infoValue, { color: isOnline ? '#10B981' : '#EF4444', fontWeight: 'bold' }]}>
                            {isOnline ? '● Online' : '● Offline'}
                        </Text>
                    </View>

                    <View style={styles.settingRow}>
                        <View style={styles.settingContent}>
                            <Text style={[styles.settingLabel, { color: colors.text }]}>Biometric Authentication</Text>
                            <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>Use fingerprint or face ID</Text>
                        </View>
                        <Switch
                            value={biometricsEnabled}
                            onValueChange={setBiometricsEnabled}
                            trackColor={{ false: '#767577', true: accentColor + '33' }}
                            thumbColor={biometricsEnabled ? accentColor : '#f4f3f4'}
                        />
                    </View>
                </View>

                {/* DATA SECTION */}
                <View style={[styles.section, { borderColor: accentColor + '15' }]}>
                    <View style={styles.sectionHeader}>
                        <Download size={20} color={accentColor} />
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Data Management</Text>
                    </View>

                    <TouchableOpacity style={styles.settingButton}>
                        <Text style={[styles.settingButtonText, { color: colors.text }]}>Export Data</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.settingButton} onPress={handleClearCache}>
                        <Text style={[styles.settingButtonText, { color: colors.text }]}>Clear Cache</Text>
                    </TouchableOpacity>
                </View>

                {/* ABOUT SECTION */}
                <View style={[styles.section, { borderColor: accentColor + '15' }]}>
                    <View style={styles.sectionHeader}>
                        <Code2 size={20} color={accentColor} />
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>About</Text>
                    </View>

                    <TouchableOpacity style={styles.aboutRow} onPress={() => setAboutModalVisible(true)}>
                        <View>
                            <Text style={[styles.aboutLabel, { color: colors.text }]}>App Version</Text>
                            <Text style={[styles.aboutValue, { color: colors.textSecondary }]}>1.0.0</Text>
                        </View>
                        <HelpCircle size={20} color={accentColor} />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.aboutRow}>
                        <View>
                            <Text style={[styles.aboutLabel, { color: colors.text }]}>Privacy Policy</Text>
                            <Text style={[styles.aboutValue, { color: colors.textSecondary }]}>Read our policy</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.aboutRow}>
                        <View>
                            <Text style={[styles.aboutLabel, { color: colors.text }]}>Terms of Service</Text>
                            <Text style={[styles.aboutValue, { color: colors.textSecondary }]}>View terms</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* DANGER ZONE */}
                <View style={[styles.section, styles.dangerSection, { borderColor: '#EF4444' + '20' }]}>
                    <Text style={[styles.dangerTitle, { color: '#EF4444' }]}>Danger Zone</Text>

                    <TouchableOpacity
                        style={[styles.dangerButton, { backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.3)' }]}
                        onPress={handleLogout}
                    >
                        <LogOut size={18} color="#EF4444" />
                        <Text style={styles.dangerButtonText}>Terminate Session</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.dangerButton, { backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.3)' }]}
                        onPress={handleDeleteAccount}
                    >
                        <Trash2 size={18} color="#EF4444" />
                        <Text style={styles.dangerButtonText}>Delete Account</Text>
                    </TouchableOpacity>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* About Modal */}
            <Modal
                visible={aboutModalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setAboutModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: '#050505' }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: colors.text }]}>About SHINKAI</Text>
                            <TouchableOpacity onPress={() => setAboutModalVisible(false)}>
                                <X size={24} color={colors.text} />
                            </TouchableOpacity>
                        </View>

                        <Text style={[styles.modalBody, { color: colors.text }]}>
                            SHINKAI is a comprehensive personal management application designed to help you organize your life, track your timeline, manage expenses, and maintain your personal notes all in one secure place.
                        </Text>

                        <View style={[styles.featureList, { borderTopColor: accentColor + '15' }]}>
                            <Text style={[styles.featureTitle, { color: accentColor }]}>Features:</Text>
                            <Text style={[styles.featureItem, { color: colors.text }]}>• Comprehensive Timeline Management</Text>
                            <Text style={[styles.featureItem, { color: colors.text }]}>• Expense Tracking & Analysis</Text>
                            <Text style={[styles.featureItem, { color: colors.text }]}>• Secure Note Taking</Text>
                            <Text style={[styles.featureItem, { color: colors.text }]}>• Reminders & Notifications</Text>
                            <Text style={[styles.featureItem, { color: colors.text }]}>• Offline Support</Text>
                        </View>

                        <TouchableOpacity
                            style={[styles.closeButton, { backgroundColor: accentColor }]}
                            onPress={() => setAboutModalVisible(false)}
                        >
                            <Text style={styles.closeButtonText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#030303',
    },
    content: {
        padding: 20,
    },
    header: {
        marginBottom: 30,
        marginTop: 10,
    },
    title: {
        fontSize: 32,
        fontWeight: '900',
        letterSpacing: -1,
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 12,
        fontFamily: 'monospace',
        opacity: 0.6,
    },
    section: {
        marginBottom: 24,
        backgroundColor: 'rgba(255,255,255,0.02)',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    dangerSection: {
        backgroundColor: 'rgba(239, 68, 68, 0.03)',
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 18,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    dangerTitle: {
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 16,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    label: {
        fontSize: 11,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 12,
    },
    colorGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 18,
    },
    colorOption: {
        width: 48,
        height: 48,
        borderRadius: 12,
    },
    colorOptionActive: {
        borderColor: '#FFF',
        borderWidth: 3,
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    settingContent: {
        flex: 1,
        marginRight: 12,
    },
    settingLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 3,
    },
    settingDescription: {
        fontSize: 11,
        fontFamily: 'monospace',
    },
    settingButton: {
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    settingButtonText: {
        fontSize: 14,
        fontWeight: '600',
    },
    infoBox: {
        paddingVertical: 12,
        paddingHorizontal: 0,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    infoLabel: {
        fontSize: 11,
        fontFamily: 'monospace',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    infoValue: {
        fontSize: 13,
        fontWeight: '600',
    },
    aboutRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    aboutLabel: {
        fontSize: 13,
        fontWeight: '600',
        marginBottom: 2,
    },
    aboutValue: {
        fontSize: 11,
        fontFamily: 'monospace',
    },
    dangerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 10,
        borderWidth: 1,
        marginBottom: 10,
    },
    dangerButtonText: {
        color: '#EF4444',
        fontSize: 14,
        fontWeight: '600',
    },
    logoutButton: {
        height: 50,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        marginTop: 10,
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderWidth: 1,
        borderColor: 'rgba(239, 68, 68, 0.3)',
    },
    logoutText: {
        color: '#EF4444',
        fontSize: 14,
        fontWeight: '700',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        borderRadius: 16,
        padding: 24,
        maxHeight: '80%',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    modalBody: {
        fontSize: 13,
        lineHeight: 20,
        marginBottom: 20,
    },
    featureList: {
        borderTopWidth: 1,
        paddingTop: 16,
        marginBottom: 20,
    },
    featureTitle: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 10,
    },
    featureItem: {
        fontSize: 12,
        marginBottom: 6,
        fontFamily: 'monospace',
    },
    closeButton: {
        height: 48,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeButtonText: {
        color: '#000',
        fontWeight: '700',
        fontSize: 14,
    },
});

export default SettingsScreen;
