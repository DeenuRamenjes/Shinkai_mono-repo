import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    TextInput,
} from 'react-native';
import { useTimelineStore } from '../store';

const COLORS = {
    bg: '#030303',
    bgLight: 'rgba(255, 255, 255, 0.03)',
    border: 'rgba(168, 85, 247, 0.1)',
    text: '#ffffff',
    textMuted: '#9ca3af',
    textHint: '#6b7280',
    primary: '#a855f7',
    primaryGlow: 'rgba(168, 85, 247, 0.2)',
};

export function TimelineSearchView() {
    const {
        searchQuery,
        searchResults,
        setSearchQuery,
        performSearch,
        clearSearch,
        setSelectedDay,
        setCurrentView,
    } = useTimelineStore();

    const [localQuery, setLocalQuery] = useState(searchQuery);

    const handleSearch = (query: string) => {
        setLocalQuery(query);
        if (query.trim()) {
            performSearch(query);
        } else {
            clearSearch();
        }
    };

    const handleClear = () => {
        setLocalQuery('');
        clearSearch();
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setCurrentView('timeline')}>
                        <Text style={styles.backButton}>← back</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>{"// search"}</Text>
                </View>

                {/* Search Input */}
                <View style={styles.searchContainer}>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="search timeline..."
                        placeholderTextColor={COLORS.textHint}
                        value={localQuery}
                        onChangeText={handleSearch}
                        maxLength={100}
                    />
                    {localQuery && (
                        <TouchableOpacity
                            style={styles.clearButton}
                            onPress={handleClear}
                        >
                            <Text style={styles.clearButtonText}>✕</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Results Info */}
                {localQuery && (
                    <View style={styles.resultsInfo}>
                        <Text style={styles.resultsText}>
                            {searchResults.length === 0
                                ? 'no results found'
                                : `${searchResults.length} result${
                                      searchResults.length !== 1 ? 's' : ''
                                  } found`}
                        </Text>
                    </View>
                )}

                {/* Search Results */}
                {searchResults.length > 0 && (
                    <View style={styles.resultsContainer}>
                        <Text style={styles.sectionTitle}>{"→ results"}</Text>
                        {searchResults.map((result, idx) => (
                            <TouchableOpacity
                                key={`${result.event.eventId}-${idx}`}
                                style={styles.resultItem}
                                onPress={() => {
                                    setSelectedDay(result.event.day);
                                    setCurrentView('day');
                                }}
                            >
                                <View style={styles.resultHeader}>
                                    <Text style={styles.resultIndex}>{`[${idx + 1}]`}</Text>
                                    <View style={styles.resultContent}>
                                        <Text style={styles.resultTitle}>
                                            {result.event.title}
                                        </Text>
                                        <Text style={styles.resultMeta}>
                                            {result.matchedField} • {result.event.sourceModule}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.resultDetails}>
                                    <Text style={styles.resultType}>{result.event.type}</Text>
                                    <Text style={styles.resultDate}>{result.event.day}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}

                {/* Empty State */}
                {!localQuery && (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyIcon}>🔍</Text>
                        <Text style={styles.emptyText}>search your timeline</Text>
                        <Text style={styles.emptySubtext}>
                            find notes, tasks, expenses, and more
                        </Text>
                    </View>
                )}

                {/* No Results State */}
                {localQuery && searchResults.length === 0 && (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyIcon}>✕</Text>
                        <Text style={styles.emptyText}>no matches found</Text>
                        <Text style={styles.emptySubtext}>
                            try different keywords
                        </Text>
                    </View>
                )}

                <View style={{ height: 40 }} />
            </ScrollView>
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
    },
    searchContainer: {
        paddingHorizontal: 16,
        marginBottom: 16,
        flexDirection: 'row',
        alignItems: 'center',
    },
    searchInput: {
        flex: 1,
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        color: COLORS.text,
        fontSize: 13,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    clearButton: {
        marginLeft: 8,
        width: 36,
        height: 36,
        borderRadius: 8,
        backgroundColor: COLORS.primaryGlow,
        borderWidth: 1,
        borderColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    clearButtonText: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.primary,
    },
    resultsInfo: {
        paddingHorizontal: 16,
        marginBottom: 16,
        paddingVertical: 8,
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    resultsText: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
        fontStyle: 'italic',
    },
    resultsContainer: {
        paddingHorizontal: 16,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
        marginBottom: 12,
    },
    resultItem: {
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 12,
        marginBottom: 10,
    },
    resultHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    resultIndex: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        marginRight: 8,
        marginTop: 1,
    },
    resultContent: {
        flex: 1,
    },
    resultTitle: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
        marginBottom: 2,
    },
    resultMeta: {
        fontSize: 9,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    resultDetails: {
        flexDirection: 'row',
        gap: 12,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    resultType: {
        fontSize: 9,
        fontWeight: '600',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
        textTransform: 'capitalize',
    },
    resultDate: {
        fontSize: 9,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 80,
    },
    emptyIcon: {
        fontSize: 48,
        marginBottom: 16,
    },
    emptyText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
        marginBottom: 6,
    },
    emptySubtext: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
});
