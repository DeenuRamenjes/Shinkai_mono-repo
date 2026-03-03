import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView
} from 'react-native';
import { Note, NoteGroup } from '../types';
import { useThemeStore } from '../../../state/theme.store';
import { X, Check, Trash2, Pin, Tag, Palette } from 'lucide-react-native';

interface NoteEditorProps {
    visible: boolean;
    note: Partial<Note> | null;
    groups: NoteGroup[];
    onClose: () => void;
    onSave: (data: any) => void;
    onDelete?: (id: string) => void;
}

const NoteEditor = ({ visible, note, groups, onClose, onSave, onDelete }: NoteEditorProps) => {
    const { colors, accentColor } = useThemeStore();
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [isPinned, setIsPinned] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (note) {
            setTitle(note.title || '');
            setContent(note.content || '');
            setIsPinned(note.isPinned || false);
        } else {
            setTitle('');
            setContent('');
            setIsPinned(false);
        }
        setIsSaving(false);
    }, [note, visible]);

    const handleSave = async () => {
        if (isSaving) return;
        if (!title.trim() && !content.trim()) {
            onClose();
            return;
        }

        setIsSaving(true);
        try {
            await onSave({
                title: title || 'Untitled Note',
                content,
                isPinned,
            });
        } finally {
            // Note: onClose is usually called by parent after onSave, 
            // but we reset just in case.
            setIsSaving(false);
        }
    };

    return (
        <Modal visible={visible} animationType="slide" presentationStyle="fullScreen">
            <View style={[styles.container, { backgroundColor: '#050505' }]}>
                <SafeAreaView style={styles.safeArea}>

                    {/* Toolbar Header */}
                    <View style={styles.header}>
                        <TouchableOpacity onPress={onClose} disabled={isSaving} style={styles.iconBtn}>
                            <X size={24} color={colors.textSecondary} />
                        </TouchableOpacity>

                        <View style={styles.actions}>
                            <TouchableOpacity
                                onPress={() => setIsPinned(!isPinned)}
                                disabled={isSaving}
                                style={styles.iconBtn}
                            >
                                <Pin
                                    size={20}
                                    color={isPinned ? accentColor : colors.textSecondary}
                                    fill={isPinned ? accentColor : 'transparent'}
                                />
                            </TouchableOpacity>
                            {note?._id && onDelete && (
                                <TouchableOpacity
                                    onPress={() => onDelete(note._id!)}
                                    disabled={isSaving}
                                    style={styles.iconBtn}
                                >
                                    <Trash2 size={20} color="#EF4444" />
                                </TouchableOpacity>
                            )}
                            <TouchableOpacity
                                onPress={handleSave}
                                disabled={isSaving}
                                style={[styles.saveBtn, { backgroundColor: isSaving ? colors.textSecondary : accentColor }]}
                            >
                                <Text style={styles.saveText}>{isSaving ? 'Saving...' : 'Save'}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                        style={styles.editorContainer}
                    >
                        <TextInput
                            style={[styles.titleInput, { color: colors.text }]}
                            placeholder="Title"
                            placeholderTextColor="rgba(255,255,255,0.3)"
                            value={title}
                            onChangeText={setTitle}
                            maxLength={100}
                        />
                        <TextInput
                            style={[styles.contentInput, { color: colors.textSecondary }]}
                            placeholder="Start typing..."
                            placeholderTextColor="rgba(255,255,255,0.2)"
                            value={content}
                            onChangeText={setContent}
                            multiline
                            textAlignVertical="top"
                        />
                    </KeyboardAvoidingView>

                    {/* Bottom Toolbar (for future extensions like rich text/tags) */}
                    <View style={[styles.bottomBar, { borderTopColor: 'rgba(255,255,255,0.05)' }]}>
                        <TouchableOpacity style={styles.bottomBtn}>
                            <Tag size={20} color={colors.textSecondary} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.bottomBtn}>
                            <Palette size={20} color={colors.textSecondary} />
                        </TouchableOpacity>
                        <Text style={[styles.dateText, { color: colors.textSecondary }]}>
                            {new Date().toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </Text>
                    </View>

                </SafeAreaView>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    iconBtn: {
        padding: 8,
    },
    saveBtn: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    saveText: {
        color: '#FFF',
        fontWeight: 'bold',
        fontSize: 14,
    },
    editorContainer: {
        flex: 1,
        paddingHorizontal: 24,
    },
    titleInput: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 16,
        marginTop: 10,
    },
    contentInput: {
        fontSize: 18,
        lineHeight: 28,
        flex: 1,
    },
    bottomBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 16,
        borderTopWidth: 1,
        gap: 20,
    },
    bottomBtn: {
        padding: 4,
    },
    dateText: {
        marginLeft: 'auto',
        fontSize: 12,
        opacity: 0.5,
    }
});

export default NoteEditor;
