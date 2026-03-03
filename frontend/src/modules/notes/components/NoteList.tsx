import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, TextInput, Modal, ScrollView } from 'react-native';
import { useNotesStore } from '../state/notes.store';
import { useThemeStore } from '../../../state/theme.store';
import NoteCard from './NoteCard';
import GroupFolder from './GroupFolder';
import NoteEditor from './NoteEditor';
import { Plus, Search, WifiOff, ChevronLeft, FolderPlus, FilePlus, Lock, Unlock } from 'lucide-react-native';
import { useOfflineStore } from '../../../state/offline.store';
import ReactNativeBiometrics, { BiometryTypes } from 'react-native-biometrics';
import { syncService } from '../../../services/sync.service';
import { Dialog } from '../../timeline/sections/modals';

const NoteList = () => {
    const { colors, accentColor } = useThemeStore();
    const { isOnline } = useOfflineStore();
    const {
        notes,
        groups,
        isLoading,
        fetchNotes,
        fetchGroups,
        addNote,
        editNote,
        removeNote,
        addGroup,
        removeGroup
    } = useNotesStore();

    // Navigation State
    const [viewMode, setViewMode] = useState<'dashboard' | 'folder'>('dashboard');
    const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
    const [isSecretMode, setIsSecretMode] = useState(false);

    // Modal & Editor State
    const [editorVisible, setEditorVisible] = useState(false);
    const [selectedNote, setSelectedNote] = useState<any>(null);
    const [isGroupModalVisible, setGroupModalVisible] = useState(false);
    const [newGroupName, setNewGroupName] = useState('');
    const [isChecking, setIsChecking] = useState(false);
    const [dialogVisible, setDialogVisible] = useState(false);
    const [dialogTitle, setDialogTitle] = useState('');
    const [dialogMessage, setDialogMessage] = useState('');
    const [dialogType, setDialogType] = useState<'success' | 'error' | 'info'>('info');
    const [dialogAction, setDialogAction] = useState<(() => void) | null>(null);

    useEffect(() => {
        fetchNotes();
        fetchGroups();
    }, []);

    // Filter Logic
    const activeGroup = groups.find(g => g._id === activeFolderId);

    // Filter groups and notes based on Secret Mode with consistent boolean checks
    const filteredGroups = (groups || []).filter(g => (g.isSecret === true) === isSecretMode);

    const displayedNotes = viewMode === 'dashboard'
        ? (notes || []).filter(n => !n.group && (n.isSecret === true) === isSecretMode) // Ungrouped notes
        : (notes || []).filter(n => {
            if ((n.isSecret === true) !== isSecretMode) return false;
            if (typeof n.group === 'object') return n.group?._id === activeFolderId;
            return n.group === activeFolderId;
        }); // Folder notes

    // Actions
    const handleCreateNote = () => {
        setSelectedNote(viewMode === 'folder' ? { group: activeFolderId, isSecret: isSecretMode } : { isSecret: isSecretMode });
        setEditorVisible(true);
    };

    const handleEditNote = (note: any) => {
        setSelectedNote(note);
        setEditorVisible(true);
    };

    const handleSaveNote = async (data: any) => {
        const noteData = { ...data, isSecret: isSecretMode };
        if (viewMode === 'folder' && activeFolderId) {
            noteData.group = activeFolderId;
        }

        // CRITICAL: We MUST await these calls so that NoteEditor's isSaving state 
        // stays true until the optimistic update (and queueing) is finished.
        if (selectedNote?._id) {
            await editNote(selectedNote._id, noteData);
        } else {
            await addNote(noteData);
        }
        setEditorVisible(false);
    };

    const handleDeleteNote = async (id: string) => {
        await removeNote(id);
        setEditorVisible(false);
    };

    const handleAddGroup = async () => {
        if (newGroupName.trim()) {
            const groupData = { name: newGroupName.trim(), isSecret: isSecretMode };
            setNewGroupName('');
            setGroupModalVisible(false);
            await addGroup(groupData);
        }
    };

    const handleDeleteGroup = async (id: string) => {
        // Confirm logic could go here
        await removeGroup(id);
    };

    const openFolder = (groupId: string) => {
        setActiveFolderId(groupId);
        setViewMode('folder');
    };

    const goBack = () => {
        setViewMode('dashboard');
        setActiveFolderId(null);
    };



    // ... inside component ...

    const toggleSecretMode = async () => {
        // If exiting secret mode, just exit
        if (isSecretMode) {
            setIsSecretMode(false);
            setViewMode('dashboard');
            return;
        }

        // If entering secret mode, authenticate
        const rnBiometrics = new ReactNativeBiometrics();

        try {
            const { available } = await rnBiometrics.isSensorAvailable();

            if (available) {
                const { success } = await rnBiometrics.simplePrompt({
                    promptMessage: 'Authenticate to access Secret Intelligence',
                    cancelButtonText: 'Cancel'
                });

                if (success) {
                    setIsSecretMode(true);
                    setViewMode('dashboard');
                } else {
                    setDialogTitle('Authentication Failed');
                    setDialogMessage('Access denied to secret notes.');
                    setDialogType('error');
                    setDialogVisible(true);
                }
            } else {
                // Fallback if no biometrics (could use PIN, but for now just allow or dialog)
                setDialogTitle('Security Warning');
                setDialogMessage('No biometrics detected. Entering unsecured mode.');
                setDialogType('info');
                setDialogAction(() => () => {
                    setIsSecretMode(true);
                    setViewMode('dashboard');
                });
                setDialogVisible(true);
            }
        } catch (error) {
            console.error('Biometric error:', error);
            setDialogTitle('Error');
            setDialogMessage('Failed to authenticate.');
            setDialogType('error');
            setDialogVisible(true);
        }
    };

    const getGroupNotes = (groupId: string) => {
        return notes.filter(n => {
            if ((n.isSecret === true) !== isSecretMode) return false;
            if (typeof n.group === 'object') return n.group?._id === groupId;
            return n.group === groupId;
        });
    };

    const getNoteCount = (groupId: string) => getGroupNotes(groupId).length;

    const handleCheckHealth = async () => {
        setIsChecking(true);
        await syncService.checkHealth(false); // Manual check
        setTimeout(() => setIsChecking(false), 500);
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <View>
                <TouchableOpacity
                    onLongPress={toggleSecretMode}
                    activeOpacity={0.8}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
                >
                    {viewMode === 'folder' && (
                        <TouchableOpacity onPress={goBack} style={{ marginRight: 4 }}>
                            <ChevronLeft size={24} color={colors.text} />
                        </TouchableOpacity>
                    )}
                    <Text style={[styles.title, { color: isSecretMode ? '#EF4444' : colors.text }]}>
                        {viewMode === 'folder' ? activeGroup?.name : (isSecretMode ? 'Secret Notes' : 'Notes')}
                    </Text>
                    {isSecretMode && <Lock size={18} color="#EF4444" />}
                    {!isOnline && <WifiOff size={16} color="#EF4444" />}
                </TouchableOpacity>

                <TouchableOpacity onPress={handleCheckHealth} activeOpacity={0.5} disabled={isChecking}>
                    <Text style={[styles.subtitle, { color: colors.textSecondary, marginLeft: viewMode === 'folder' ? 32 : 0 }]}>
                        {viewMode === 'folder'
                            ? `${displayedNotes.length} Files • Folder`
                            : isChecking
                                ? 'Checking Server Status...'
                                : isOnline ? 'System Online • Synced' : 'Offline Mode • Tap to Retry'}
                    </Text>
                    {isChecking && <ActivityIndicator size="small" color={accentColor} style={{ position: 'absolute', right: -20, top: 0 }} />}
                </TouchableOpacity>
            </View>
            <View style={styles.headerActions}>
                {viewMode === 'dashboard' && (
                    <TouchableOpacity
                        style={[styles.iconBtn, { backgroundColor: 'rgba(255,255,255,0.05)' }]}
                        onPress={() => setGroupModalVisible(true)}
                    >
                        <FolderPlus size={20} color={colors.textSecondary} />
                    </TouchableOpacity>
                )}
                <TouchableOpacity style={[styles.iconBtn, { backgroundColor: 'rgba(255,255,255,0.05)' }]}>
                    <Search size={20} color={colors.textSecondary} />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            {renderHeader()}

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl
                        refreshing={isLoading}
                        onRefresh={() => { fetchNotes(); fetchGroups(); }}
                        tintColor={accentColor}
                    />
                }
            >
                {/* Folders Section (Only in Dashboard) */}
                {viewMode === 'dashboard' && filteredGroups.length > 0 && (
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>FOLDERS</Text>
                        <View style={styles.grid}>
                            {filteredGroups.map(group => (
                                <GroupFolder
                                    key={group._id}
                                    group={group}
                                    notes={getGroupNotes(group._id)}
                                    // count prop is derived inside now, or we can keep it for explicit total
                                    onPress={() => openFolder(group._id)}
                                    onLongPress={() => handleDeleteGroup(group._id)}
                                />
                            ))}
                        </View>
                    </View>
                )}

                {/* Notes Section */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                        {viewMode === 'dashboard' ? 'UNSORTED NOTES' : 'FILES'}
                    </Text>

                    {displayedNotes.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                                {isSecretMode ? 'No restricted files found.' : 'No data found.'}
                            </Text>
                        </View>
                    ) : (
                        displayedNotes.map(note => (
                            <NoteCard key={note._id} note={note} onPress={() => handleEditNote(note)} />
                        ))
                    )}
                </View>
            </ScrollView>

            {/* FAB */}
            <TouchableOpacity
                style={[styles.fab, { backgroundColor: isSecretMode ? '#EF4444' : accentColor }]}
                onPress={handleCreateNote}
            >
                <Plus size={30} color="#FFF" />
            </TouchableOpacity>

            {/* Add Group Modal */}
            <Modal
                visible={isGroupModalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setGroupModalVisible(false)}
            >
                <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.7)' }]}>
                    <View style={[styles.modalContent, { backgroundColor: '#1A1A1A', borderColor: 'rgba(255,255,255,0.1)' }]}>
                        <Text style={[styles.modalTitle, { color: colors.text }]}>New Folder</Text>
                        <TextInput
                            style={[styles.input, { color: colors.text, backgroundColor: 'rgba(255,255,255,0.05)' }]}
                            placeholder="Folder Name"
                            placeholderTextColor="rgba(255,255,255,0.3)"
                            value={newGroupName}
                            onChangeText={setNewGroupName}
                            autoFocus
                        />
                        <View style={styles.modalActions}>
                            <TouchableOpacity onPress={() => setGroupModalVisible(false)} style={styles.modalBtn}>
                                <Text style={{ color: colors.textSecondary }}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleAddGroup}
                                style={[styles.modalBtn, { backgroundColor: isSecretMode ? '#EF4444' : accentColor }]}
                            >
                                <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Create</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <NoteEditor
                visible={editorVisible}
                note={selectedNote}
                groups={groups}
                onClose={() => setEditorVisible(false)}
                onSave={handleSaveNote}
                onDelete={handleDeleteNote}
            />

            {/* Dialog Component */}
            <Dialog
                visible={dialogVisible}
                title={dialogTitle}
                message={dialogMessage}
                type={dialogType as any}
                onConfirm={() => {
                    if (dialogAction) {
                        dialogAction();
                    }
                    setDialogVisible(false);
                    setDialogAction(null);
                }}
                onClose={() => {
                    setDialogVisible(false);
                    setDialogAction(null);
                }}
                confirmText={dialogType === 'error' ? 'OK' : 'Proceed'}
                showConfirmButton={true}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 20,
        marginBottom: 10,
    },
    title: {
        fontSize: 28,
        fontWeight: '900',
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 12,
        opacity: 0.6,
    },
    headerActions: {
        flexDirection: 'row',
        gap: 12,
    },
    iconBtn: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 1.5,
        marginBottom: 12,
        opacity: 0.7,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    emptyContainer: {
        paddingVertical: 40,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        borderRadius: 12,
        borderStyle: 'dashed',
    },
    emptyText: {
        fontSize: 14,
        fontFamily: 'monospace',
    },
    fab: {
        position: 'absolute',
        right: 24,
        bottom: 24,
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowOpacity: 0.5,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        width: '100%',
        maxWidth: 340,
        padding: 24,
        borderRadius: 24,
        borderWidth: 1,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    input: {
        width: '100%',
        height: 48,
        borderRadius: 12,
        paddingHorizontal: 16,
        marginBottom: 20,
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 12,
    },
    modalBtn: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
    },
});

export default NoteList;
