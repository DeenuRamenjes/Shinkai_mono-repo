import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import { useAuthStore } from '../state/auth.store';
import { useThemeStore } from '../state/theme.store';
import { LogOut, User as UserIcon, Shield } from 'lucide-react-native';
import { authService } from '../services/auth.service';

const CustomSidebar = (props: any) => {
    const { user, clearAuth } = useAuthStore();
    const { colors, accentColor } = useThemeStore();

    const handleLogout = async () => {
        await authService.signOut();
        clearAuth();
    };

    return (
        <DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1, backgroundColor: '#050505' }}>
            <View style={styles.header}>
                <View style={[styles.avatarContainer, { borderColor: accentColor }]}>
                    {user?.avatar ? (
                        <Image source={{ uri: user.avatar }} style={styles.avatar} />
                    ) : (
                        <UserIcon size={40} color={colors.textSecondary} />
                    )}
                </View>
                <View style={styles.userInfo}>
                    <Text style={[styles.userName, { color: colors.text }]}>{user?.name || 'Authorized User'}</Text>
                    <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{user?.email}</Text>
                </View>
                <View style={[styles.roleBadge, { backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)' }]}>
                    <Shield size={10} color={accentColor} />
                    <Text style={[styles.roleText, { color: accentColor }]}>{user?.role?.toUpperCase() || 'USER'}</Text>
                </View>
            </View>

            <View style={styles.divider} />

            <View style={{ flex: 1, paddingTop: 10 }}>
                <DrawerItemList {...props} />
            </View>

            <View style={styles.footer}>
                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                    <LogOut size={20} color="#EF4444" />
                    <Text style={styles.logoutText}>Terminate Session</Text>
                </TouchableOpacity>
            </View>
        </DrawerContentScrollView>
    );
};

const styles = StyleSheet.create({
    header: {
        padding: 20,
        paddingTop: 40,
        alignItems: 'center',
    },
    avatarContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 2,
        padding: 3,
        marginBottom: 15,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.02)',
    },
    avatar: {
        width: '100%',
        height: '100%',
        borderRadius: 40,
    },
    userInfo: {
        alignItems: 'center',
        marginBottom: 10,
    },
    userName: {
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    userEmail: {
        fontSize: 12,
        opacity: 0.7,
    },
    roleBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        gap: 5,
    },
    roleText: {
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.05)',
        marginHorizontal: 20,
    },
    footer: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.05)',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 10,
    },
    logoutText: {
        color: '#EF4444',
        fontSize: 14,
        fontWeight: '600',
    },
});

export default CustomSidebar;
