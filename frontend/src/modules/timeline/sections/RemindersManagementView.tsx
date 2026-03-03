import React, { useMemo, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    FlatList,
} from 'react-native';
import { useTimelineStore } from '../store';
import { TimelineReminder } from '../types';
import { Bell, Trash2, Edit2, Clock, Calendar, RotateCcw, Check } from 'lucide-react-native';
import { Dialog } from './modals';

const COLORS = {
    bg: '#030303',
    bgLight: 'rgba(255, 255, 255, 0.03)',
    border: 'rgba(168, 85, 247, 0.1)',
    text: '#ffffff',
    textMuted: '#9ca3af',
    primary: '#a855f7',
    primaryGlow: 'rgba(168, 85, 247, 0.2)',
    task: '#10b981',
    expense: '#ef4444',
    health: '#ec4899',
    success: '#10b981',
    error: '#ef4444',
};

const frequencyConfig: Record<string, { label: string; icon: React.ReactNode }> = {
    once: { label: 'One-time', icon: <Clock size={14} color={COLORS.primary} strokeWidth={2} /> },
    daily: { label: 'Daily', icon: <Calendar size={14} color={COLORS.primary} strokeWidth={2} /> },
    weekly: { label: 'Weekly', icon: <Calendar size={14} color={COLORS.primary} strokeWidth={2} /> },
    monthly: { label: 'Monthly', icon: <Calendar size={14} color={COLORS.primary} strokeWidth={2} /> },
};

