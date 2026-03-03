import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    SafeAreaView,
} from 'react-native';
import { useExpenseStore } from '../store';

const { width } = Dimensions.get('window');

// Hacker/Terminal themed colors
const COLORS = {
    bg: '#030303',
    bgAlt: '#0a0a0a',
    bgLight: 'rgba(255, 255, 255, 0.03)',
    border: 'rgba(168, 85, 247, 0.1)',
    borderActive: 'rgba(168, 85, 247, 0.3)',
    text: '#ffffff',
    textMuted: '#9ca3af',
    textHint: '#6b7280',
    primary: '#a855f7',
    primaryGlow: 'rgba(168, 85, 247, 0.2)',
    expense: '#ef4444',
    income: '#10b981',
    transfer: '#3b82f6',
};

const FONTS = {
    mono: 'Courier New',
    monoAlt: 'Menlo',
};

interface SummaryCardProps {
    label: string;
    amount: number;
    currency: string;
    color: string;
    icon: string;
}

function SummaryCard({ label, amount, currency, color, icon }: SummaryCardProps) {
    return (
        <View style={[styles.summaryCard, { borderLeftColor: color }]}>
            <View style={styles.summaryHeader}>
                <Text style={styles.summaryLabel}>{label}</Text>
                <Text style={[{ color }, { fontSize: 16 }]}>
                    {icon === 'wallet' && '💰'}
                    {icon === 'trending-up' && '📈'}
                    {icon === 'trending-down' && '📉'}
                </Text>
            </View>
            <Text style={styles.summaryAmount}>
                {currency} {amount.toFixed(2)}
            </Text>
        </View>
    );
}

function QuickAction({
    label,
    icon,
    onPress,
}: {
    label: string;
    icon: string;
    onPress: () => void;
}) {
    return (
        <TouchableOpacity 
            style={styles.quickAction} 
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={styles.quickActionIcon}>
                <Text style={{ fontSize: 20 }}>
                    {icon === 'minus-circle' && '💸'}
                    {icon === 'plus-circle' && '💵'}
                    {icon === 'arrow-right-circle' && '🔄'}
                    {icon === 'layers' && '🏷️'}
                </Text>
            </View>
            <Text style={styles.quickActionLabel}>{label}</Text>
        </TouchableOpacity>
    );
}

