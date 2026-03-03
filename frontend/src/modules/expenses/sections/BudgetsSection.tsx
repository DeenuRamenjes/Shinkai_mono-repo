import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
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

export function BudgetsSection() {
    const { budgets, calculateBudgetUsage } = useExpenseStore();

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>{"// budgets"}</Text>
                </View>

                {/* Budgets List */}
                <View style={styles.budgetsSection}>
                    {budgets.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>{"// no budgets yet"}</Text>
                            <Text style={styles.emptySubtext}>{"add one to get started"}</Text>
                        </View>
                    ) : (
                        budgets.map((budget, idx) => {
                            const usage = calculateBudgetUsage(budget._id);
                            const percentage = (usage / budget.limit) * 100;
                            const isExceeded = usage > budget.limit;

                            return (
                                <View key={budget._id} style={styles.budgetCard}>
                                    <View style={styles.budgetHeader}>
                                        <Text style={styles.budgetIndex}>{`[${idx + 1}]`}</Text>
                                        <View style={styles.budgetTitle}>
                                            <Text style={styles.budgetName}>{budget.name}</Text>
                                            <Text style={styles.budgetPeriod}>
                                                {budget.period === 'monthly' ? '📅 monthly' : '📅 yearly'}
                                            </Text>
                                        </View>
                                        <Text
                                            style={[
                                                styles.budgetStatus,
                                                isExceeded && { color: COLORS.expense },
                                            ]}
                                        >
                                            {isExceeded ? '⚠️' : '✓'}
                                        </Text>
                                    </View>

                                    {/* Progress Bar */}
                                    <View style={styles.progressContainer}>
                                        <View
                                            style={[
                                                styles.progressBar,
                                                {
                                                    width: `${Math.min(percentage, 100)}%`,
                                                    backgroundColor: isExceeded
                                                        ? COLORS.expense
                                                        : percentage > 80
                                                          ? COLORS.income
                                                          : COLORS.primary,
                                                },
                                            ]}
                                        />
                                    </View>

                                    {/* Stats */}
                                    <View style={styles.stats}>
                                        <Text style={styles.statText}>
                                            spent: ${usage.toFixed(2)}
                                        </Text>
                                        <Text style={styles.statText}>
                                            limit: ${budget.limit.toFixed(2)}
                                        </Text>
                                        <Text
                                            style={[
                                                styles.statText,
                                                { color: isExceeded ? COLORS.expense : COLORS.income },
                                            ]}
                                        >
                                            {isExceeded
                                                ? `over: $${(usage - budget.limit).toFixed(2)}`
                                                : `left: $${(budget.limit - usage).toFixed(2)}`}
                                        </Text>
                                    </View>
                                </View>
                            );
                        })
                    )}
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Add Button */}
            <TouchableOpacity style={styles.fab}>
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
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
    budgetsSection: {
        paddingHorizontal: 16,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 14,
        color: COLORS.textHint,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 12,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
    },
    budgetCard: {
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 14,
        marginBottom: 12,
    },
    budgetHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    budgetIndex: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        marginRight: 8,
    },
    budgetTitle: {
        flex: 1,
    },
    budgetName: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
    },
    budgetPeriod: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        marginTop: 2,
    },
    budgetStatus: {
        fontSize: 16,
        color: COLORS.income,
    },
    progressContainer: {
        height: 8,
        backgroundColor: COLORS.border,
        borderRadius: 4,
        overflow: 'hidden',
        marginBottom: 10,
    },
    progressBar: {
        height: '100%',
        borderRadius: 4,
    },
    stats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    statText: {
        fontSize: 10,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 16,
        width: 54,
        height: 54,
        borderRadius: 8,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
        borderWidth: 1,
        borderColor: 'rgba(168, 85, 247, 0.3)',
    },
    fabText: {
        fontSize: 28,
        color: '#fff',
        fontWeight: '700',
    },
});