export function RemindersManagementView() {
    const reminders = useTimelineStore((state) => state.reminders);
    const events = useTimelineStore((state) => state.events);
    const deleteReminder = useTimelineStore((state) => state.deleteReminder);
    
    const [filter, setFilter] = useState<'all' | 'today' | 'upcoming' | 'overdue'>('all');
    const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
    const [selectedReminderId, setSelectedReminderId] = useState<string | null>(null);
    const [selectedEventTitle, setSelectedEventTitle] = useState<string | null>(null);

    const allReminders = useMemo(() => reminders.filter((r) => r.isActive), [reminders]);

    const getEventTitle = (eventId: string) => {
        const event = events.find((e) => e.eventId === eventId);
        return event?.title || 'Deleted Event';
    };

    const formatTime = (timestamp: number) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    };

    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === tomorrow.toDateString()) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        }
    };

    const isReminderOverdue = (reminderTime: number) => {
        return reminderTime < Date.now();
    };

    const isReminderToday = (reminderTime: number) => {
        const today = new Date().toDateString();
        const reminderDateObj = new Date(reminderTime).toDateString();
        return today === reminderDateObj;
    };

    const isReminderUpcoming = (reminderTime: number) => {
        const reminderDateObj = new Date(reminderTime);
        const today = new Date();
        return (
            reminderDateObj > today &&
            reminderDateObj <= new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
        );
    };

    const filteredReminders = useMemo(() => {
        return allReminders.filter((reminder) => {
            switch (filter) {
                case 'today':
                    return isReminderToday(reminder.reminderTime);
                case 'upcoming':
                    return isReminderUpcoming(reminder.reminderTime);
                case 'overdue':
                    return isReminderOverdue(reminder.reminderTime);
                default:
                    return true;
            }
        });
    }, [allReminders, filter]);

    const handleDeleteReminder = (reminderId: string, eventTitle: string) => {
        setSelectedReminderId(reminderId);
        setSelectedEventTitle(eventTitle);
        setDeleteDialogVisible(true);
    };

    const confirmDelete = () => {
        if (selectedReminderId) {
            deleteReminder(selectedReminderId);
            setDeleteDialogVisible(false);
            setSelectedReminderId(null);
            setSelectedEventTitle(null);
        }
    };

    const cancelDelete = () => {
        setDeleteDialogVisible(false);
        setSelectedReminderId(null);
        setSelectedEventTitle(null);
    };

    const renderReminderItem = ({ item: reminder }: { item: TimelineReminder }) => {
        const eventTitle = getEventTitle(reminder.eventId);
        const isOverdue = isReminderOverdue(reminder.reminderTime);
        const status = isOverdue ? 'overdue' : 'active';

        return (
            <View style={[styles.reminderCard, isOverdue && styles.reminderCardOverdue]}>
                <View style={styles.reminderHeader}>
                    <View style={[styles.statusBadge, isOverdue && styles.statusBadgeOverdue]}>
                        <View
                            style={[
                                styles.statusDot,
                                isOverdue ? { backgroundColor: COLORS.error } : { backgroundColor: COLORS.success },
                            ]}
                        />
                        <Text style={styles.statusText}>{isOverdue ? 'Overdue' : 'Active'}</Text>
                    </View>
                    <View style={styles.frequencyBadge}>
                        {frequencyConfig[reminder.frequency]?.icon}
                        <Text style={styles.frequencyText}>{frequencyConfig[reminder.frequency]?.label}</Text>
                    </View>
                </View>

                <View style={styles.reminderContent}>
                    <View style={styles.eventInfo}>
                        <Text style={styles.eventTitle} numberOfLines={2}>
                            {eventTitle}
                        </Text>
                        <View style={styles.reminderMeta}>
                            <View style={styles.metaItem}>
                                <Calendar size={12} color={COLORS.textMuted} strokeWidth={2} />
                                <Text style={styles.metaText}>{formatDate(reminder.reminderTime)}</Text>
                            </View>
                            <View style={styles.metaItem}>
                                <Clock size={12} color={COLORS.textMuted} strokeWidth={2} />
                                <Text style={styles.metaText}>{formatTime(reminder.reminderTime)}</Text>
                            </View>
                            {reminder.frequency !== 'once' && (
                                <View style={styles.metaItem}>
                                    <RotateCcw size={12} color={COLORS.textMuted} strokeWidth={2} />
                                    <Text style={styles.metaText}>{reminder.frequency}</Text>
                                </View>
                            )}
                        </View>
                    </View>

                    <View style={styles.actions}>
                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={() => handleDeleteReminder(reminder.reminderId, eventTitle)}
                        >
                            <Trash2 size={16} color={COLORS.error} strokeWidth={2} />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    };

    const statsCards = useMemo(() => {
        const today = allReminders.filter((r) => isReminderToday(r.reminderTime));
        const upcoming = allReminders.filter((r) => isReminderUpcoming(r.reminderTime));
        const overdue = allReminders.filter((r) => isReminderOverdue(r.reminderTime));

        return { today, upcoming, overdue };
    }, [allReminders]);

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.titleContainer}>
                        <Bell size={24} color={COLORS.primary} strokeWidth={2} />
                        <View>
                            <Text style={styles.title}>Reminders</Text>
                            <Text style={styles.subtitle}>manage all your reminders</Text>
                        </View>
                    </View>
                </View>

                {/* Stats */}
                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>{statsCards.today.length}</Text>
                        <Text style={styles.statLabel}>Today</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statValue}>{statsCards.upcoming.length}</Text>
                        <Text style={styles.statLabel}>Upcoming</Text>
                    </View>
                    <View style={[styles.statCard, statsCards.overdue.length > 0 && styles.statCardWarning]}>
                        <Text style={[styles.statValue, statsCards.overdue.length > 0 && styles.statValueWarning]}>
                            {statsCards.overdue.length}
                        </Text>
                        <Text style={styles.statLabel}>Overdue</Text>
                    </View>
                </View>

                {/* Filter Tabs */}
                <View style={styles.filterContainer}>
                    {(['all', 'today', 'upcoming', 'overdue'] as const).map((filterOption) => (
                        <TouchableOpacity
                            key={filterOption}
                            style={[styles.filterTab, filter === filterOption && styles.filterTabActive]}
                            onPress={() => setFilter(filterOption)}
                        >
                            <Text
                                style={[
                                    styles.filterTabText,
                                    filter === filterOption && styles.filterTabTextActive,
                                ]}
                            >
                                {filterOption.charAt(0).toUpperCase() + filterOption.slice(1)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Reminders List */}
                {filteredReminders.length > 0 ? (
                    <FlatList
                        scrollEnabled={false}
                        data={filteredReminders}
                        renderItem={renderReminderItem}
                        keyExtractor={(item) => item.reminderId}
                        contentContainerStyle={styles.listContent}
                    />
                ) : (
                    <View style={styles.emptyState}>
                        <Bell size={48} color={COLORS.textMuted} strokeWidth={1} />
                        <Text style={styles.emptyStateText}>
                            {filter === 'all'
                                ? 'No reminders yet'
                                : `No ${filter} reminders`}
                        </Text>
                        <Text style={styles.emptyStateSubtext}>
                            Set a reminder from the dashboard to get started
                        </Text>
                    </View>
                )}

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Delete Confirmation Dialog */}
            <Dialog
                visible={deleteDialogVisible}
                title="Delete Reminder"
                message={`Remove reminder for "${selectedEventTitle}"?`}
                type="error"
                onConfirm={confirmDelete}
                onClose={cancelDelete}
                confirmText="Delete"
                showConfirmButton={true}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },
    header: {
        paddingHorizontal: 16,
        paddingVertical: 20,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
        fontFamily: 'Courier New',
        letterSpacing: 0.5,
    },
    subtitle: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
        marginTop: 2,
    },
    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 16,
        gap: 10,
    },
    statCard: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 10,
        backgroundColor: COLORS.bgLight,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statCardWarning: {
        borderColor: `${COLORS.error}44`,
        backgroundColor: `${COLORS.error}11`,
    },
    statValue: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
    },
    statValueWarning: {
        color: COLORS.error,
    },
    statLabel: {
        fontSize: 10,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        fontWeight: '600',
        marginTop: 4,
        textTransform: 'uppercase',
        letterSpacing: 0.3,
    },
    filterContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
    },
    filterTab: {
        flex: 1,
        paddingVertical: 8,
        paddingHorizontal: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
    },
    filterTabActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    filterTabText: {
        fontSize: 10,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        fontWeight: '600',
        letterSpacing: 0.3,
    },
    filterTabTextActive: {
        color: COLORS.bg,
        fontWeight: '700',
    },
    listContent: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 12,
    },
    reminderCard: {
        backgroundColor: COLORS.bgLight,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        overflow: 'hidden',
        paddingHorizontal: 14,
        paddingVertical: 12,
    },
    reminderCardOverdue: {
        borderColor: `${COLORS.error}44`,
        backgroundColor: `${COLORS.error}08`,
    },
    reminderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
        gap: 8,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingVertical: 4,
        paddingHorizontal: 8,
        backgroundColor: `${COLORS.success}11`,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: `${COLORS.success}33`,
    },
    statusBadgeOverdue: {
        backgroundColor: `${COLORS.error}11`,
        borderColor: `${COLORS.error}33`,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    statusText: {
        fontSize: 9,
        fontWeight: '600',
        color: COLORS.success,
        fontFamily: 'Courier New',
        textTransform: 'uppercase',
        letterSpacing: 0.2,
    },
    frequencyBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingVertical: 4,
        paddingHorizontal: 8,
        backgroundColor: `${COLORS.primary}11`,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: `${COLORS.primary}33`,
    },
    frequencyText: {
        fontSize: 9,
        fontWeight: '600',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        textTransform: 'uppercase',
        letterSpacing: 0.2,
    },
    reminderContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    eventInfo: {
        flex: 1,
    },
    eventTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
        marginBottom: 6,
    },
    reminderMeta: {
        flexDirection: 'row',
        gap: 10,
        flexWrap: 'wrap',
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingVertical: 3,
        paddingHorizontal: 6,
        backgroundColor: `${COLORS.primary}08`,
        borderRadius: 4,
    },
    metaText: {
        fontSize: 9,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        fontWeight: '500',
    },
    actions: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
    },
    actionButton: {
        width: 36,
        height: 36,
        borderRadius: 8,
        backgroundColor: `${COLORS.error}11`,
        borderWidth: 1,
        borderColor: `${COLORS.error}33`,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 20,
    },
    emptyStateText: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
        marginTop: 16,
        textAlign: 'center',
    },
    emptyStateSubtext: {
        fontSize: 12,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        marginTop: 8,
        textAlign: 'center',
        letterSpacing: 0.2,
    },
});
