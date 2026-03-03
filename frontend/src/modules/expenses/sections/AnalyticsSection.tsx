import React, { useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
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

export function AnalyticsSection() {
    const { transactions } = useExpenseStore();

    const stats = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const monthlyTransactions = transactions.filter((t) => {
            const date = new Date(t.date);
            return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        });

        let totalIncome = 0;
        let totalExpense = 0;
        let totalTransfers = 0;

        monthlyTransactions.forEach((t) => {
            if (t.type === 'income') totalIncome += t.amount;
            if (t.type === 'expense') totalExpense += t.amount;
            if (t.type === 'transfer') totalTransfers += t.amount;
        });

        // Category breakdown
        const categoryBreakdown: Record<string, { total: number; count: number }> = {};
        monthlyTransactions
            .filter((t) => t.type === 'expense')
            .forEach((t) => {
                if (!categoryBreakdown[t.category]) {
                    categoryBreakdown[t.category] = { total: 0, count: 0 };
                }
                categoryBreakdown[t.category].total += t.amount;
                categoryBreakdown[t.category].count += 1;
            });

        // Daily breakdown
        const dailyBreakdown: Record<string, { income: number; expense: number }> = {};
        monthlyTransactions.forEach((t) => {
            const dateStr = new Date(t.date).toISOString().split('T')[0];
            if (!dailyBreakdown[dateStr]) {
                dailyBreakdown[dateStr] = { income: 0, expense: 0 };
            }
            if (t.type === 'income') dailyBreakdown[dateStr].income += t.amount;
            if (t.type === 'expense') dailyBreakdown[dateStr].expense += t.amount;
        });

        return {
            totalIncome,
            totalExpense,
            totalTransfers,
            net: totalIncome - totalExpense,
            categoryBreakdown: Object.entries(categoryBreakdown)
                .sort(([, a], [, b]) => b.total - a.total)
                .slice(0, 5),
            dailyBreakdown,
            transactionCount: monthlyTransactions.length,
        };
    }, [transactions]);

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>{"// analytics"}</Text>
                </View>

                {/* Summary Cards */}
                <View style={styles.summaryContainer}>
                    {/* Total Income */}
                    <View style={styles.card}>
                        <Text style={styles.cardLabel}>📈 income</Text>
                        <Text style={[styles.cardValue, { color: COLORS.income }]}>
                            ${stats.totalIncome.toFixed(2)}
                        </Text>
                    </View>

                    {/* Total Expense */}
                    <View style={styles.card}>
                        <Text style={styles.cardLabel}>📉 expense</Text>
                        <Text style={[styles.cardValue, { color: COLORS.expense }]}>
                            ${stats.totalExpense.toFixed(2)}
                        </Text>
                    </View>

                    {/* Net Balance */}
                    <View style={styles.card}>
                        <Text style={styles.cardLabel}>💰 balance</Text>
                        <Text
                            style={[
                                styles.cardValue,
                                { color: stats.net >= 0 ? COLORS.income : COLORS.expense },
                            ]}
                        >
                            ${stats.net.toFixed(2)}
                        </Text>
                    </View>

                    {/* Transactions Count */}
                    <View style={styles.card}>
                        <Text style={styles.cardLabel}>🔄 count</Text>
                        <Text style={[styles.cardValue, { color: COLORS.primary }]}>
                            {stats.transactionCount}
                        </Text>
                    </View>
                </View>

                {/* Category Breakdown */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{"→ categories"}</Text>
                    {stats.categoryBreakdown.length === 0 ? (
                        <Text style={styles.emptyText}>{"no transactions this month"}</Text>
                    ) : (
                        stats.categoryBreakdown.map(([category, data], idx) => {
                            const percentage =
                                (data.total / stats.totalExpense) * 100 || 0;
                            return (
                                <View key={category} style={styles.categoryItem}>
                                    <View style={styles.categoryInfo}>
                                        <Text style={styles.categoryIndex}>{`[${idx + 1}]`}</Text>
                                        <View style={styles.categoryDetails}>
                                            <Text style={styles.categoryName}>{category}</Text>
                                            <Text style={styles.categoryCount}>
                                                {`${data.count} transactions`}
                                            </Text>
                                        </View>
                                    </View>
                                    <View style={styles.categoryStats}>
                                        <Text
                                            style={[
                                                styles.categoryAmount,
                                                { color: COLORS.expense },
                                            ]}
                                        >
                                            ${data.total.toFixed(2)}
                                        </Text>
                                        <Text style={styles.categoryPercent}>
                                            {percentage.toFixed(1)}%
                                        </Text>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </View>

                {/* Daily Trend */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{"→ daily trend"}</Text>
                    {Object.entries(stats.dailyBreakdown)
                        .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
                        .slice(0, 7)
                        .map(([date, data]) => {
                            const dateObj = new Date(date);
                            const displayDate = dateObj.toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                            });
                            return (
                                <View key={date} style={styles.dailyItem}>
                                    <Text style={styles.dailyDate}>{displayDate}</Text>
                                    <View style={styles.dailyValues}>
                                        <Text style={{ color: COLORS.income, fontSize: 11, fontFamily: 'Courier New' }}>
                                            +${data.income.toFixed(2)}
                                        </Text>
                                        <Text style={{ color: COLORS.expense, fontSize: 11, fontFamily: 'Courier New' }}>
                                            -${data.expense.toFixed(2)}
                                        </Text>
                                    </View>
                                </View>
                            );
                        })}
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
    summaryContainer: {
        paddingHorizontal: 16,
        marginBottom: 20,
    },
    card: {
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 12,
        marginBottom: 10,
    },
    cardLabel: {
        fontSize: 11,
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
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
        marginBottom: 12,
    },
    emptyText: {
        fontSize: 12,
        color: COLORS.textHint,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
    },
    categoryItem: {
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 10,
        marginBottom: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    categoryInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    categoryIndex: {
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        marginRight: 8,
    },
    categoryDetails: {
        flex: 1,
    },
    categoryName: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
    },
    categoryCount: {
        fontSize: 10,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        marginTop: 2,
    },
    categoryStats: {
        alignItems: 'flex-end',
    },
    categoryAmount: {
        fontSize: 12,
        fontWeight: '600',
        fontFamily: 'Courier New',
    },
    categoryPercent: {
        fontSize: 10,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        marginTop: 2,
    },
    dailyItem: {
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 10,
        marginBottom: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dailyDate: {
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
    },
    dailyValues: {
        alignItems: 'flex-end',
    },
});
