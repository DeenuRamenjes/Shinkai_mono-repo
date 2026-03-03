import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CustomTabNavigator } from './CustomTabNavigator';

// Screens
import ExpenseDashboard from '../screens/ExpenseDashboard';
import {
    AddTransactionScreen,
    CategoriesScreen,
    AccountsScreen,
    SettingsScreen,
} from '../screens/index';

// Sections
import { TransactionsSection } from '../sections/TransactionsSection';
import { BudgetsSection } from '../sections/BudgetsSection';
import { AnalyticsSection } from '../sections/AnalyticsSection';
import { BillsSection } from '../sections/BillsSection';

export type ExpenseStackParamList = {
    Dashboard: undefined;
    AddTransaction: { type?: 'expense' | 'income' | 'transfer' };
    TransactionDetail: { id: string };
    Categories: undefined;
    Accounts: undefined;
    Settings: undefined;
};

const Stack = createNativeStackNavigator<ExpenseStackParamList>();

function ExpenseTopTabNavigator() {
    const tabs = [
        { name: 'Transactions', label: '→ transactions', component: TransactionsSection },
        { name: 'Budgets', label: '→ budgets', component: BudgetsSection },
        { name: 'Analytics', label: '→ analytics', component: AnalyticsSection },
        { name: 'Bills', label: '→ bills', component: BillsSection },
    ];

    return <CustomTabNavigator tabs={tabs} />;
}

export function ExpenseNavigator() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Group>
                <Stack.Screen
                    name="Dashboard"
                    component={ExpenseTopTabNavigator}
                    options={{ headerShown: false }}
                />
                <Stack.Screen
                    name="AddTransaction"
                    component={AddTransactionScreen}
                    options={{
                        presentation: 'modal',
                    }}
                />
                <Stack.Screen
                    name="Categories"
                    component={CategoriesScreen}
                    options={{
                        headerShown: true,
                        title: 'Categories',
                        headerStyle: {
                            backgroundColor: '#030303',
                        },
                        headerTintColor: '#a855f7',
                    }}
                />
                <Stack.Screen
                    name="Accounts"
                    component={AccountsScreen}
                    options={{
                        headerShown: true,
                        title: 'Accounts',
                        headerStyle: {
                            backgroundColor: '#030303',
                        },
                        headerTintColor: '#a855f7',
                    }}
                />
                <Stack.Screen
                    name="Settings"
                    component={SettingsScreen}
                    options={{
                        headerShown: true,
                        title: 'Settings',
                        headerStyle: {
                            backgroundColor: '#030303',
                        },
                        headerTintColor: '#a855f7',
                    }}
                />
            </Stack.Group>
        </Stack.Navigator>
    );
}

export default ExpenseNavigator;
