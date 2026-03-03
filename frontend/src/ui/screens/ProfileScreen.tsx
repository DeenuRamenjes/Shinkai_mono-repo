import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useThemeStore } from '../../state/theme.store';
import { useAuthStore } from '../../state/auth.store';
import { User as UserIcon, Edit2, Mail, Calendar, Shield, X } from 'lucide-react-native';

const ProfileScreen = () => {
    const { colors, accentColor } = useThemeStore();
    const { user } = useAuthStore();
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [editData, setEditData] = useState({
        name: user?.name || '',
        bio: user?.bio || '',
    });

    const handleSaveProfile = () => {
        // TODO: Implement profile update in auth service
        setEditModalVisible(false);
        Alert.alert('Success', 'Profile updated successfully');
    };

    const getInitials = (name?: string) => {
        if (!name) return '?';
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };

    const formatDate = (dateString?: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: '#050505' }]} edges={['top']}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={[styles.title, { color: colors.text }]}>Profile</Text>
                    <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Personal Information</Text>
                </View>

                {/* Avatar Section */}
                <View style={styles.avatarSection}>
                    <View style={[styles.glow, { backgroundColor: accentColor }]} />
                    <View style={[styles.avatarContainer, { borderColor: accentColor }]}>
                        {user?.avatar ? (
                            <Image source={{ uri: user.avatar }} style={styles.avatar} />
                        ) : (
                            <View style={styles.avatarPlaceholder}>
                                <Text style={styles.initialsText}>{getInitials(user?.name)}</Text>
                            </View>
                        )}
                    </View>
                    <Text style={[styles.userName, { color: colors.text }]}>
                        {user?.name?.toUpperCase() || 'USER'}
                    </Text>
                    <Text style={[styles.userRole, { color: accentColor }]}>
                        {user?.role?.toUpperCase() || 'MEMBER'}
                    </Text>
                </View>

                {/* Profile Info Cards */}
                <View style={styles.infoSection}>
                    {/* Email Card */}
                    <View style={[styles.infoCard, { backgroundColor: 'rgba(255,255,255,0.03)', borderColor: accentColor + '20' }]}>
                        <View style={styles.infoCardIcon}>
                            <Mail size={18} color={accentColor} />
                        </View>
                        <View style={styles.infoCardContent}>
                            <Text style={[styles.infoCardLabel, { color: colors.textSecondary }]}>Email</Text>
                            <Text style={[styles.infoCardValue, { color: colors.text }]}>{user?.email}</Text>
                        </View>
                    </View>

                    {/* Member Since Card */}
                    <View style={[styles.infoCard, { backgroundColor: 'rgba(255,255,255,0.03)', borderColor: accentColor + '20' }]}>
                        <View style={styles.infoCardIcon}>
                            <Calendar size={18} color={accentColor} />
                        </View>
                        <View style={styles.infoCardContent}>
                            <Text style={[styles.infoCardLabel, { color: colors.textSecondary }]}>Member Since</Text>
                            <Text style={[styles.infoCardValue, { color: colors.text }]}>
                                {formatDate(user?.createdAt)}
                            </Text>
                        </View>
                    </View>

                    {/* Verification Status Card */}
                    <View style={[styles.infoCard, { backgroundColor: 'rgba(255,255,255,0.03)', borderColor: accentColor + '20' }]}>
                        <View style={styles.infoCardIcon}>
                            <Shield size={18} color={accentColor} />
                        </View>
                        <View style={styles.infoCardContent}>
                            <Text style={[styles.infoCardLabel, { color: colors.textSecondary }]}>Verification</Text>
                            <Text style={[styles.infoCardValue, { color: colors.text }]}>
                                {user?.emailVerified ? 'Verified' : 'Pending'}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Bio Section */}
                {user?.bio && (
                    <View style={[styles.bioSection, { borderColor: accentColor + '20' }]}>
                        <Text style={[styles.bioLabel, { color: colors.textSecondary }]}>Bio</Text>
                        <Text style={[styles.bioText, { color: colors.text }]}>{user.bio}</Text>
                    </View>
                )}

                {/* Edit Button */}
                <TouchableOpacity
                    style={[styles.editButton, { backgroundColor: accentColor }]}
                    onPress={() => setEditModalVisible(true)}
                >
                    <Edit2 size={18} color="#000" />
                    <Text style={styles.editButtonText}>Edit Profile</Text>
                </TouchableOpacity>

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Edit Profile Modal */}
            <Modal
                visible={editModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setEditModalVisible(false)}
            >
                <SafeAreaView style={[styles.modalContainer, { backgroundColor: '#050505' }]}>
                    <View style={styles.modalHeader}>
                        <Text style={[styles.modalTitle, { color: colors.text }]}>Edit Profile</Text>
                        <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                            <X size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.modalContent}>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Name</Text>
                            <TextInput
                                style={[styles.input, { borderColor: accentColor, color: colors.text }]}
                                placeholder="Your name"
                                placeholderTextColor={colors.textSecondary}
                                value={editData.name}
                                onChangeText={(text) => setEditData({ ...editData, name: text })}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Bio</Text>
                            <TextInput
                                style={[styles.input, styles.bioInput, { borderColor: accentColor, color: colors.text }]}
                                placeholder="Tell us about yourself"
                                placeholderTextColor={colors.textSecondary}
                                value={editData.bio}
                                onChangeText={(text) => setEditData({ ...editData, bio: text })}
                                multiline
                                numberOfLines={4}
                            />
                        </View>

                        <TouchableOpacity
                            style={[styles.saveButton, { backgroundColor: accentColor }]}
                            onPress={handleSaveProfile}
                        >
                            <Text style={styles.saveButtonText}>Save Changes</Text>
                        </TouchableOpacity>
                    </ScrollView>
                </SafeAreaView>
            </Modal>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#050505',
    },
    header: {
        padding: 20,
        paddingBottom: 10,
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
    avatarSection: {
        alignItems: 'center',
        paddingVertical: 40,
        paddingHorizontal: 20,
    },
    glow: {
        position: 'absolute',
        top: -50,
        width: 300,
        height: 300,
        opacity: 0.08,
        borderRadius: 150,
    },
    avatarContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 3,
        marginBottom: 20,
        overflow: 'hidden',
    },
    avatar: {
        width: '100%',
        height: '100%',
    },
    avatarPlaceholder: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    initialsText: {
        fontSize: 48,
        fontWeight: '900',
        color: 'rgba(255,255,255,0.5)',
    },
    userName: {
        fontSize: 24,
        fontWeight: '900',
        letterSpacing: 1,
        marginBottom: 4,
    },
    userRole: {
        fontSize: 11,
        fontFamily: 'monospace',
        fontWeight: '600',
        letterSpacing: 1.5,
    },
    infoSection: {
        paddingHorizontal: 20,
        marginBottom: 30,
    },
    infoCard: {
        flexDirection: 'row',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        alignItems: 'center',
    },
    infoCardIcon: {
        width: 40,
        height: 40,
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.05)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    infoCardContent: {
        flex: 1,
    },
    infoCardLabel: {
        fontSize: 11,
        fontFamily: 'monospace',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    infoCardValue: {
        fontSize: 14,
        fontWeight: '600',
    },
    bioSection: {
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        backgroundColor: 'rgba(255,255,255,0.02)',
        marginBottom: 30,
    },
    bioLabel: {
        fontSize: 11,
        fontFamily: 'monospace',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 8,
    },
    bioText: {
        fontSize: 13,
        lineHeight: 20,
    },
    editButton: {
        marginHorizontal: 20,
        height: 50,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
    },
    editButtonText: {
        fontWeight: '700',
        fontSize: 16,
        color: '#000',
    },
    modalContainer: {
        flex: 1,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
    },
    modalContent: {
        padding: 20,
    },
    inputGroup: {
        marginBottom: 24,
    },
    inputLabel: {
        fontSize: 12,
        fontFamily: 'monospace',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 8,
    },
    input: {
        height: 48,
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        fontSize: 14,
        backgroundColor: 'rgba(255,255,255,0.03)',
    },
    bioInput: {
        height: 120,
        paddingTop: 12,
        textAlignVertical: 'top',
    },
    saveButton: {
        height: 50,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: 20,
    },
    saveButtonText: {
        fontWeight: '700',
        fontSize: 16,
        color: '#000',
    },
});

export default ProfileScreen;
