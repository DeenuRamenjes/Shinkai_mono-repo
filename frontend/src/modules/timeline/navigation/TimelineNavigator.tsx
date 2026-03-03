import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Calendar, BarChart3, Bell } from 'lucide-react-native';

// Main Timeline Sections
import { TimelineDashboard } from '../sections/TimelineDashboard';
import { TimelineMainSection } from '../sections/TimelineMainSection';
import { DayOverviewSection } from '../sections/DayOverviewSection';
import { MonthViewSection } from '../sections/MonthViewSection';
import { YearViewSection } from '../sections/YearViewSection';
import { TimelineFilterPanel } from '../sections/TimelineFilterPanel';
import { TimelineSearchView } from '../sections/TimelineSearchView';
import { RemindersManagementView } from '../sections/RemindersManagementView';

export type TimelineStackParamList = {
    Dashboard: undefined;
    Timeline: undefined;
    DayView: { day: string };
    MonthView: { month: string };
    YearView: { year: string };
};

const Stack = createNativeStackNavigator<TimelineStackParamList>();

const COLORS = {
    bg: '#030303',
    text: '#ffffff',
    primary: '#a855f7',
};

// Timeline Stack - with drilling down capability
function TimelineStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Screen
                name="Timeline"
                component={TimelineMainSection}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="DayView"
                component={DayOverviewSection}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="MonthView"
                component={MonthViewSection}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="YearView"
                component={YearViewSection}
                options={{ headerShown: false }}
            />
        </Stack.Navigator>
    );
}

// Main Tab Component
export function TimelineNavigator() {
    const [activeTab, setActiveTab] = React.useState<'dashboard' | 'timeline' | 'reminders' | 'filters' | 'search'>('dashboard');

    const renderTabBar = () => (
        <View style={styles.tabBar}>
            <TouchableOpacity
                style={[styles.tab, activeTab === 'dashboard' && styles.activeTab]}
                onPress={() => setActiveTab('dashboard')}
            >
                <Calendar size={14} color={activeTab === 'dashboard' ? COLORS.primary : `${COLORS.text}80`} strokeWidth={2} />
                <Text style={[styles.tabText, activeTab === 'dashboard' && styles.activeTabText]}>
                    dashboard
                </Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={[styles.tab, activeTab === 'timeline' && styles.activeTab]}
                onPress={() => setActiveTab('timeline')}
            >
                <BarChart3 size={14} color={activeTab === 'timeline' ? COLORS.primary : `${COLORS.text}80`} strokeWidth={2} />
                <Text style={[styles.tabText, activeTab === 'timeline' && styles.activeTabText]}>
                    timeline
                </Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={[styles.tab, activeTab === 'reminders' && styles.activeTab]}
                onPress={() => setActiveTab('reminders')}
            >
                <Bell size={14} color={activeTab === 'reminders' ? COLORS.primary : `${COLORS.text}80`} strokeWidth={2} />
                <Text style={[styles.tabText, activeTab === 'reminders' && styles.activeTabText]}>
                    reminders
                </Text>
            </TouchableOpacity>
            {/* <TouchableOpacity
                style={[styles.tab, activeTab === 'filters' && styles.activeTab]}
                onPress={() => setActiveTab('filters')}
            >
                <Text style={[styles.tabText, activeTab === 'filters' && styles.activeTabText]}>
                    filters
                </Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={[styles.tab, activeTab === 'search' && styles.activeTab]}
                onPress={() => setActiveTab('search')}
            >
                <Text style={[styles.tabText, activeTab === 'search' && styles.activeTabText]}>
                    search
                </Text>
            </TouchableOpacity> */}
        </View>
    );

    return (
        <View style={styles.container}>
            {renderTabBar()}
            <View style={styles.content}>
                {activeTab === 'dashboard' && <TimelineDashboard />}
                {activeTab === 'timeline' && <TimelineStack />}
                {activeTab === 'reminders' && <RemindersManagementView />}
                {/* {activeTab === 'filters' && <TimelineFilterPanel />}
                {activeTab === 'search' && <TimelineSearchView />} */}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },
    tabBar: {
        flexDirection: 'row',
        backgroundColor: COLORS.bg,
        borderBottomWidth: 1,
        borderBottomColor: `${COLORS.primary}33`,
        paddingHorizontal: 5,
        paddingTop: 8,
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 6,
        alignItems: 'center',
        justifyContent: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
        gap: 4,
    },
    activeTab: {
        borderBottomColor: COLORS.primary,
    },
    tabText: {
        fontSize: 10,
        fontFamily: 'Courier New',
        color: `${COLORS.text}80`,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
    activeTabText: {
        color: COLORS.primary,
        fontWeight: '700',
    },
    content: {
        flex: 1,
    },
});

export default TimelineNavigator;
