import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const COLORS = {
    bg: '#030303',
    bgLight: 'rgba(255, 255, 255, 0.03)',
    border: 'rgba(168, 85, 247, 0.1)',
    text: '#ffffff',
    textMuted: '#9ca3af',
    primary: '#a855f7',
};

interface Tab {
    name: string;
    label: string;
    component: React.ComponentType<any>;
}

interface CustomTabNavigatorProps {
    tabs: Tab[];
}

export function CustomTabNavigator({ tabs }: CustomTabNavigatorProps) {
    const [activeTab, setActiveTab] = useState(0);
    const ActiveComponent = tabs[activeTab].component;

    return (
        <View style={styles.container}>
            {/* Tab Bar */}
            <View style={styles.tabBar}>
                {tabs.map((tab, index) => (
                    <TouchableOpacity
                        key={tab.name}
                        style={[
                            styles.tab,
                            activeTab === index && styles.activeTab,
                        ]}
                        onPress={() => setActiveTab(index)}
                    >
                        <Text
                            style={[
                                styles.tabLabel,
                                activeTab === index && styles.activeTabLabel,
                            ]}
                        >
                            {tab.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Indicator */}
            <View style={[styles.indicator, { left: `${(activeTab * 100) / tabs.length}%`, width: `${100 / tabs.length}%` }]} />

            {/* Tab Content */}
            <View style={styles.content}>
                <ActiveComponent />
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
        borderBottomColor: COLORS.border,
    },
    tab: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeTab: {
        borderBottomWidth: 3,
        borderBottomColor: COLORS.primary,
    },
    tabLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.textMuted,
        textTransform: 'lowercase',
        fontFamily: 'Courier New',
        letterSpacing: 0.3,
    },
    activeTabLabel: {
        color: COLORS.primary,
    },
    indicator: {
        height: 3,
        backgroundColor: COLORS.primary,
    },
    content: {
        flex: 1,
    },
});
