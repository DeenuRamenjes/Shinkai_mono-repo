import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    Switch,
} from 'react-native';
import { useTimelineStore } from '../store';
import { TimelineEventType, ImportanceLevel } from '../types';

const COLORS = {
    bg: '#030303',
    bgLight: 'rgba(255, 255, 255, 0.03)',
    border: 'rgba(168, 85, 247, 0.1)',
    text: '#ffffff',
    textMuted: '#9ca3af',
    primary: '#a855f7',
    primaryGlow: 'rgba(168, 85, 247, 0.2)',
};

const EVENT_TYPES: TimelineEventType[] = ['note', 'task', 'habit', 'expense', 'health', 'memory', 'vault'];
const IMPORTANCE_LEVELS: ImportanceLevel[] = ['low', 'medium', 'high', 'critical'];

export function TimelineFilterPanel() {
    const {
        filter,
        setFilter,
        resetFilter,
        applyFilter,
        setCurrentView,
        events,
    } = useTimelineStore();

    const [tempFilter, setTempFilter] = useState(filter);

    const handleToggleType = (type: TimelineEventType) => {
        const newTypes = tempFilter.moduleTypes.includes(type)
            ? tempFilter.moduleTypes.filter((t) => t !== type)
            : [...tempFilter.moduleTypes, type];

        setTempFilter({ ...tempFilter, moduleTypes: newTypes });
    };

    const handleToggleImportance = (importance: ImportanceLevel) => {
        const newImportance = tempFilter.importance.includes(importance)
            ? tempFilter.importance.filter((i) => i !== importance)
            : [...tempFilter.importance, importance];

        setTempFilter({ ...tempFilter, importance: newImportance });
    };

    const handleApplyFilter = () => {
        setFilter(tempFilter);
        setCurrentView('timeline');
    };

    const handleReset = () => {
        setTempFilter(filter);
        resetFilter();
        setCurrentView('timeline');
    };

    const filteredCount = applyFilter().length;

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setCurrentView('timeline')}>
                        <Text style={styles.backButton}>← back</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>{"// filters"}</Text>
                    <Text style={styles.subtitle}>
                        {`${filteredCount} of ${events.length} events`}
                    </Text>
                </View>

                {/* Event Types Filter */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{"→ event types"}</Text>
                    <View style={styles.optionsGrid}>
                        {EVENT_TYPES.map((type) => (
                            <TouchableOpacity
                                key={type}
                                style={[
                                    styles.optionButton,
                                    tempFilter.moduleTypes.includes(type) &&
                                        styles.optionButtonActive,
                                ]}
                                onPress={() => handleToggleType(type)}
                            >
                                <Text
                                    style={[
                                        styles.optionText,
                                        tempFilter.moduleTypes.includes(type) &&
                                            styles.optionTextActive,
                                    ]}
                                >
                                    {type}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Importance Filter */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{"→ importance"}</Text>
                    <View style={styles.optionsGrid}>
                        {IMPORTANCE_LEVELS.map((level) => (
                            <TouchableOpacity
                                key={level}
                                style={[
                                    styles.optionButton,
                                    tempFilter.importance.includes(level) &&
                                        styles.optionButtonActive,
                                ]}
                                onPress={() => handleToggleImportance(level)}
                            >
                                <Text
                                    style={[
                                        styles.optionText,
                                        tempFilter.importance.includes(level) &&
                                            styles.optionTextActive,
                                    ]}
                                >
                                    {level}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Encryption Toggle */}
                <View style={styles.section}>
                    <View style={styles.toggleRow}>
                        <Text style={styles.toggleLabel}>{"🔐 include encrypted"}</Text>
                        <Switch
                            value={tempFilter.includeEncrypted}
                            onValueChange={(value) =>
                                setTempFilter({ ...tempFilter, includeEncrypted: value })
                            }
                            trackColor={{ false: '#374151', true: COLORS.primary }}
                            thumbColor={tempFilter.includeEncrypted ? COLORS.primary : '#9ca3af'}
                        />
                    </View>
                </View>

                {/* Active Filters Summary */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{"→ active filters"}</Text>
                    <View style={styles.filterSummary}>
                        {tempFilter.moduleTypes.length < EVENT_TYPES.length && (
                            <View style={styles.filterTag}>
                                <Text style={styles.filterTagText}>
                                    types: {String(tempFilter.moduleTypes.length)}
                                </Text>
                            </View>
                        )}

                        {tempFilter.importance.length < IMPORTANCE_LEVELS.length && (
                            <View style={styles.filterTag}>
                                <Text style={styles.filterTagText}>
                                    importance: {String(tempFilter.importance.length)}
                                </Text>
                            </View>
                        )}

                        {tempFilter.includeEncrypted && (
                            <View style={styles.filterTag}>
                                <Text style={styles.filterTagText}>🔐 encrypted on</Text>
                            </View>
                        )}

                        {tempFilter.moduleTypes.length === EVENT_TYPES.length &&
                            tempFilter.importance.length === IMPORTANCE_LEVELS.length &&
                            !tempFilter.includeEncrypted && (
                                <Text style={styles.noFilterText}>no filters applied</Text>
                            )}
                    </View>
                </View>

                <View style={{ height: 60 }} />
            </ScrollView>

            {/* Action Buttons */}
            <View style={styles.actionContainer}>
                <TouchableOpacity
                    style={[styles.actionButton, styles.resetButton]}
                    onPress={handleReset}
                >
                    <Text style={styles.resetButtonText}>reset</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionButton, styles.applyButton]}
                    onPress={handleApplyFilter}
                >
                    <Text style={styles.applyButtonText}>apply filters</Text>
                </TouchableOpacity>
            </View>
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
    subtitle: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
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
    optionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    optionButton: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.bgLight,
    },
    optionButtonActive: {
        borderColor: COLORS.primary,
        borderWidth: 2,
        backgroundColor: COLORS.primaryGlow,
    },
    optionText: {
        fontSize: 10,
        fontWeight: '600',
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        textTransform: 'capitalize',
        letterSpacing: 0.2,
    },
    optionTextActive: {
        color: COLORS.primary,
    },
    toggleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.bgLight,
    },
    toggleLabel: {
        fontSize: 12,
        fontWeight: '500',
        color: COLORS.text,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    filterSummary: {
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 12,
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    filterTag: {
        backgroundColor: COLORS.primaryGlow,
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderWidth: 1,
        borderColor: COLORS.primary,
    },
    filterTagText: {
        fontSize: 9,
        fontWeight: '600',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    noFilterText: {
        fontSize: 10,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        fontStyle: 'italic',
        letterSpacing: 0.2,
    },
    actionContainer: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
        backgroundColor: COLORS.bgLight,
    },
    actionButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 1,
    },
    resetButton: {
        borderColor: COLORS.border,
        backgroundColor: COLORS.bgLight,
    },
    resetButtonText: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
    },
    applyButton: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primaryGlow,
    },
    applyButtonText: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
    },
});
