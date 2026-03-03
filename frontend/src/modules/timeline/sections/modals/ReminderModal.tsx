import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { Bell, Clock, Calendar, AlertCircle, Trash2, CheckCircle, X, Star } from 'lucide-react-native';
import { useTimelineStore } from '../../store';
import { ReminderFrequency } from '../../types';
import { Dialog } from './DialogComponent';
import { timelineService } from '../../../../services/timeline.service';
import { useSync } from '../../../../hooks/useSync';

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

interface ReminderModalProps {
    visible: boolean;
    onClose: () => void;
    selectedDate: string;
}

const REMINDER_TIMES = [
    { label: '9:00 AM', hour: 9, minute: 0 },
    { label: '12:00 PM', hour: 12, minute: 0 },
    { label: '3:00 PM', hour: 15, minute: 0 },
    { label: '6:00 PM', hour: 18, minute: 0 },
    { label: '9:00 PM', hour: 21, minute: 0 },
];

const REMINDER_FREQUENCIES: ReminderFrequency[] = ['once', 'daily', 'weekly', 'monthly'];

export function ReminderModal({ visible, onClose, selectedDate }: ReminderModalProps) {
    const { events, addReminder, reminders, deleteReminder, getRemindersByDay } = useTimelineStore();
    const { isOnline } = useSync();

    const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
    const [selectedTimeLabel, setSelectedTimeLabel] = useState<string>(REMINDER_TIMES[0].label);
    const [selectedTime, setSelectedTime] = useState<{ hour: number; minute: number }>(
        REMINDER_TIMES[0]
    );
    const [selectedFrequency, setSelectedFrequency] = useState<ReminderFrequency>('once');
    const [dialogVisible, setDialogVisible] = useState(false);
    const [dialogTitle, setDialogTitle] = useState('');
    const [dialogMessage, setDialogMessage] = useState('');
    const [dialogType, setDialogType] = useState<'success' | 'error'>('success');

    const dayEvents = events.filter((e) => e.day === selectedDate);
    const dayReminders = getRemindersByDay(selectedDate);

    const handleDeleteReminder = (reminderId: string) => {
        deleteReminder(reminderId);
    };

    const getEventTitle = (eventId: string) => {
        return events.find((e) => e.eventId === eventId)?.title || 'Unknown Event';
    };

    const formatReminderTime = (timestamp: number) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
    };

    const showDialog = (message: string, type: 'success' | 'error' = 'success', title?: string) => {
        setDialogMessage(message);
        setDialogType(type);
        setDialogTitle(title || (type === 'success' ? 'Success' : 'Error'));
        setDialogVisible(true);
    };

    const handleAddReminder = async () => {
        if (!selectedEventId) {
            showDialog('Please select an event', 'error');
            return;
        }

        try {
            console.log('[ReminderModal] handleAddReminder called - isOnline:', isOnline);
            
            const date = new Date(selectedDate);
            date.setHours(selectedTime.hour, selectedTime.minute, 0, 0);
            const reminderTime = date.getTime();

            if (isOnline) {
                // Online: Create via API
                console.log('[ReminderModal] ONLINE PATH - Creating reminder via API');
                await timelineService.createReminder({
                    title: `Reminder for ${getEventTitle(selectedEventId)}`,
                    reminderTime: date.toISOString(),
                    reminderType: selectedFrequency,
                    priority: 'medium',
                    eventId: selectedEventId,
                });
                
                showDialog(
                    `Reminder set for ${selectedTimeLabel} (${selectedFrequency})`,
                    'success'
                );
            } else {
                // Offline: Use store
                console.log('[ReminderModal] OFFLINE PATH - Adding reminder to store');
                addReminder(selectedEventId, reminderTime, selectedFrequency);
                
                showDialog(
                    `Reminder queued for ${selectedTimeLabel} (${selectedFrequency})`,
                    'success'
                );
            }

            setSelectedEventId(null);
            setSelectedTime(REMINDER_TIMES[0]);
            setSelectedFrequency('once');
        } catch (error: any) {
            console.error('[ReminderModal] handleAddReminder error:', error);
            showDialog(error.message || 'Failed to set reminder', 'error');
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
                    <Text style={styles.headerTitle}>set reminder</Text>
                    <TouchableOpacity
                        onPress={handleAddReminder}
                        disabled={!selectedEventId}
                    >
                        <Text
                            style={[
                                styles.saveButton,
                                !selectedEventId && styles.saveButtonDisabled,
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

                    {/* Select Event */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>select event</Text>
                        {dayEvents.length > 0 ? (
                            <View style={styles.eventsList}>
                                {dayEvents.map((event) => (
                                    <TouchableOpacity
                                        key={event.eventId}
                                        style={[
                                            styles.eventOption,
                                            selectedEventId === event.eventId &&
                                            styles.eventOptionSelected,
                                        ]}
                                        onPress={() => setSelectedEventId(event.eventId)}
                                    >
                                        <View style={styles.eventCheckbox}>
                                            {selectedEventId === event.eventId && (
                                                <Text style={styles.checkmark}>✓</Text>
                                            )}
                                        </View>
                                        <View style={styles.eventInfo}>
                                            <Text style={styles.eventTitle}>
                                                {event.title}
                                            </Text>
                                            <Text style={styles.eventType}>
                                                {event.type} • {event.sourceModule}
                                            </Text>
                                        </View>
                                        {event.isHighlighted && (
                                            <Star size={14} color="#fbbf24" fill="#fbbf24" strokeWidth={2} />
                                        )}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        ) : (
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyStateText}>
                                    no events on this date
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Select Time */}
                    {selectedEventId && (
                        <>
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>reminder time</Text>
                                <View style={styles.timeGrid}>
                                    {REMINDER_TIMES.map((time, idx) => (
                                        <TouchableOpacity
                                            key={idx}
                                            style={[
                                                styles.timeButton,
                                                selectedTime.hour === time.hour &&
                                                selectedTime.minute === time.minute &&
                                                styles.timeButtonActive,
                                            ]}
                                            onPress={() => {
                                                setSelectedTime(time);
                                                setSelectedTimeLabel(time.label);
                                            }}
                                        >
                                            <Text
                                                style={[
                                                    styles.timeButtonText,
                                                    selectedTime.hour === time.hour &&
                                                    selectedTime.minute === time.minute &&
                                                    styles.timeButtonTextActive,
                                                ]}
                                            >
                                                {time.label}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            {/* Select Frequency */}
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>frequency</Text>
                                <View style={styles.frequencyGrid}>
                                    {REMINDER_FREQUENCIES.map((freq) => (
                                        <TouchableOpacity
                                            key={freq}
                                            style={[
                                                styles.frequencyButton,
                                                selectedFrequency === freq &&
                                                styles.frequencyButtonActive,
                                            ]}
                                            onPress={() => setSelectedFrequency(freq)}
                                        >
                                            <View style={styles.frequencyIconContainer}>
                                                {freq === 'once' && <AlertCircle size={14} color={selectedFrequency === freq ? COLORS.primary : COLORS.text} strokeWidth={2} />}
                                                {freq === 'daily' && <Calendar size={14} color={selectedFrequency === freq ? COLORS.primary : COLORS.text} strokeWidth={2} />}
                                                {freq === 'weekly' && <Calendar size={14} color={selectedFrequency === freq ? COLORS.primary : COLORS.text} strokeWidth={2} />}
                                                {freq === 'monthly' && <Calendar size={14} color={selectedFrequency === freq ? COLORS.primary : COLORS.text} strokeWidth={2} />}
                                            </View>
                                            <Text
                                                style={[
                                                    styles.frequencyButtonText,
                                                    selectedFrequency === freq &&
                                                    styles.frequencyButtonTextActive,
                                                ]}
                                            >
                                                {freq}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            {/* Reminder Preview */}
                            <View style={styles.previewBox}>
                                <Text style={styles.previewTitle}>reminder preview</Text>
                                <View style={styles.previewTextContainer}>
                                    <Bell size={14} color={COLORS.primary} strokeWidth={2} />
                                    <Text style={styles.previewText}>
                                        You'll be reminded at{' '}
                                        <Text style={styles.previewHighlight}>
                                            {selectedTimeLabel}
                                        </Text>
                                    </Text>
                                </View>
                                <View style={styles.previewTextContainer}>
                                    <Clock size={14} color={COLORS.primary} strokeWidth={2} />
                                    <Text style={styles.previewText}>
                                        Frequency:{' '}
                                        <Text style={styles.previewHighlight}>
                                            {selectedFrequency}
                                        </Text>
                                    </Text>
                                </View>
                            </View>
                        </>
                    )}

                    {/* Active Reminders for This Day */}
                    {dayReminders.length > 0 && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>active reminders ({dayReminders.length})</Text>
                            {dayReminders.map((reminder) => (
                                <View key={reminder.reminderId} style={styles.reminderItem}>
                                    <View style={styles.reminderInfo}>
                                        <View style={styles.reminderEventContainer}>
                                            <Bell size={14} color={COLORS.primary} strokeWidth={2} />
                                            <Text style={styles.reminderEvent}>
                                                {getEventTitle(reminder.eventId)}
                                            </Text>
                                        </View>
                                        <Text style={styles.reminderMeta}>
                                            {formatReminderTime(reminder.reminderTime)} • {reminder.frequency}
                                        </Text>
                                    </View>
                                    <TouchableOpacity 
                                        style={styles.removeButton}
                                        onPress={() => handleDeleteReminder(reminder.reminderId)}
                                    >
                                        <Text style={styles.removeButtonText}>✕</Text>
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </View>
                    )}
                </ScrollView>
            </View>
            
            <Dialog
                visible={dialogVisible}
                onClose={() => {
                    setDialogVisible(false);
                    onClose();
                }}
                title={dialogTitle}
                message={dialogMessage}
                type={dialogType}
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
    },
    dateLabelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    dateLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
    },
    frequencyIconContainer: {
        width: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 4,
    },
    previewTextContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        marginBottom: 8,
    },
    reminderEventContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.text,
        fontFamily: 'Courier New',
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    eventsList: {
        gap: 8,
    },
    eventOption: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: `${COLORS.primary}33`,
        backgroundColor: `${COLORS.primary}08`,
    },
    eventOptionSelected: {
        borderColor: COLORS.primary,
        backgroundColor: `${COLORS.primary}22`,
    },
    eventCheckbox: {
        width: 24,
        height: 24,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    checkmark: {
        color: COLORS.primary,
        fontWeight: 'bold',
        fontSize: 14,
    },
    eventInfo: {
        flex: 1,
    },
    eventTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 2,
    },
    eventType: {
        fontSize: 10,
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
        textTransform: 'capitalize',
    },
    eventHighlight: {
        fontSize: 16,
    },
    emptyState: {
        paddingHorizontal: 15,
        paddingVertical: 20,
        alignItems: 'center',
    },
    emptyStateText: {
        fontSize: 13,
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
    },
    timeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    timeButton: {
        flex: 0.45,
        paddingVertical: 12,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: `${COLORS.primary}33`,
        backgroundColor: `${COLORS.primary}08`,
        alignItems: 'center',
    },
    timeButtonActive: {
        borderColor: COLORS.primary,
        backgroundColor: `${COLORS.primary}22`,
    },
    timeButtonText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
    },
    timeButtonTextActive: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    frequencyGrid: {
        flexDirection: 'row',
        gap: 8,
    },
    frequencyButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: `${COLORS.primary}33`,
        backgroundColor: `${COLORS.primary}08`,
        alignItems: 'center',
    },
    frequencyButtonActive: {
        borderColor: COLORS.primary,
        backgroundColor: `${COLORS.primary}22`,
    },
    frequencyButtonText: {
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
        textAlign: 'center',
    },
    frequencyButtonTextActive: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    previewBox: {
        backgroundColor: `${COLORS.primary}11`,
        borderWidth: 1,
        borderColor: `${COLORS.primary}33`,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        marginBottom: 20,
    },
    previewTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
        textTransform: 'uppercase',
        marginBottom: 8,
        letterSpacing: 0.5,
    },
    previewText: {
        fontSize: 12,
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
        lineHeight: 16,
        marginBottom: 4,
    },
    previewHighlight: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    reminderItem: {
        backgroundColor: `${COLORS.primary}11`,
        borderWidth: 1,
        borderColor: `${COLORS.primary}33`,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        marginBottom: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    reminderInfo: {
        flex: 1,
    },
    reminderEvent: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 2,
        fontFamily: 'Courier New',
    },
    reminderMeta: {
        fontSize: 10,
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
    },
    removeButton: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: COLORS.error,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 8,
    },
    removeButtonText: {
        color: COLORS.text,
        fontWeight: '700',
        fontSize: 12,
    },
});

export default ReminderModal;
