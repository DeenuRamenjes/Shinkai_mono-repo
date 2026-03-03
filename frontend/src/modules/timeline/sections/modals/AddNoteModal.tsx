import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    TextInput,
    ScrollView,
} from 'react-native';
import { FileText, AlertCircle, Zap, Star, Calendar } from 'lucide-react-native';
import { useTimelineStore } from '../../store';
import { Dialog } from './DialogComponent';
import { timelineService } from '../../../../services/timeline.service';
import { useSync } from '../../../../hooks/useSync';
import { useOfflineTimeline } from '../../../../services/offline.helpers';

const COLORS = {
    bg: '#030303',
    text: '#ffffff',
    textSecondary: '#a0a0a0',
    primary: '#a855f7',
    primaryGlow: 'rgba(168, 85, 247, 0.2)',
    success: '#10b981',
    error: '#ef4444',
    input: '#1a1a1a',
};

interface AddNoteModalProps {
    visible: boolean;
    onClose: () => void;
    selectedDate: string;
}

export function AddNoteModal({ visible, onClose, selectedDate }: AddNoteModalProps) {
    const { addEvent: addEventToStore } = useTimelineStore();
    const { addEvent: addEventOffline } = useOfflineTimeline();
    const { isOnline } = useSync();

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [selectedImportance, setSelectedImportance] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
    const [tags, setTags] = useState('');
    const [dialogVisible, setDialogVisible] = useState(false);
    const [dialogTitle, setDialogTitle] = useState('');
    const [dialogMessage, setDialogMessage] = useState('');
    const [dialogType, setDialogType] = useState<'success' | 'error'>('success');

    const importanceLevels: Array<'low' | 'medium' | 'high' | 'critical'> = ['low', 'medium', 'high', 'critical'];
    const importanceEmojis = {
        low: '📝',
        medium: '📌',
        high: '🔥',
        critical: '⭐',
    };
    const importanceColors = {
        low: '#a0a0a0',
        medium: '#3b82f6',
        high: '#f97316',
        critical: '#fbbf24',
    };

    const handleAddNote = async () => {
        if (!title.trim()) {
            setDialogTitle('Error');
            setDialogMessage('Please enter a note title');
            setDialogType('error');
            setDialogVisible(true);
            return;
        }

        const tagArray = tags
            .split(',')
            .map((t) => t.trim())
            .filter((t) => t.length > 0);

        try {
            console.log('[AddNoteModal] handleAddNote called - isOnline:', isOnline);

            if (isOnline) {
                // Online: Create directly via API
                console.log('[AddNoteModal] ONLINE PATH - Creating note via API');
                await timelineService.createEvent({
                    title: title.trim(),
                    description: description.trim(),
                    date: new Date(selectedDate).toISOString(),
                    tags: tagArray,
                    notes: description.trim(),
                    category: 'personal',
                });
                
                // Refresh store with all events
                const allEvents = await timelineService.getEvents();
                const storeEvents = allEvents.map((event: any) => ({
                    eventId: event._id || event.id,
                    type: 'note' as const,
                    title: event.title,
                    description: event.description,
                    timestamp: new Date(event.date).getTime(),
                    day: new Date(event.date).toISOString().split('T')[0],
                    sourceModule: 'Notes',
                    metadata: {
                        category: event.category,
                        tags: event.tags || [],
                        value: event.notes,
                    },
                    importance: 'medium' as const,
                    isHighlighted: false,
                    isEncrypted: false,
                    linkedId: event._id || event.id,
                    reminderIds: event.reminders || [],
                    createdAt: event.createdAt || new Date().toISOString(),
                    updatedAt: event.updatedAt || new Date().toISOString(),
                }));
                useTimelineStore.getState().setEvents(storeEvents);
                
                setDialogTitle('Success');
                setDialogMessage('Note created ✓');
                setDialogType('success');
                setDialogVisible(true);
            } else {
                // Offline: Queue for sync
                console.log('[AddNoteModal] OFFLINE PATH - Queuing note for sync');
                await addEventOffline({
                    title: title.trim(),
                    date: new Date(selectedDate).toISOString(),
                    category: 'personal',
                });
                
                setDialogTitle('Success');
                setDialogMessage('Note queued for sync ✓');
                setDialogType('success');
                setDialogVisible(true);
            }
            
            setTitle('');
            setDescription('');
            setSelectedImportance('medium');
            setTags('');
        } catch (error: any) {
            console.error('[AddNoteModal] handleAddNote error:', error);
            setDialogTitle('Error');
            setDialogMessage(error.message || 'Failed to add note');
            setDialogType('error');
            setDialogVisible(true);
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose}>
                        <Text style={styles.closeButton}>✕</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>add note</Text>
                    <TouchableOpacity
                        onPress={handleAddNote}
                        disabled={!title.trim()}
                    >
                        <Text
                            style={[
                                styles.saveButton,
                                !title.trim() && styles.saveButtonDisabled,
                            ]}
                        >
                            save
                        </Text>
                    </TouchableOpacity>
                </View>

                <ScrollView
                    style={styles.content}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Date Display */}
                    <View style={styles.dateInfo}>
                        <View style={styles.dateLabelContainer}>
                            <Calendar size={14} color={COLORS.primary} strokeWidth={2} />
                            <Text style={styles.dateLabel}>
                                {new Date(selectedDate).toLocaleDateString('en-US', {
                                    weekday: 'long',
                                    month: 'short',
                                    day: 'numeric',
                                })}
                            </Text>
                        </View>
                    </View>

                    {/* Title Input */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>title *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="what happened?"
                            placeholderTextColor={`${COLORS.textSecondary}66`}
                            value={title}
                            onChangeText={setTitle}
                            multiline
                            maxLength={100}
                        />
                        <Text style={styles.charCount}>
                            {String(title.length)}/100
                        </Text>
                    </View>

                    {/* Description Input */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>description</Text>
                        <TextInput
                            style={[styles.input, styles.descriptionInput]}
                            placeholder="add more details..."
                            placeholderTextColor={`${COLORS.textSecondary}66`}
                            value={description}
                            onChangeText={setDescription}
                            multiline
                            maxLength={500}
                        />
                        <Text style={styles.charCount}>
                            {String(description.length)}/500
                        </Text>
                    </View>

                    {/* Importance Level */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>importance</Text>
                        <View style={styles.importanceGrid}>
                            {importanceLevels.map((level) => (
                                <TouchableOpacity
                                    key={level}
                                    style={[
                                        styles.importanceButton,
                                        selectedImportance === level &&
                                        styles.importanceButtonActive,
                                    ]}
                                    onPress={() => setSelectedImportance(level)}
                                >
                                    <View
                                        style={{
                                            width: 20,
                                            height: 20,
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                        }}
                                    >
                                        {level === 'low' && <FileText size={16} color={selectedImportance === level ? importanceColors[level] : COLORS.textSecondary} strokeWidth={2} />}
                                        {level === 'medium' && <AlertCircle size={16} color={selectedImportance === level ? importanceColors[level] : COLORS.textSecondary} strokeWidth={2} />}
                                        {level === 'high' && <Zap size={16} color={selectedImportance === level ? importanceColors[level] : COLORS.textSecondary} strokeWidth={2} />}
                                        {level === 'critical' && <Star size={16} color={selectedImportance === level ? importanceColors[level] : COLORS.textSecondary} strokeWidth={2} />}
                                    </View>
                                    <Text
                                        style={[
                                            styles.importanceLabel,
                                            {
                                                color:
                                                    selectedImportance === level
                                                        ? COLORS.text
                                                        : COLORS.textSecondary,
                                            },
                                        ]}
                                    >
                                        {level}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Tags Input */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>tags (comma separated)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. work, important, personal"
                            placeholderTextColor={`${COLORS.textSecondary}66`}
                            value={tags}
                            onChangeText={setTags}
                            maxLength={200}
                        />
                        {tags.length > 0 && (
                            <View style={styles.tagsPreview}>
                                {tags
                                    .split(',')
                                    .map((tag) => tag.trim())
                                    .filter((t) => t.length > 0)
                                    .map((tag, idx) => (
                                        <View key={idx} style={styles.tag}>
                                            <Text style={styles.tagText}>#{tag}</Text>
                                        </View>
                                    ))}
                            </View>
                        )}
                    </View>

                    {/* Additional Info */}
                    <View style={styles.infoBox}>
                        <Text style={styles.infoText}>
                            💡 This note will be added to your timeline and can be set with reminders.
                        </Text>
                    </View>
                </ScrollView>
            </View>

            {/* Dialog */}
            <Dialog
                visible={dialogVisible}
                title={dialogTitle}
                message={dialogMessage}
                type={dialogType as any}
                onClose={() => {
                    setDialogVisible(false);
                    onClose();
                }}
            />
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.bg,
        paddingTop: 30,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: `${COLORS.primary}33`,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
        fontFamily: 'Courier New',
    },
    closeButton: {
        fontSize: 20,
        color: COLORS.textSecondary,
        fontWeight: 'bold',
        width: 40,
        textAlign: 'left',
    },
    saveButton: {
        fontSize: 14,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        width: 40,
        textAlign: 'right',
    },
    saveButtonDisabled: {
        color: `${COLORS.textSecondary}66`,
    },
    content: {
        flex: 1,
        paddingHorizontal: 15,
        paddingVertical: 15,
    },
    dateInfo: {
        paddingHorizontal: 15,
        paddingVertical: 12,
        backgroundColor: `${COLORS.primary}11`,
        borderRadius: 8,
        marginBottom: 20,
        borderLeftWidth: 3,
        borderLeftColor: COLORS.primary,
    },
    dateLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
    },
    dateLabelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.text,
        fontFamily: 'Courier New',
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    input: {
        backgroundColor: COLORS.input,
        borderWidth: 1,
        borderColor: `${COLORS.primary}33`,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        color: COLORS.text,
        fontFamily: 'Courier New',
        fontSize: 13,
        minHeight: 40,
    },
    descriptionInput: {
        minHeight: 100,
        textAlignVertical: 'top',
    },
    charCount: {
        fontSize: 10,
        color: `${COLORS.textSecondary}66`,
        fontFamily: 'Courier New',
        marginTop: 4,
        textAlign: 'right',
    },
    importanceGrid: {
        flexDirection: 'row',
        gap: 10,
    },
    importanceButton: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 8,
        borderWidth: 2,
        borderColor: `${COLORS.primary}33`,
        borderRadius: 8,
        alignItems: 'center',
        backgroundColor: `${COLORS.primary}08`,
    },
    importanceButtonActive: {
        borderColor: COLORS.primary,
        backgroundColor: `${COLORS.primary}22`,
    },
    importanceEmoji: {
        fontSize: 20,
        marginBottom: 4,
    },
    importanceLabel: {
        fontSize: 10,
        fontWeight: '600',
        fontFamily: 'Courier New',
        textTransform: 'capitalize',
    },
    tagsPreview: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 10,
    },
    tag: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 6,
        backgroundColor: `${COLORS.primary}22`,
        borderWidth: 1,
        borderColor: `${COLORS.primary}66`,
    },
    tagText: {
        fontSize: 11,
        color: COLORS.primary,
        fontFamily: 'Courier New',
        fontWeight: '600',
    },
    infoBox: {
        backgroundColor: `${COLORS.primary}11`,
        borderWidth: 1,
        borderColor: `${COLORS.primary}33`,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 20,
    },
    infoText: {
        fontSize: 12,
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
        lineHeight: 16,
    },
});

export default AddNoteModal;
