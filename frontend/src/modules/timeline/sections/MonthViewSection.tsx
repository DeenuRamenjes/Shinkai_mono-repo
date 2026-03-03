import React, { useMemo, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { FileText, CheckCircle2, RotateCcw, CreditCard, Heart, Star, Lock, Edit2, Trash2, BarChart3, Calendar, Bell } from 'lucide-react-native';
import { useTimelineStore } from '../store';
import { Dialog } from './modals';

const COLORS = {
    bg: '#030303',
    bgLight: 'rgba(255, 255, 255, 0.03)',
    border: 'rgba(168, 85, 247, 0.1)',
    text: '#ffffff',
    textMuted: '#9ca3af',
    primary: '#a855f7',
    primaryGlow: 'rgba(168, 85, 247, 0.2)',
    expense: '#ef4444',
};

export function MonthViewSection() {
    const { selectedMonth, getMonthSummary, setSelectedDay, setCurrentView, getRemindersByDay, deleteEvent } = useTimelineStore();
    const [selectedEventForEdit, setSelectedEventForEdit] = useState<string | null>(null);
    const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
    const [selectedDeleteId, setSelectedDeleteId] = useState<string | null>(null);
    const [selectedDeleteTitle, setSelectedDeleteTitle] = useState<string | null>(null);

    const monthSummary = useMemo(() => {
        return selectedMonth ? getMonthSummary(selectedMonth) : null;
    }, [selectedMonth, getMonthSummary]);

    if (!monthSummary) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.content}>
                    <Text style={styles.errorText}>select a month to view</Text>
                </View>
            </SafeAreaView>
        );
    }

    const formatMonth = (monthStr: string | undefined): string => {
        if (!monthStr) return 'Invalid Date';
        const date = new Date(`${monthStr}-01`);
        return date.toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric',
        });
    };

    const handleDeleteEvent = (eventId: string, title: string) => {
        setSelectedDeleteId(eventId);
        setSelectedDeleteTitle(title);
        setDeleteDialogVisible(true);
    };

    const confirmDelete = () => {
        if (selectedDeleteId) {
            deleteEvent(selectedDeleteId);
            setDeleteDialogVisible(false);
            setSelectedDeleteId(null);
            setSelectedDeleteTitle(null);
        }
    };

    const cancelDelete = () => {
        setDeleteDialogVisible(false);
        setSelectedDeleteId(null);
        setSelectedDeleteTitle(null);
    };

    // Get calendar grid
    const date = new Date(`${selectedMonth}-01`);
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const calendarDays = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
        calendarDays.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
        calendarDays.push(i);
    }

    const getEventColor = (type: string): string => {
        const colorMap: Record<string, string> = {
            note: '#3b82f6',
            task: '#10b981',
            habit: '#f59e0b',
            expense: '#ef4444',
            health: '#ec4899',
            memory: '#fbbf24',
            vault: '#8b5cf6',
        };
        return colorMap[type] || COLORS.primary;
    };

    const getDayEvents = (dayStr: string) => {
        // Get actual event objects for the day, not just count
        const dayEvents = monthSummary.highlights.filter((e) => e.day === dayStr);
        return dayEvents.slice(0, 3); // Show max 3 events on calendar
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setCurrentView('timeline')}>
                        <Text style={styles.backButton}>← back</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>{"// month view"}</Text>
                    <Text style={styles.monthLabel}>{formatMonth(selectedMonth)}</Text>
                </View>

                {/* Summary */}
                <View style={styles.summaryContainer}>
                    <View style={styles.card}>
                        <View style={styles.cardLabelContainer}>
                            <BarChart3 size={14} color={COLORS.text} strokeWidth={2} />
                            <Text style={styles.cardLabel}>events</Text>
                        </View>
                        <Text style={[styles.cardValue, { color: COLORS.primary }]}>
                            {String(monthSummary.totalEvents)}
                        </Text>
                    </View>

                    {monthSummary.totalExpenses && monthSummary.totalExpenses > 0 && (
                        <View style={styles.card}>
                            <Text style={styles.cardLabel}>💰 total</Text>
                            <Text style={[styles.cardValue, { color: COLORS.expense }]}>
                                ${String(monthSummary.totalExpenses.toFixed(2))}
                            </Text>
                        </View>
                    )}

                    <View style={styles.card}>
                        <View style={styles.cardLabelContainer}>
                            <Star size={14} color={COLORS.text} strokeWidth={2} />
                            <Text style={styles.cardLabel}>highlighted</Text>
                        </View>
                        <Text style={[styles.cardValue, { color: COLORS.primary }]}>
                            {String(monthSummary.highlights.length)}
                        </Text>
                    </View>
                </View>

                {/* Calendar Grid - Google Calendar Style */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{"→ calendar"}</Text>
                    <View style={styles.calendarContainer}>
                        {/* Days header */}
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                            <View key={day} style={styles.dayHeader}>
                                <Text style={styles.dayHeaderText}>{day}</Text>
                            </View>
                        ))}

                        {/* Calendar days with event pills */}
                        {calendarDays.map((day, idx) => {
                            if (!day) {
                                return <View key={`empty-${idx}`} style={styles.emptyDay} />;
                            }

                            const dayStr = `${selectedMonth}-${String(day).padStart(2, '0')}`;
                            const dayEvents = getDayEvents(dayStr);
                            const eventCount = monthSummary.eventDensity[dayStr] || 0;
                            const hasReminders = getRemindersByDay(dayStr).length > 0;

                            return (
                                <TouchableOpacity
                                    key={day}
                                    style={styles.googleDayCell}
                                    onPress={() => {
                                        setSelectedDay(dayStr);
                                        setCurrentView('day');
                                    }}
                                >
                                    {/* Date number */}
                                    <Text style={styles.googleDayNumber}>{day}</Text>

                                    {/* Event pills */}
                                    <View style={styles.eventPillsContainer}>
                                        {dayEvents.map((event, eventIdx) => (
                                            <View
                                                key={event.eventId}
                                                style={[
                                                    styles.eventPill,
                                                    { backgroundColor: getEventColor(event.type) },
                                                ]}
                                            >
                                                <View style={styles.eventPillContent}>
                                                    {event.isHighlighted && <Star size={12} color="#fbbf24" fill="#fbbf24" strokeWidth={2} />}
                                                    <Text style={styles.eventPillText} numberOfLines={1}>{event.title}</Text>
                                                </View>
                                            </View>
                                        ))}
                                        {eventCount > 3 && (
                                            <Text style={styles.moreEventsText}>
                                                +{eventCount - 3} more
                                            </Text>
                                        )}
                                        {hasReminders && eventCount === 0 && (
                                            <View style={styles.reminderPill}>
                                                <Bell size={12} color={COLORS.primary} strokeWidth={2} />
                                                <Text style={styles.reminderPillText}>Reminder</Text>
                                            </View>
                                        )}
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                {/* Highlights */}
                {monthSummary.highlights.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{"→ highlighted events"}</Text>
                        {monthSummary.highlights.map((event, idx) => (
                            <View
                                key={event.eventId}
                                style={styles.highlightItem}
                            >
                                <TouchableOpacity
                                    style={styles.highlightContent}
                                    onPress={() => {
                                        setSelectedDay(event.day);
                                        setCurrentView('day');
                                    }}
                                >
                                    <Text style={styles.highlightIndex}>{`[${idx + 1}]`}</Text>
                                    <View style={styles.highlightContentInner}>
                                        <Text style={styles.highlightTitle}>{event.title}</Text>
                                        <Text style={styles.highlightDate}>{event.day}</Text>
                                    </View>
                                    <Star size={16} color="#fbbf24" fill="#fbbf24" strokeWidth={2} />
                                </TouchableOpacity>
                                <View style={styles.highlightActions}>
                                    <TouchableOpacity 
                                        style={styles.highlightActionButton}
                                        onPress={() => setSelectedEventForEdit(event.eventId)}
                                    >
                                        <Edit2 size={12} color={COLORS.text} strokeWidth={2} />
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                        style={[styles.highlightActionButton, styles.highlightDeleteButton]}
                                        onPress={() => handleDeleteEvent(event.eventId, event.title)}
                                    >
                                        <Trash2 size={12} color={COLORS.text} strokeWidth={2} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Delete Confirmation Dialog */}
            <Dialog
                visible={deleteDialogVisible}
                title="Delete Event"
                message={`Remove "${selectedDeleteTitle}"?`}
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
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorText: {
        fontSize: 14,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
    },
    header: {
        paddingHorizontal: 16,
        paddingVertical: 16,
    },
    backButton: {
        fontSize: 12,
        color: COLORS.primary,
        fontFamily: 'Courier New',
        fontWeight: '600',
        marginBottom: 8,
        letterSpacing: 0.3,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.text,
        fontFamily: 'Courier New',
        letterSpacing: 0.5,
        marginBottom: 6,
    },
    monthLabel: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    cardLabelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    eventPillContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        flex: 1,
    },
    summaryContainer: {
        paddingHorizontal: 16,
        marginBottom: 20,
        flexDirection: 'row',
        gap: 8,
    },
    card: {
        flex: 1,
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 10,
    },
    cardLabel: {
        fontSize: 8,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
        marginBottom: 4,
    },
    cardValue: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
    },
    section: {
        paddingHorizontal: 16,
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
        marginBottom: 12,
    },
    calendarContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 8,
    },
    dayHeader: {
        width: '14.28%',
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dayHeaderText: {
        fontSize: 9,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    emptyDay: {
        width: '14.28%',
        aspectRatio: 1.5,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
    },
    dayCell: {
        width: '14.28%',
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 4,
        position: 'relative',
    },
    // New Google Calendar style
    googleDayCell: {
        width: '14.28%',
        aspectRatio: 1.5,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
        padding: 4,
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
    },
    googleDayNumber: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
        marginBottom: 2,
    },
    eventPillsContainer: {
        width: '100%',
        flexDirection: 'column',
        gap: 2,
    },
    eventPill: {
        paddingVertical: 2,
        paddingHorizontal: 4,
        borderRadius: 2,
        justifyContent: 'center',
    },
    eventPillText: {
        fontSize: 8,
        fontWeight: '600',
        color: '#ffffff',
        fontFamily: 'Courier New',
    },
    moreEventsText: {
        fontSize: 7,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        fontWeight: '500',
        marginTop: 2,
    },
    reminderPill: {
        paddingVertical: 2,
        paddingHorizontal: 4,
        borderRadius: 2,
        backgroundColor: '#fbbf24',
    },
    reminderPillText: {
        fontSize: 8,
        fontWeight: '600',
        color: '#000',
        fontFamily: 'Courier New',
    },
    dayCellActive: {
        backgroundColor: COLORS.primaryGlow,
        borderWidth: 1,
        borderColor: COLORS.primary,
    },
    dayCellHighlighted: {
        backgroundColor: 'rgba(251, 191, 36, 0.1)',
        borderWidth: 2,
        borderColor: '#fbbf24',
    },
    dayNumber: {
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
    },
    dayBadgeContainer: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        flexDirection: 'row',
        gap: 2,
    },
    eventDot: {
        width: 16,
        height: 16,
        borderRadius: 8,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    eventDotHigh: {
        backgroundColor: '#ef4444',
    },
    eventDotText: {
        fontSize: 8,
        fontWeight: '700',
        color: COLORS.bg,
        fontFamily: 'Courier New',
    },
    reminderBadge: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#ef4444',
        justifyContent: 'center',
        alignItems: 'center',
    },
    reminderBadgeText: {
        fontSize: 8,
        fontWeight: '700',
    },
    highlightItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 10,
        marginBottom: 8,
    },
    highlightIndex: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        marginRight: 8,
    },
    highlightContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    highlightTitle: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
        marginBottom: 2,
    },
    highlightDate: {
        fontSize: 9,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    highlightIcon: {
        fontSize: 14,
        marginLeft: 8,
    },
    highlightContentInner: {
        flex: 1,
        marginLeft: 8,
    },
    highlightActions: {
        flexDirection: 'row',
        gap: 6,
        marginLeft: 8,
    },
    highlightActionButton: {
        width: 24,
        height: 24,
        borderRadius: 4,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    highlightDeleteButton: {
        backgroundColor: '#ef4444',
    },
    highlightActionText: {
        fontSize: 10,
        fontWeight: '600',
    },
});
