import React, { useMemo, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { FileText, CheckCircle2, RotateCcw, CreditCard, Heart, Star, Lock, Edit2, Trash2, BarChart3, Calendar, Gem } from 'lucide-react-native';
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
};

export function YearViewSection() {
    const { selectedYear, getYearSummary, setSelectedMonth, setCurrentView, deleteEvent } = useTimelineStore();
    const [selectedEventForEdit, setSelectedEventForEdit] = useState<string | null>(null);
    const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
    const [selectedDeleteId, setSelectedDeleteId] = useState<string | null>(null);
    const [selectedDeleteTitle, setSelectedDeleteTitle] = useState<string | null>(null);

    const yearSummary = useMemo(() => {
        return selectedYear ? getYearSummary(selectedYear) : null;
    }, [selectedYear, getYearSummary]);

    if (!yearSummary) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.content}>
                    <Text style={styles.errorText}>select a year to view</Text>
                </View>
            </SafeAreaView>
        );
    }

    const monthNames = [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
    ];

    const getEventDensityColor = (count: number, max: number): string => {
        if (count === 0) return COLORS.bgLight;
        const intensity = Math.min(count / max, 1);
        if (intensity > 0.8) return 'rgba(168, 85, 247, 0.9)';
        if (intensity > 0.6) return 'rgba(168, 85, 247, 0.7)';
        if (intensity > 0.4) return 'rgba(168, 85, 247, 0.5)';
        if (intensity > 0.2) return 'rgba(168, 85, 247, 0.3)';
        return 'rgba(168, 85, 247, 0.15)';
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

    const maxEvents = Math.max(
        ...yearSummary.months.flatMap((m) => Object.values(m.eventDensity))
    );

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setCurrentView('timeline')}>
                        <Text style={styles.backButton}>← back</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>{"// year view"}</Text>
                    <Text style={styles.yearLabel}>{yearSummary.year}</Text>
                </View>

                {/* Summary Stats */}
                <View style={styles.summaryContainer}>
                    <View style={styles.card}>
                        <View style={styles.cardLabelContainer}>
                            <BarChart3 size={14} color={COLORS.text} strokeWidth={2} />
                            <Text style={styles.cardLabel}>events</Text>
                        </View>
                        <Text style={[styles.cardValue, { color: COLORS.primary }]}>
                            {String(yearSummary.totalEvents)}
                        </Text>
                    </View>

                    <View style={styles.card}>
                        <View style={styles.cardLabelContainer}>
                            <Star size={14} color={COLORS.text} strokeWidth={2} />
                            <Text style={styles.cardLabel}>highlights</Text>
                        </View>
                        <Text style={[styles.cardValue, { color: '#fbbf24' }]}>
                            {String(yearSummary.highlights.length)}
                        </Text>
                    </View>

                    <View style={styles.card}>
                        <View style={styles.cardLabelContainer}>
                            <Gem size={14} color={COLORS.text} strokeWidth={2} />
                            <Text style={styles.cardLabel}>memories</Text>
                        </View>
                        <Text style={[styles.cardValue, { color: '#ec4899' }]}>
                            {String(yearSummary.majorMemories.length)}
                        </Text>
                    </View>
                </View>

                {/* Event Types Breakdown */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{"→ by type"}</Text>
                    {Object.entries(yearSummary.eventsByType).map(([type, count]) => {
                        const percentage = ((count / yearSummary.totalEvents) * 100).toFixed(0);
                        return (
                            <View key={type} style={styles.typeItem}>
                                <Text style={styles.typeLabel}>{type}</Text>
                                <View style={styles.typeBar}>
                                    <View
                                        style={[
                                            styles.typeBarFill,
                                            { width: `${percentage}%` as any },
                                        ]}
                                    />
                                </View>
                                <Text style={styles.typeCount}>
                                    {String(count)} ({String(percentage)}%)
                                </Text>
                            </View>
                        );
                    })}
                </View>

                {/* Monthly Breakdown */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{"→ months"}</Text>
                    {yearSummary.months.map((month, idx) => {
                        const monthName = monthNames[idx];
                        return (
                            <TouchableOpacity
                                key={month.month}
                                style={styles.monthItem}
                                onPress={() => {
                                    setSelectedMonth(month.month);
                                    setCurrentView('month');
                                }}
                            >
                                <View style={styles.monthHeader}>
                                    <Text style={styles.monthName}>{monthName}</Text>
                                    <View style={styles.monthStats}>
                                        <Text style={styles.monthStatText}>
                                            {month.totalEvents}
                                        </Text>
                                        {month.highlights.length > 0 && (
                                            <Star size={12} color="#fbbf24" fill="#fbbf24" strokeWidth={2} />
                                        )}
                                    </View>
                                </View>

                                {/* Mini calendar grid */}
                                <View style={styles.miniCalendar}>
                                    {month.days.map((day) => (
                                        <View
                                            key={day.day}
                                            style={[
                                                styles.miniDay,
                                                {
                                                    backgroundColor: getEventDensityColor(
                                                        day.eventCount,
                                                        maxEvents
                                                    ),
                                                },
                                            ]}
                                        >
                                            <Text style={styles.miniDayText}>
                                                {new Date(day.day).getDate()}
                                            </Text>
                                        </View>
                                    ))}
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Major Memories */}
                {yearSummary.majorMemories.length > 0 && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{"→ major memories"}</Text>
                        {yearSummary.majorMemories.map((memory, idx) => (
                            <View key={memory.eventId} style={styles.memoryItem}>
                                <Text style={styles.memoryIndex}>{`[${idx + 1}]`}</Text>
                                <View style={styles.memoryContent}>
                                    <Text style={styles.memoryTitle}>{memory.title}</Text>
                                    <Text style={styles.memoryDate}>{memory.day}</Text>
                                </View>
                                <Gem size={16} color={COLORS.primary} strokeWidth={2} />
                                <View style={styles.memoryActions}>
                                    <TouchableOpacity 
                                        style={styles.memoryActionButton}
                                        onPress={() => setSelectedEventForEdit(memory.eventId)}
                                    >
                                        <Edit2 size={12} color={COLORS.text} strokeWidth={2} />
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                        style={[styles.memoryActionButton, styles.memoryDeleteButton]}
                                        onPress={() => handleDeleteEvent(memory.eventId, memory.title)}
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
    yearLabel: {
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
    typeItem: {
        marginBottom: 12,
    },
    typeLabel: {
        fontSize: 10,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
        marginBottom: 4,
        textTransform: 'capitalize',
    },
    typeBar: {
        height: 6,
        backgroundColor: COLORS.bgLight,
        borderRadius: 3,
        overflow: 'hidden',
        marginBottom: 4,
    },
    typeBarFill: {
        height: '100%',
        backgroundColor: COLORS.primary,
    },
    typeCount: {
        fontSize: 9,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    monthItem: {
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 10,
        marginBottom: 10,
    },
    monthHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    monthName: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
    },
    monthStats: {
        flexDirection: 'row',
        gap: 8,
    },
    monthStatText: {
        fontSize: 10,
        color: COLORS.primary,
        fontFamily: 'Courier New',
        fontWeight: '600',
    },
    miniCalendar: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 2,
    },
    miniDay: {
        width: '13.3%',
        aspectRatio: 1,
        borderRadius: 3,
        justifyContent: 'center',
        alignItems: 'center',
    },
    miniDayText: {
        fontSize: 7,
        fontWeight: '700',
        color: COLORS.text,
        fontFamily: 'Courier New',
    },
    memoryItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 10,
        marginBottom: 8,
    },
    memoryIndex: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        marginRight: 8,
    },
    memoryContent: {
        flex: 1,
    },
    memoryTitle: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
        marginBottom: 2,
    },
    memoryDate: {
        fontSize: 9,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    memoryIcon: {
        fontSize: 14,
        marginLeft: 8,
    },
    memoryActions: {
        flexDirection: 'row',
        gap: 6,
        marginLeft: 8,
    },
    memoryActionButton: {
        width: 24,
        height: 24,
        borderRadius: 4,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    memoryDeleteButton: {
        backgroundColor: '#ef4444',
    },
    memoryActionText: {
        fontSize: 10,
        fontWeight: '600',
    },
});
