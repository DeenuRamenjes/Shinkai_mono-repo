import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    FlatList,
} from 'react-native';
import { useExpenseStore } from '../store';

const COLORS = {
    bg: '#030303',
    bgLight: 'rgba(255, 255, 255, 0.03)',
    border: 'rgba(168, 85, 247, 0.1)',
    text: '#ffffff',
    textMuted: '#9ca3af',
    textHint: '#6b7280',
    primary: '#a855f7',
    primaryGlow: 'rgba(168, 85, 247, 0.2)',
    expense: '#ef4444',
    income: '#10b981',
    transfer: '#3b82f6',
};

export function TransactionsSection() {
    const { transactions } = useExpenseStore();
    const [filterType, setFilterType] = useState<'all' | 'expense' | 'income' | 'transfer'>('all');
    
    const filtered = filterType === 'all' 
        ? transactions 
        : transactions.filter(t => t.type === filterType);

    const grouped = filtered.reduce((acc, transaction) => {
        const date = new Date(transaction.date).toLocaleDateString('en-US', { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric' 
        });
        if (!acc[date]) acc[date] = [];
        acc[date].push(transaction);
        return acc;
    }, {} as Record<string, any[]>);

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>{"// transactions"}</Text>
                </View>

                {/* Filter Buttons */}
                <View style={styles.filterSection}>
                    <Text style={styles.sectionLabel}>{"→ filter"}</Text>
                    <View style={styles.filterButtons}>
                        {(['all', 'expense', 'income', 'transfer'] as const).map((type) => (
                            <TouchableOpacity
                                key={type}
                                style={[
                                    styles.filterButton,
                                    filterType === type && styles.filterButtonActive,
                                ]}
                                onPress={() => setFilterType(type)}
                            >
                                <Text
                                    style={[
                                        styles.filterButtonText,
                                        filterType === type && styles.filterButtonTextActive,
                                    ]}
                                >
                                    {type}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* Transactions List */}
                <View style={styles.transactionsSection}>
                    <Text style={styles.sectionLabel}>{"→ history"}</Text>
                    {Object.entries(grouped).map(([date, items]) => (
                        <View key={date} style={styles.dateGroup}>
                            <Text style={styles.dateHeader}>[{date}]</Text>
                            {items.map((transaction, idx) => (
                                <View
                                    key={transaction._id}
                                    style={[
                                        styles.transactionItem,
                                        {
                                            borderLeftColor:
                                                transaction.type === 'expense'
                                                    ? COLORS.expense
                                                    : transaction.type === 'income'
                                                      ? COLORS.income
                                                      : COLORS.transfer,
                                        },
                                    ]}
                                >
                                    <View style={styles.transactionInfo}>
                                        <Text style={styles.transactionIndex}>{`[${idx + 1}]`}</Text>
                                        <View>
                                            <Text style={styles.transactionCategory}>
                                                {transaction.category}
                                            </Text>
                                            {transaction.notes && (
                                                <Text style={styles.transactionNotes}>
                                                    {transaction.notes}
                                                </Text>
                                            )}
                                        </View>
                                    </View>
                                    <Text
                                        style={[
                                            styles.transactionAmount,
                                            {
                                                color:
                                                    transaction.type === 'expense'
                                                        ? COLORS.expense
                                                        : transaction.type === 'income'
                                                          ? COLORS.income
                                                          : COLORS.transfer,
                                            },
                                        ]}
                                    >
                                        {transaction.type === 'expense'
                                            ? `- ${transaction.amount}`
                                            : transaction.type === 'income'
                                              ? `+ ${transaction.amount}`
                                              : `⟷ ${transaction.amount}`}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    ))}
                </View>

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
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.text,
        fontFamily: 'Courier New',
        letterSpacing: 0.5,
    },
    filterSection: {
        paddingHorizontal: 16,
        marginBottom: 24,
    },
    sectionLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.primary,
        marginBottom: 12,
        fontFamily: 'Courier New',
        letterSpacing: 0.4,
        textTransform: 'lowercase',
    },
    filterButtons: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    filterButton: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.bgLight,
    },
    filterButtonActive: {
        borderColor: COLORS.primary,
        backgroundColor: COLORS.primaryGlow,
    },
    filterButtonText: {
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        textTransform: 'lowercase',
    },
    filterButtonTextActive: {
        color: COLORS.primary,
    },
    transactionsSection: {
        paddingHorizontal: 16,
    },
    dateGroup: {
        marginBottom: 20,
    },
    dateHeader: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.primary,
        marginBottom: 10,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
    },
    transactionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingLeft: 12,
        marginBottom: 8,
        borderLeftWidth: 3,
        borderRadius: 6,
        backgroundColor: COLORS.bgLight,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    transactionInfo: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        flex: 1,
    },
    transactionIndex: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
        marginRight: 8,
        marginTop: 2,
    },
    transactionCategory: {
        fontSize: 13,
        fontWeight: '500',
        color: COLORS.text,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
    },
    transactionNotes: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        marginTop: 2,
        fontStyle: 'italic',
    },
    transactionAmount: {
        fontSize: 13,
        fontWeight: '700',
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
    },
});
