import React, { useMemo, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { FileText, CheckCircle2, RotateCcw, CreditCard, Heart, Star, Lock, Edit2, Trash2, BarChart3, Calendar, Clock, Bell, Smile, Frown } from 'lucide-react-native';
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
    task: '#10b981',
    expense: '#ef4444',
    health: '#ec4899',
};

const MOOD_COLORS: Record<string, string> = {
    great: '#10b981',
    good: '#3b82f6',
    okay: '#f59e0b',
    bad: '#ef4444',
    terrible: '#8b5cf6',
};

export function DayOverviewSection() {
    const { selectedDay, getDayOverview, setCurrentView, deleteEvent } = useTimelineStore();
    const [selectedEventForEdit, setSelectedEventForEdit] = useState<string | null>(null);
    const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
    const [selectedDeleteId, setSelectedDeleteId] = useState<string | null>(null);
    const [selectedDeleteTitle, setSelectedDeleteTitle] = useState<string | null>(null);

    const dayOverview = useMemo(() => {
        return selectedDay ? getDayOverview(selectedDay) : null;
    }, [selectedDay, getDayOverview]);

    if (!dayOverview) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.content}>
                    <Text style={styles.errorText}>select a day to view details</Text>
                </View>
            </SafeAreaView>
        );
    }

    const formatDate = (dateStr: string): string => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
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

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setCurrentView('timeline')}>
                        <Text style={styles.backButton}>← back</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>{"// day overview"}</Text>
                    <Text style={styles.dateLabel}>{formatDate(dayOverview.day)}</Text>
                </View>

                {/* Summary Cards */}
                <View style={styles.summaryContainer}>
                    <View style={styles.card}>
                        <View style={styles.cardLabelContainer}>
                            <BarChart3 size={14} color={COLORS.text} strokeWidth={2} />
                            <Text style={styles.cardLabel}>events</Text>
                        </View>
                        <Text style={[styles.cardValue, { color: COLORS.primary }]}>
                            {String(dayOverview.eventCount)}
                        </Text>
                    </View>

                    {dayOverview.totalExpenses && dayOverview.totalExpenses > 0 && (
                        <View style={styles.card}>
                            <Text style={styles.cardLabel}>💰 spent</Text>
                            <Text style={[styles.cardValue, { color: COLORS.expense }]}>
                                ${String(dayOverview.totalExpenses.toFixed(2))}
                            </Text>
                        </View>
                    )}

                    {dayOverview.completedTasks && dayOverview.completedTasks > 0 && (
                        <View style={styles.card}>
                            <Text style={styles.cardLabel}>✓ tasks</Text>
                            <Text style={[styles.cardValue, { color: COLORS.task }]}>
                                {String(dayOverview.completedTasks)}
                            </Text>
                        </View>
                    )}

                    {dayOverview.habitsDone && dayOverview.habitsDone > 0 && (
                        <View style={styles.card}>
                            <Text style={styles.cardLabel}>🔁 habits</Text>
                            <Text style={[styles.cardValue, { color: COLORS.primary }]}>
                                {String(dayOverview.habitsDone)}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Mood Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{"→ how was your day?"}</Text>
                    <View style={styles.moodGrid}>
                        {Object.entries(MOOD_COLORS).map(([mood, color]) => {
                            const moodIconsMap: Record<string, React.ReactNode> = {
                                great: <Smile size={24} color={color} />,
                                good: <Smile size={24} color={color} />,
                                okay: <Clock size={24} color={color} />,
                                bad: <Frown size={24} color={color} />,
                                terrible: <Frown size={24} color={color} />,
                            };
                            return (
                                <TouchableOpacity
                                    key={mood}
                                    style={[
                                        styles.moodButton,
                                        dayOverview.mood === mood && styles.moodButtonActive,
                                        {
                                            borderColor:
                                                dayOverview.mood === mood ? color : COLORS.border,
                                        },
                                    ]}
                                >
                                    <View style={styles.moodIcon}>{moodIconsMap[mood]}</View>
                                    <Text style={styles.moodLabel}>{mood}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>

                {/* Events List */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{"→ events"}</Text>
                    {dayOverview.events.length === 0 ? (
                        <Text style={styles.emptyText}>no events today</Text>
                    ) : (
                        dayOverview.events.map((event, idx) => {
                            const eventColor = COLORS[event.type as keyof typeof COLORS] || COLORS.primary;
                            return (
                            <View key={event.eventId} style={[styles.eventItem, { borderLeftColor: eventColor }]}>
                                <View style={styles.eventItemContent}>
                                    <View style={styles.eventItemHeader}>
                                        <Text style={styles.eventTitle}>{event.title}</Text>
                                        {event.isHighlighted && <Star size={16} color="#fbbf24" fill="#fbbf24" strokeWidth={2} />}
                                    </View>
                                    <View style={styles.eventItemMeta}>
                                        <Text style={styles.eventTime}>
                                            {event.type.toUpperCase()} • {event.sourceModule}
                                        </Text>
                                    </View>
                                    {event.metadata.value && (
                                        <Text style={styles.eventValue}>{event.metadata.value}</Text>
                                    )}
                                </View>
                                <View style={styles.eventActions}>
                                    <TouchableOpacity 
                                        style={styles.actionButton}
                                        onPress={() => setSelectedEventForEdit(event.eventId)}
                                    >
                                        <Edit2 size={12} color={COLORS.text} strokeWidth={2} />
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                        style={[styles.actionButton, styles.deleteButton]}
                                        onPress={() => handleDeleteEvent(event.eventId, event.title)}
                                    >
                                        <Trash2 size={12} color={COLORS.text} strokeWidth={2} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        );
                        })
                    )}
                </View>

                {/* Summary Notes */}
                {dayOverview.summary && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{"→ summary"}</Text>
                        <View style={styles.summaryBox}>
                            <Text style={styles.summaryText}>{dayOverview.summary}</Text>
                        </View>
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
    dateLabel: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    dateLabelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    cardLabelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    summaryContainer: {
        paddingHorizontal: 16,
        marginBottom: 20,
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    card: {
        flex: 1,
        minWidth: '45%',
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 12,
    },
    cardLabel: {
        fontSize: 9,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
        marginBottom: 4,
    },
    cardValue: {
        fontSize: 18,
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
    moodGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    moodButton: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 12,
        marginHorizontal: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.bgLight,
    },
    moodButtonActive: {
        borderWidth: 2,
        backgroundColor: COLORS.primaryGlow,
    },
    moodIcon: {
        marginBottom: 4,
        justifyContent: 'center',
        alignItems: 'center',
    },
    moodLabel: {
        fontSize: 8,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        textTransform: 'lowercase',
    },
    emptyText: {
        fontSize: 12,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        fontStyle: 'italic',
        letterSpacing: 0.2,
    },
    eventItem: {
        flexDirection: 'row',
        backgroundColor: COLORS.bgLight,
        borderRadius: 4,
        borderLeftWidth: 4,
        borderLeftColor: COLORS.primary,
        padding: 12,
        marginBottom: 8,
        alignItems: 'center',
    },
    eventItemContent: {
        flex: 1,
    },
    eventItemHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    eventTitle: {
        flex: 1,
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
    },
    starIcon: {
        fontSize: 14,
        marginLeft: 6,
    },
    eventTime: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        textTransform: 'uppercase',
        fontWeight: '500',
    },
    eventItemMeta: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 2,
    },
    eventType: {
        fontSize: 9,
        color: COLORS.primary,
        fontFamily: 'Courier New',
        fontWeight: '600',
        letterSpacing: 0.2,
    },
    eventModule: {
        fontSize: 9,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    eventValue: {
        fontSize: 11,
        color: COLORS.text,
        fontFamily: 'Courier New',
        fontWeight: '600',
        marginTop: 2,
    },
    eventActions: {
        flexDirection: 'row',
        gap: 4,
        marginLeft: 8,
    },
    actionButton: {
        width: 32,
        height: 32,
        backgroundColor: COLORS.primary,
        borderRadius: 4,
        justifyContent: 'center',
        alignItems: 'center',
    },
    deleteButton: {
        backgroundColor: COLORS.expense,
    },
    actionButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
    },
    summaryBox: {
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 12,
    },
    summaryText: {
        fontSize: 11,
        color: COLORS.text,
        fontFamily: 'Courier New',
        lineHeight: 16,
        letterSpacing: 0.2,
    },
});
