import React, { useMemo } from 'react';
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

export function BillsSection() {
    const { bills } = useExpenseStore();

    const billsStats = useMemo(() => {
        const activeBills = bills.filter((b) => b.isActive);
        const totalMonthly = activeBills
            .filter((b) => b.cycle === 'monthly')
            .reduce((sum, b) => sum + b.amount, 0);
        const totalYearly = activeBills
            .filter((b) => b.cycle === 'yearly')
            .reduce((sum, b) => sum + b.amount, 0);

        return {
            total: activeBills.length,
            totalMonthly,
            totalYearly,
            activeBills: activeBills.sort(
                (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
            ),
        };
    }, [bills]);

    const getDaysUntilDue = (dueDate: string): number => {
        const due = new Date(dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const diffTime = due.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const getStatusColor = (daysUntilDue: number) => {
        if (daysUntilDue < 0) return COLORS.expense; // Overdue
        if (daysUntilDue <= 3) return '#ef4444'; // Red - due soon
        if (daysUntilDue <= 7) return '#f59e0b'; // Amber - upcoming
        return COLORS.income; // Green - ok
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>{"// bills"}</Text>
                </View>

                {/* Summary Cards */}
                <View style={styles.summaryContainer}>
                    <View style={styles.card}>
                        <Text style={styles.cardLabel}>📋 total</Text>
                        <Text style={[styles.cardValue, { color: COLORS.primary }]}>
                            {billsStats.total}
                        </Text>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.cardLabel}>📅 monthly</Text>
                        <Text style={[styles.cardValue, { color: COLORS.expense }]}>
                            ${billsStats.totalMonthly.toFixed(2)}
                        </Text>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.cardLabel}>📆 yearly</Text>
                        <Text style={[styles.cardValue, { color: COLORS.expense }]}>
                            ${billsStats.totalYearly.toFixed(2)}
                        </Text>
                    </View>
                </View>

                {/* Bills List */}
                <View style={styles.billsSection}>
                    {billsStats.activeBills.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>{"// no bills yet"}</Text>
                            <Text style={styles.emptySubtext}>
                                {"add recurring bills to track"}
                            </Text>
                        </View>
                    ) : (
                        billsStats.activeBills.map((bill, idx) => {
                            const daysUntilDue = getDaysUntilDue(bill.dueDate.toString());
                            const statusColor = getStatusColor(daysUntilDue);

                            let statusLabel = '';
                            if (daysUntilDue < 0) {
                                statusLabel = `overdue ${Math.abs(daysUntilDue)} day${Math.abs(daysUntilDue) > 1 ? 's' : ''}`;
                            } else if (daysUntilDue === 0) {
                                statusLabel = 'due today';
                            } else if (daysUntilDue === 1) {
                                statusLabel = 'due tomorrow';
                            } else {
                                statusLabel = `due in ${daysUntilDue} days`;
                            }

                            return (
                                <View key={bill._id} style={styles.billCard}>
                                    <View style={styles.billHeader}>
                                        <Text style={styles.billIndex}>{`[${idx + 1}]`}</Text>
                                        <View style={styles.billTitle}>
                                            <Text style={styles.billName}>{bill.name}</Text>
                                            <Text style={styles.billCategory}>
                                                🏷️ {bill.category}
                                            </Text>
                                        </View>
                                        <View
                                            style={[
                                                styles.statusBadge,
                                                { backgroundColor: statusColor + '20', borderColor: statusColor },
                                            ]}
                                        >
                                            <Text
                                                style={[styles.statusText, { color: statusColor }]}
                                            >
                                                {statusLabel}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Amount and Frequency */}
                                    <View style={styles.billDetails}>
                                        <View style={styles.detailItem}>
                                            <Text style={styles.detailLabel}>amount</Text>
                                            <Text style={[styles.detailValue, { color: COLORS.expense }]}>
                                                ${bill.amount.toFixed(2)}
                                            </Text>
                                        </View>
                                        <View style={styles.detailItem}>
                                            <Text style={styles.detailLabel}>cycle</Text>
                                            <Text style={[styles.detailValue, { color: COLORS.primary }]}>
                                                {bill.cycle}
                                            </Text>
                                        </View>
                                        <View style={styles.detailItem}>
                                            <Text style={styles.detailLabel}>next due</Text>
                                            <Text style={styles.detailValue}>
                                                {new Date(bill.dueDate).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                })}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Actions */}
                                    <View style={styles.actions}>
                                        <TouchableOpacity style={styles.actionBtn}>
                                            <Text style={styles.actionText}>✏️ edit</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={[styles.actionBtn, styles.actionBtnDanger]}>
                                            <Text style={[styles.actionText, { color: COLORS.expense }]}>
                                                🗑️ delete
                                            </Text>
                                        </TouchableOpacity>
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
    summaryContainer: {
        paddingHorizontal: 16,
        marginBottom: 20,
        flexDirection: 'row',
    },
    card: {
        flex: 1,
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 10,
        marginRight: 8,
    },
    cardLabel: {
        fontSize: 9,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
        marginBottom: 4,
    },
    cardValue: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
    },
    billsSection: {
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
    billCard: {
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 12,
        marginBottom: 12,
    },
    billHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    billIndex: {
        fontSize: 11,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        marginRight: 8,
    },
    billTitle: {
        flex: 1,
    },
    billName: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
    },
    billCategory: {
        fontSize: 10,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        marginTop: 2,
    },
    statusBadge: {
        borderRadius: 6,
        borderWidth: 1,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    statusText: {
        fontSize: 9,
        fontWeight: '600',
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    billDetails: {
        flexDirection: 'row',
        marginBottom: 10,
        justifyContent: 'space-between',
    },
    detailItem: {
        flex: 1,
    },
    detailLabel: {
        fontSize: 9,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
        marginBottom: 2,
    },
    detailValue: {
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
    },
    actions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionBtn: {
        flex: 1,
        backgroundColor: COLORS.primaryGlow,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: COLORS.primary,
        paddingVertical: 6,
        alignItems: 'center',
    },
    actionBtnDanger: {
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderColor: COLORS.expense,
    },
    actionText: {
        fontSize: 10,
        fontWeight: '600',
        color: COLORS.primary,
        fontFamily: 'Courier New',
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
