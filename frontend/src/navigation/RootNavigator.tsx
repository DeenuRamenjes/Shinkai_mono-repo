import React, { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { useAuthStore } from '../state/auth.store';
import { useThemeStore } from '../state/theme.store';
import LoginScreen from '../ui/screens/LoginScreen';
import NotesScreen from '../ui/screens/NotesScreen';
import TimelineScreen from '../ui/screens/TimelineScreen';
import ProfileScreen from '../ui/screens/ProfileScreen';
import SettingsScreen from '../ui/screens/SettingsScreen';
import { ExpenseNavigator } from '../modules/expenses/navigation/ExpenseNavigator';
import { SplashScreen } from '../ui/components/SplashScreen';
import { StickyNote, CreditCard, History, User, Settings as SettingsIcon, Menu } from 'lucide-react-native';
import CustomSidebar from './CustomSidebar';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

const MainTabs = () => {
    const { colors, accentColor } = useThemeStore();

    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: '#050505',
                    borderTopWidth: 1,
                    borderTopColor: 'rgba(255,255,255,0.05)',
                    paddingTop: 5,
                    height: 70,
                    paddingBottom: 15,
                },
                tabBarActiveTintColor: accentColor,
                tabBarInactiveTintColor: 'rgba(255,255,255,0.3)',
                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: '600',
                }
            }}
        >
            <Tab.Screen
                name="Notes"
                component={NotesScreen}
                options={{
                    tabBarIcon: ({ color }) => <StickyNote size={22} color={color} />,
                }}
            />
            <Tab.Screen
                name="Expense"
                component={ExpenseNavigator}
                options={{
                    tabBarIcon: ({ color }) => <CreditCard size={22} color={color} />,
                    headerShown: false,
                }}
            />
            <Tab.Screen
                name="Timeline"
                component={TimelineScreen}
                options={{
                    tabBarIcon: ({ color }) => <History size={22} color={color} />,
                }}
            />
            {/* <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{
                    tabBarIcon: ({ color }) => <User size={22} color={color} />,
                }}
            />
            <Tab.Screen
                name="Settings"
                component={SettingsScreen}
                options={{
                    tabBarIcon: ({ color }) => <SettingsIcon size={22} color={color} />,
                }}
            /> */}
        </Tab.Navigator>
    );
};

const DrawerNavigator = () => {
    const { colors, accentColor } = useThemeStore();

    return (
        <Drawer.Navigator
            drawerContent={(props) => <CustomSidebar {...props} />}
            screenOptions={({ navigation }) => ({
                headerStyle: {
                    backgroundColor: '#050505',
                    borderBottomWidth: 1,
                    borderBottomColor: 'rgba(255,255,255,0.05)',
                    elevation: 0,
                    shadowOpacity: 0,
                },
                headerTitleStyle: {
                    color: colors.text,
                    fontSize: 14,
                    fontWeight: '900',
                    letterSpacing: 2,
                },
                headerLeft: () => (
                    <TouchableOpacity
                        onPress={() => navigation.toggleDrawer()}
                        style={{ marginLeft: 20 }}
                    >
                        <Menu size={24} color={colors.text} />
                    </TouchableOpacity>
                ),
                drawerStyle: {
                    width: 300,
                },
                drawerActiveTintColor: accentColor,
                drawerInactiveTintColor: colors.textSecondary,
                drawerLabelStyle: {
                    marginLeft: -10,
                }
            })}
        >
            <Drawer.Screen
                name="Dashboard"
                component={MainTabs}
                options={{
                    title: 'SHINKAI CORE',
                    drawerIcon: ({ color }) => <StickyNote size={20} color={color} />
                }}
            />
            <Drawer.Screen
                name="Personal Info"
                component={ProfileScreen}
                options={{
                    drawerIcon: ({ color }) => <User size={20} color={color} />
                }}
            />
            <Drawer.Screen
                name="App Settings"
                component={SettingsScreen}
                options={{
                    drawerIcon: ({ color }) => <SettingsIcon size={20} color={color} />
                }}
            />
        </Drawer.Navigator>
    );
};

export const RootNavigator = () => {
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const [isAppReady, setIsAppReady] = useState(false);

    if (!isAppReady) {
        return <SplashScreen onFinish={() => setIsAppReady(true)} />;
    }

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {!isAuthenticated ? (
                    <Stack.Screen name="Login" component={LoginScreen} />
                ) : (
                    <Stack.Screen name="Main" component={DrawerNavigator} />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default RootNavigator;
