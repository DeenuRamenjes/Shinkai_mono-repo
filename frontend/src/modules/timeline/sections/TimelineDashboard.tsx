import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    SafeAreaView,
    Modal,
    TextInput,
    FlatList,
} from 'react-native';
import { Calendar, Star, Bell } from 'lucide-react-native';
import { useTimelineStore } from '../store';
import { AddNoteModal, ReminderModal } from './modals';

const COLORS = {
    bg: '#030303',
    text: '#ffffff',
    textSecondary: '#a0a0a0',
    primary: '#a855f7',
    primaryGlow: 'rgba(168, 85, 247, 0.2)',
    success: '#10b981',
    error: '#ef4444',
};

export function TimelineDashboard() {
    const events = useTimelineStore((state) => state.events);
    const selectedMonth = useTimelineStore((state) => state.selectedMonth);
    const setSelectedMonth = useTimelineStore((state) => state.setSelectedMonth);
    const setSelectedDay = useTimelineStore((state) => state.setSelectedDay);
    const setCurrentView = useTimelineStore((state) => state.setCurrentView);
    const getMonthSummary = useTimelineStore((state) => state.getMonthSummary);
    const getDayOverview = useTimelineStore((state) => state.getDayOverview);

    const [showAddNoteModal, setShowAddNoteModal] = useState(false);
    const [showReminderModal, setShowReminderModal] = useState(false);
    const [selectedDate, setSelectedDate] = useState<string>(
        new Date().toISOString().split('T')[0]
    );

    const currentMonth = selectedMonth || new Date().toISOString().slice(0, 7);

    const monthSummary = useMemo(() => {
        const summary = getMonthSummary(currentMonth);
        return summary || {
            month: currentMonth,
            totalEvents: 0,
            totalExpenses: 0,
            highlightedCount: 0,
            highlights: [],
        };
    }, [currentMonth, events]);

    const dayOverview = useMemo(() => {
        const overview = getDayOverview(selectedDate);
        return overview || {
            day: selectedDate,
            events: [],
            eventCount: 0,
            totalExpenses: 0,
            completedTasks: 0,
            habitsDone: 0,
        };
    }, [selectedDate, events]);

    // Get calendar days for month
    const getCalendarDays = (monthStr: string) => {
        const [year, month] = monthStr.split('-').map(Number);
        const firstDay = new Date(year, month - 1, 1);
        const lastDay = new Date(year, month, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        const days = [];
        // Empty cells for days before month starts
        for (let i = 0; i < startingDayOfWeek; i++) {
            days.push({ date: null, eventCount: 0 });
        }

        // Days of month
        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${monthStr}-${String(day).padStart(2, '0')}`;
            const dayEvents = events.filter((e) => e.day === dateStr);
            days.push({
                date: dateStr,
                eventCount: dayEvents.length,
            });
        }

        return days;
    };

    const calendarDays = getCalendarDays(currentMonth);
    const weeks = [];
    for (let i = 0; i < calendarDays.length; i += 7) {
        weeks.push(calendarDays.slice(i, i + 7));
    }

    const getDayColor = (eventCount: number) => {
        if (eventCount === 0) return COLORS.textSecondary;
        if (eventCount <= 2) return `${COLORS.primary}66`;
        if (eventCount <= 5) return `${COLORS.primary}99`;
        return COLORS.primary;
    };

    const goToNextMonth = () => {
        const [year, month] = currentMonth.split('-').map(Number);
        const nextMonth = month === 12 ? 1 : month + 1;
        const nextYear = month === 12 ? year + 1 : year;
        setSelectedMonth(`${nextYear}-${String(nextMonth).padStart(2, '0')}`);
    };

    const goToPrevMonth = () => {
        const [year, month] = currentMonth.split('-').map(Number);
        const prevMonth = month === 1 ? 12 : month - 1;
        const prevYear = month === 1 ? year - 1 : year;
        setSelectedMonth(`${prevYear}-${String(prevMonth).padStart(2, '0')}`);
    };

    const formatMonth = (monthStr: string) => {
        const [year, month] = monthStr.split('-');
        const date = new Date(Number(year), Number(month) - 1);
        return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>timeline</Text>
                    <View style={styles.subtitleContainer}>
                        <Calendar size={14} color={COLORS.primary} strokeWidth={2} />
                        <Text style={styles.subtitle}>calendar & notes</Text>
                    </View>
                </View>

                {/* Month Navigation */}
                <View style={styles.monthNav}>
                    <TouchableOpacity
                        style={styles.navButton}
                        onPress={goToPrevMonth}
                    >
                        <Text style={styles.navText}>←</Text>
                    </TouchableOpacity>

                    <Text style={styles.monthLabel}>{formatMonth(currentMonth)}</Text>

                    <TouchableOpacity
                        style={styles.navButton}
                        onPress={goToNextMonth}
                    >
                        <Text style={styles.navText}>→</Text>
                    </TouchableOpacity>
                </View>

                {/* Calendar Grid */}
                <View style={styles.calendarContainer}>
                    {/* Day Headers */}
                    <View style={styles.dayHeaderRow}>
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                            <View key={day} style={styles.dayHeader}>
                                <Text style={styles.dayHeaderText}>{day}</Text>
                            </View>
                        ))}
                    </View>

                    {/* Calendar Weeks */}
                    {weeks.map((week, weekIdx) => (
                        <View key={weekIdx} style={styles.week}>
                            {week.map((day, dayIdx) => (
                                <TouchableOpacity
                                    key={dayIdx}
                                    style={[
                                        styles.dayCell,
                                        day.date === selectedDate && styles.selectedDayCell,
                                        !day.date && styles.emptyDayCell,
                                    ]}
                                    onPress={() => {
                                        if (day.date) {
                                            setSelectedDate(day.date);
                                        }
                                    }}
                                >
                                    <Text style={styles.dayNumber}>
                                        {day.date ? String(new Date(day.date).getDate()) : ''}
                                    </Text>
                                    {day.eventCount > 0 && (
                                        <View
                                            style={[
                                                styles.eventDot,
                                                { backgroundColor: getDayColor(day.eventCount) },
                                            ]}
                                        />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                    ))}
                </View>

                {/* Selected Day Overview */}
                <View style={styles.dayOverview}>
                    <View style={styles.dayOverviewHeader}>
                        <Text style={styles.dayOverviewTitle}>
                            {new Date(selectedDate).toLocaleDateString('en-US', {
                                weekday: 'long',
                                month: 'short',
                                day: 'numeric',
                            })}
                        </Text>
                    </View>

                    {/* Day Stats */}
                    <View style={styles.statsRow}>
                        <View style={styles.statCard}>
                            <Text style={styles.statLabel}>events</Text>
                            <Text style={[styles.statValue, { color: COLORS.primary }]}>
                                {String(dayOverview.eventCount)}
                            </Text>
                        </View>
                        {dayOverview.totalExpenses && dayOverview.totalExpenses > 0 && (
                            <View style={styles.statCard}>
                                <Text style={styles.statLabel}>spent</Text>
                                <Text style={[styles.statValue, { color: COLORS.error }]}>
                                    ${String(dayOverview.totalExpenses.toFixed(2))}
                                </Text>
                            </View>
                        )}
                        {dayOverview.completedTasks !== undefined && dayOverview.completedTasks > 0 && (
                            <View style={styles.statCard}>
                                <Text style={styles.statLabel}>tasks done</Text>
                                <Text style={[styles.statValue, { color: COLORS.success }]}>
                                    {String(dayOverview.completedTasks)}
                                </Text>
                            </View>
                        )}
                    </View>

                    {/* Day Events List */}
                    {dayOverview.events.length > 0 ? (
                        <View style={styles.eventsList}>
                            <Text style={styles.eventsListTitle}>today's events</Text>
                            {dayOverview.events.map((event, idx) => (
                                <View key={event.eventId} style={styles.eventItem}>
                                    <Text style={styles.eventIndex}>[{idx + 1}]</Text>
                                    <View style={styles.eventContent}>
                                        <View style={styles.eventTitleContainer}>
                                            {event.isHighlighted && (
                                                <Star size={14} color="#fbbf24" fill="#fbbf24" strokeWidth={2} />
                                            )}
                                            <Text
                                                style={[
                                                    styles.eventTitle,
                                                    event.isHighlighted && styles.highlightedEvent,
                                                ]}
                                            >
                                                {event.title}
                                            </Text>
                                        </View>
                                        <Text style={styles.eventType}>{String(event.type)}</Text>
                                        {event.metadata?.value && (
                                            <Text style={styles.eventValue}>
                                                {String(event.metadata.value)}
                                            </Text>
                                        )}
                                    </View>
                                </View>
                            ))}
                        </View>
                    ) : (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyStateText}>no events yet</Text>
                            <Text style={styles.emptyStateSubtext}>add a note to get started</Text>
                        </View>
                    )}
                </View>

                {/* Action Buttons */}
                <View style={styles.actionButtons}>
                    <TouchableOpacity
                        style={[styles.actionButton, styles.primaryButton]}
                        onPress={() => setShowAddNoteModal(true)}
                    >
                        <Text style={styles.actionButtonText}>+ add note</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionButton, styles.secondaryButton]}
                        onPress={() => setShowReminderModal(true)}
                    >
                        <View style={styles.reminderButtonContent}>
                            <Bell size={14} color={COLORS.primary} strokeWidth={2} />
                            <Text style={[styles.actionButtonText, { color: COLORS.primary }]}>
                                set reminder
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Modals */}
            <AddNoteModal
                visible={showAddNoteModal}
                onClose={() => setShowAddNoteModal(false)}
                selectedDate={selectedDate}
            />

            <ReminderModal
                visible={showReminderModal}
                onClose={() => setShowReminderModal(false)}
                selectedDate={selectedDate}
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
        padding: 20,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: `${COLORS.primary}33`,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.text,
        fontFamily: 'Courier New',
        letterSpacing: 1,
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 12,
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
        letterSpacing: 0.5,
    },
    subtitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    eventTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        flex: 1,
    },
    reminderButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    monthNav: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: `${COLORS.primary}11`,
    },
    navButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: `${COLORS.primary}66`,
    },
    navText: {
        fontSize: 18,
        color: COLORS.primary,
        fontWeight: 'bold',
    },
    monthLabel: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
        fontFamily: 'Courier New',
    },
    calendarContainer: {
        padding: 15,
        marginHorizontal: 10,
        marginVertical: 10,
        borderWidth: 1,
        borderColor: `${COLORS.primary}33`,
        borderRadius: 12,
        backgroundColor: `${COLORS.primary}08`,
    },
    dayHeaderRow: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    dayHeader: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 8,
    },
    dayHeaderText: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    week: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    dayCell: {
        flex: 1,
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: `${COLORS.primary}33`,
        backgroundColor: `${COLORS.primary}08`,
        position: 'relative',
    },
    selectedDayCell: {
        backgroundColor: `${COLORS.primary}22`,
        borderColor: COLORS.primary,
        borderWidth: 2,
    },
    emptyDayCell: {
        backgroundColor: 'transparent',
        borderColor: 'transparent',
    },
    dayNumber: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.text,
        fontFamily: 'Courier New',
    },
    eventDot: {
        position: 'absolute',
        bottom: 3,
        right: 3,
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    dayOverview: {
        marginHorizontal: 15,
        marginVertical: 15,
        paddingHorizontal: 15,
        paddingVertical: 15,
        borderWidth: 1,
        borderColor: `${COLORS.primary}33`,
        borderRadius: 12,
        backgroundColor: `${COLORS.primary}08`,
    },
    dayOverviewHeader: {
        marginBottom: 15,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: `${COLORS.primary}33`,
    },
    dayOverviewTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.text,
        fontFamily: 'Courier New',
    },
    statsRow: {
        flexDirection: 'row',
        marginBottom: 15,
        gap: 10,
    },
    statCard: {
        flex: 1,
        paddingHorizontal: 10,
        paddingVertical: 12,
        borderRadius: 8,
        backgroundColor: `${COLORS.primary}11`,
        borderWidth: 1,
        borderColor: `${COLORS.primary}33`,
        alignItems: 'center',
    },
    statLabel: {
        fontSize: 10,
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
        fontWeight: '600',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 16,
        fontWeight: '700',
        fontFamily: 'Courier New',
    },
    eventsList: {
        marginTop: 10,
    },
    eventsListTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
        marginBottom: 10,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    eventItem: {
        flexDirection: 'row',
        marginBottom: 10,
        paddingHorizontal: 10,
        paddingVertical: 10,
        backgroundColor: `${COLORS.primary}11`,
        borderRadius: 8,
        borderLeftWidth: 3,
        borderLeftColor: COLORS.primary,
    },
    eventIndex: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        marginRight: 10,
    },
    eventContent: {
        flex: 1,
    },
    eventTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 3,
    },
    highlightedEvent: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    eventType: {
        fontSize: 10,
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
        textTransform: 'capitalize',
    },
    eventValue: {
        fontSize: 11,
        color: COLORS.success,
        fontFamily: 'Courier New',
        marginTop: 2,
        fontWeight: '600',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 30,
    },
    emptyStateText: {
        fontSize: 14,
        color: COLORS.textSecondary,
        fontFamily: 'Courier New',
        fontWeight: '600',
        marginBottom: 4,
    },
    emptyStateSubtext: {
        fontSize: 11,
        color: `${COLORS.textSecondary}99`,
        fontFamily: 'Courier New',
    },
    actionButtons: {
        flexDirection: 'row',
        paddingHorizontal: 15,
        paddingVertical: 20,
        gap: 10,
    },
    actionButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
    },
    primaryButton: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    secondaryButton: {
        backgroundColor: 'transparent',
        borderColor: `${COLORS.primary}66`,
    },
    actionButtonText: {
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.text,
        fontFamily: 'Courier New',
        letterSpacing: 0.5,
    },
});