export default function ExpenseDashboard() {
    const [analytics, setAnalytics] = useState<any>(null);

    const storeData = useExpenseStore();
    const { calculateAnalytics, settings, transactions, accounts } = storeData;

    useEffect(() => {
        const data = calculateAnalytics();
        setAnalytics(data);
    }, [transactions, accounts, calculateAnalytics]);

    const currency = settings?.currency || 'INR';

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>{"// expense tracker"}</Text>
                        <Text style={styles.date}>
                            {`[${new Date().toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: '2-digit',
                            })}]`}
                        </Text>
                    </View>
                </View>

                {/* Summary Cards */}
                <View style={styles.summarySection}>
                    <Text style={styles.sectionTitle}>{"→ overview"}</Text>
                    <SummaryCard
                        label="total_balance"
                        amount={analytics?.totalBalance || 0}
                        currency={currency}
                        color={COLORS.primary}
                        icon="wallet"
                    />
                    <View style={styles.summaryRow}>
                        <View style={{ flex: 1, marginRight: 8 }}>
                            <SummaryCard
                                label="income_month"
                                amount={analytics?.thisMonthIncome || 0}
                                currency={currency}
                                color={COLORS.income}
                                icon="trending-up"
                            />
                        </View>
                        <View style={{ flex: 1, marginLeft: 8 }}>
                            <SummaryCard
                                label="expense_month"
                                amount={analytics?.thisMonthExpense || 0}
                                currency={currency}
                                color={COLORS.expense}
                                icon="trending-down"
                            />
                        </View>
                    </View>
                </View>

                {/* Quick Actions */}
                <View style={styles.quickActionSection}>
                    <Text style={styles.sectionTitle}>{"→ quick_actions"}</Text>
                    <View style={styles.quickActionGrid}>
                        <QuickAction
                            label="$ expense"
                            icon="minus-circle"
                            onPress={() => console.log('Add expense')}
                        />
                        <QuickAction
                            label="+ income"
                            icon="plus-circle"
                            onPress={() => console.log('Add income')}
                        />
                        <QuickAction
                            label="⟷ transfer"
                            icon="arrow-right-circle"
                            onPress={() => console.log('Add transfer')}
                        />
                        <QuickAction
                            label="# tags"
                            icon="layers"
                            onPress={() => console.log('Manage categories')}
                        />
                    </View>
                </View>

                {/* Recent Transactions */}
                <View style={styles.recentSection}>
                    <View style={styles.recentHeader}>
                        <Text style={styles.sectionTitle}>{"→ recent"}</Text>
                        <TouchableOpacity onPress={() => console.log('View all transactions')}>
                            <Text style={styles.viewAll}>view_all →</Text>
                        </TouchableOpacity>
                    </View>

                    {transactions.length === 0 ? (
                        <Text style={styles.emptyState}>{"// no transactions yet"}</Text>
                    ) : (
                        transactions.slice(0, 5).map((transaction, index) => (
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
                                <View style={styles.transactionLeft}>
                                    <Text style={styles.transactionIndex}>{`[${index + 1}]`}</Text>
                                    <View>
                                        <Text style={styles.transactionCategory}>
                                            {transaction.category}
                                        </Text>
                                        <Text style={styles.transactionDate}>
                                            {new Date(transaction.date).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                            })}
                                        </Text>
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
                                    {transaction.type === 'expense' ? '- ' : transaction.type === 'income' ? '+ ' : '⟷ '}
                                    {currency} {transaction.amount.toFixed(2)}
                                </Text>
                            </View>
                        ))
                    )}
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Floating Action Button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => console.log('Add transaction')}
            >
                <Text style={{ fontSize: 28, color: '#fff' }}>+</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginTop: 20,
        marginBottom: 24,
    },
    greeting: {
        fontSize: 24,
        fontWeight: '700',
        color: COLORS.text,
        marginBottom: 4,
        fontFamily: 'Courier New',
        letterSpacing: 0.5,
    },
    date: {
        fontSize: 13,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
    },
    settingsButton: {
        padding: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.borderActive,
        backgroundColor: COLORS.primaryGlow,
    },
    summarySection: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.primary,
        marginBottom: 12,
        fontFamily: 'Courier New',
        letterSpacing: 0.5,
    },
    summaryCard: {
        backgroundColor: COLORS.bgLight,
        borderRadius: 10,
        borderLeftWidth: 3,
        borderTopWidth: 1,
        borderRightWidth: 1,
        borderBottomWidth: 1,
        borderTopColor: COLORS.border,
        borderRightColor: COLORS.border,
        borderBottomColor: COLORS.border,
        padding: 14,
        marginBottom: 10,
    },
    summaryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    summaryLabel: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontWeight: '500',
        fontFamily: 'Courier New',
        textTransform: 'lowercase',
        letterSpacing: 0.4,
    },
    summaryAmount: {
        fontSize: 20,
        fontWeight: '700',
        color: COLORS.text,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
    },
    summaryRow: {
        flexDirection: 'row',
    },
    quickActionSection: {
        marginBottom: 24,
    },
    quickActionGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    quickAction: {
        width: '48%',
        backgroundColor: COLORS.bgLight,
        borderRadius: 10,
        padding: 14,
        marginBottom: 10,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    quickActionIcon: {
        marginBottom: 8,
    },
    quickActionLabel: {
        fontSize: 11,
        color: COLORS.text,
        fontWeight: '600',
        fontFamily: 'Courier New',
        letterSpacing: 0.4,
        textTransform: 'lowercase',
    },
    recentSection: {
        marginBottom: 16,
    },
    recentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    viewAll: {
        fontSize: 11,
        color: COLORS.primary,
        fontWeight: '600',
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
    },
    emptyState: {
        paddingVertical: 32,
        textAlign: 'center',
        fontSize: 12,
        color: COLORS.textHint,
        fontFamily: 'Courier New',
        letterSpacing: 0.4,
    },
    emptyText: {
        fontSize: 12,
        color: COLORS.textHint,
        fontFamily: 'Courier New',
        letterSpacing: 0.4,
    },
    transactionIndex: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
        marginRight: 8,
    },
    transactionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingLeft: 12,
        borderLeftWidth: 3,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    transactionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    transactionIcon: {
        width: 36,
        height: 36,
        borderRadius: 6,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    transactionCategory: {
        fontSize: 13,
        fontWeight: '500',
        color: COLORS.text,
        marginBottom: 2,
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
    },
    transactionDate: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    transactionAmount: {
        fontSize: 13,
        fontWeight: '700',
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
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
        borderColor: 'rgba(168, 85, 247, 0.5)',
    },
});
