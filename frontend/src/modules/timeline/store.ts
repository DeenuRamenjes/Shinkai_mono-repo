import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    TimelineEvent,
    TimelineFilter,
    TimelineSearchResult,
    DayOverview,
    MonthSummary,
    YearSummary,
    TimelineState,
    ImportanceLevel,
    TimelineEventType,
    TimelineReminder,
    ReminderFrequency,
} from './types';

interface TimelineStore extends TimelineState {
    // Event Management
    addEvent: (event: Omit<TimelineEvent, 'eventId' | 'createdAt' | 'updatedAt'>) => void;
    updateEvent: (eventId: string, updates: Partial<TimelineEvent>) => void;
    deleteEvent: (eventId: string) => void;
    highlightEvent: (eventId: string) => void;
    setEvents: (events: TimelineEvent[]) => void;
    setReminders: (reminders: TimelineReminder[]) => void;

    // View Navigation
    setCurrentView: (view: TimelineState['currentView']) => void;
    setSelectedDay: (day: string) => void;
    setSelectedMonth: (month: string) => void;
    setSelectedYear: (year: string) => void;

    // Filtering
    setFilter: (filter: Partial<TimelineFilter>) => void;
    resetFilter: () => void;
    applyFilter: () => TimelineEvent[];

    // Search
    setSearchQuery: (query: string) => void;
    performSearch: (query: string) => TimelineSearchResult[];
    clearSearch: () => void;

    // Data Aggregation
    getDayOverview: (day: string) => DayOverview;
    getMonthSummary: (month: string) => MonthSummary;
    getYearSummary: (year: string) => YearSummary;
    getHighlights: () => TimelineEvent[];

    // Sorting
    setSortOrder: (order: 'asc' | 'desc') => void;

    // Utility
    getEventsByType: (type: TimelineEventType) => TimelineEvent[];
    getEventsByTag: (tag: string) => TimelineEvent[];
    clearTimeline: () => void;

    // Reminder Management
    addReminder: (eventId: string, reminderTime: number, frequency: ReminderFrequency) => void;
    updateReminder: (reminderId: string, updates: Partial<TimelineReminder>) => void;
    deleteReminder: (reminderId: string) => void;
    getRemindersByEvent: (eventId: string) => TimelineReminder[];
    getActiveReminders: () => TimelineReminder[];
    getRemindersByDay: (day: string) => TimelineReminder[];
    getAllReminders: () => TimelineReminder[];
    triggerReminder: (reminderId: string) => void;
}

const defaultFilter: TimelineFilter = {
    moduleTypes: ['note', 'task', 'habit', 'expense', 'health', 'memory'],
    tags: [],
    importance: ['low', 'medium', 'high', 'critical'],
    includeEncrypted: false,
};

export const useTimelineStore = create<TimelineStore>()(
    persist(
        (set, get) => ({
            // Initial State
            events: [],
            reminders: [],
            filter: defaultFilter,
            searchQuery: '',
            searchResults: [],
            isLoading: false,
            currentView: 'timeline',
            sortOrder: 'desc',

            // Event Management
            addEvent: (event) => {
                const newEvent: TimelineEvent = {
                    ...event,
                    eventId: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                };
                set((state) => ({
                    events: [...state.events, newEvent],
                }));
            },

            updateEvent: (eventId, updates) => {
                set((state) => ({
                    events: state.events.map((e) =>
                        e.eventId === eventId
                            ? { ...e, ...updates, updatedAt: new Date().toISOString() }
                            : e
                    ),
                }));
            },

            deleteEvent: (eventId) => {
                set((state) => ({
                    events: state.events.filter((e) => e.eventId !== eventId),
                }));
            },

            highlightEvent: (eventId) => {
                set((state) => ({
                    events: state.events.map((e) =>
                        e.eventId === eventId
                            ? { ...e, isHighlighted: !e.isHighlighted }
                            : e
                    ),
                }));
            },

            // Offline Sync Support
            setEvents: (events) => set({ events }),
            setReminders: (reminders) => set({ reminders }),

            // View Navigation
            setCurrentView: (view) => set({ currentView: view }),
            setSelectedDay: (day) => set({ selectedDay: day, currentView: 'day' }),
            setSelectedMonth: (month) => set({ selectedMonth: month, currentView: 'month' }),
            setSelectedYear: (year) => set({ selectedYear: year, currentView: 'year' }),

            // Filtering
            setFilter: (filter) => {
                set((state) => ({
                    filter: { ...state.filter, ...filter },
                }));
            },

            resetFilter: () => {
                set({ filter: defaultFilter });
            },

            applyFilter: () => {
                const state = get();
                return state.events.filter((event) => {
                    // Type filter
                    if (!state.filter.moduleTypes.includes(event.type)) return false;

                    // Importance filter
                    if (event.importance && !state.filter.importance.includes(event.importance))
                        return false;

                    // Encrypted filter
                    if (!state.filter.includeEncrypted && event.isEncrypted) return false;

                    // Tag filter
                    if (state.filter.tags.length > 0) {
                        const hasTag = state.filter.tags.some((tag) =>
                            event.metadata.tags?.includes(tag)
                        );
                        if (!hasTag) return false;
                    }

                    // Date range filter
                    if (state.filter.fromDate) {
                        const eventDate = new Date(event.day).getTime();
                        const fromDate = new Date(state.filter.fromDate).getTime();
                        if (eventDate < fromDate) return false;
                    }

                    if (state.filter.toDate) {
                        const eventDate = new Date(event.day).getTime();
                        const toDate = new Date(state.filter.toDate).getTime();
                        if (eventDate > toDate) return false;
                    }

                    return true;
                });
            },

            // Search
            setSearchQuery: (query) => set({ searchQuery: query }),

            performSearch: (query) => {
                const state = get();
                if (!query.trim()) {
                    set({ searchResults: [] });
                    return [];
                }

                const q = query.toLowerCase();
                const results: TimelineSearchResult[] = [];

                state.events.forEach((event) => {
                    // Search in title
                    const titleMatch = event.title.toLowerCase().indexOf(q);
                    if (titleMatch !== -1) {
                        results.push({
                            event,
                            matchedField: 'title',
                            matchPosition: titleMatch,
                        });
                        return;
                    }

                    // Search in description
                    if (event.description) {
                        const descMatch = event.description.toLowerCase().indexOf(q);
                        if (descMatch !== -1) {
                            results.push({
                                event,
                                matchedField: 'description',
                                matchPosition: descMatch,
                            });
                            return;
                        }
                    }

                    // Search in tags
                    if (event.metadata.tags) {
                        const tagMatch = event.metadata.tags.find((tag) =>
                            tag.toLowerCase().includes(q)
                        );
                        if (tagMatch) {
                            results.push({
                                event,
                                matchedField: 'tag',
                                matchPosition: 0,
                            });
                            return;
                        }
                    }
                });

                set({ searchResults: results });
                return results;
            },

            clearSearch: () => {
                set({ searchQuery: '', searchResults: [] });
            },

            // Data Aggregation
            getDayOverview: (day) => {
                const state = get();
                const dayEvents = state.events
                    .filter((e) => e && e.day === day)
                    .sort((a, b) => b.timestamp - a.timestamp);

                const overview: DayOverview = {
                    day,
                    events: dayEvents,
                    eventCount: dayEvents.length,
                    totalExpenses: dayEvents
                        .filter((e) => e.type === 'expense')
                        .reduce((sum, e) => sum + parseFloat(e.metadata.value || '0'), 0),
                    completedTasks: dayEvents.filter(
                        (e) => e.type === 'task' && e.metadata.status === 'completed'
                    ).length,
                    habitsDone: dayEvents.filter((e) => e.type === 'habit').length,
                };

                return overview;
            },

            getMonthSummary: (month) => {
                const state = get();
                const monthEvents = state.events.filter((e) => e && e.day && e.day.startsWith(month));

                const dayMap: Record<string, DayOverview> = {};
                monthEvents.forEach((event) => {
                    if (!dayMap[event.day]) {
                        dayMap[event.day] = get().getDayOverview(event.day);
                    }
                });

                const summary: MonthSummary = {
                    month,
                    days: Object.values(dayMap).sort((a, b) =>
                        new Date(b.day).getTime() - new Date(a.day).getTime()
                    ),
                    eventDensity: Object.entries(dayMap).reduce(
                        (acc, [day, overview]) => {
                            acc[day] = overview.eventCount;
                            return acc;
                        },
                        {} as Record<string, number>
                    ),
                    highlights: monthEvents.filter((e) => e.isHighlighted),
                    totalEvents: monthEvents.length,
                    totalExpenses: monthEvents
                        .filter((e) => e.type === 'expense')
                        .reduce((sum, e) => sum + parseFloat(e.metadata.value || '0'), 0),
                };

                return summary;
            },

            getYearSummary: (year) => {
                const state = get();
                const yearEvents = state.events.filter((e) => e && e.day && e.day.startsWith(year));

                const monthMap: Record<string, MonthSummary> = {};
                for (let m = 1; m <= 12; m++) {
                    const month = `${year}-${String(m).padStart(2, '0')}`;
                    monthMap[month] = get().getMonthSummary(month);
                }

                const eventsByType = yearEvents.reduce(
                    (acc, e) => {
                        acc[e.type] = (acc[e.type] || 0) + 1;
                        return acc;
                    },
                    {} as Record<TimelineEventType, number>
                );

                const summary: YearSummary = {
                    year,
                    months: Object.values(monthMap),
                    highlights: yearEvents.filter((e) => e.isHighlighted),
                    majorMemories: yearEvents.filter(
                        (e) => e.type === 'memory' && e.importance === 'critical'
                    ),
                    totalEvents: yearEvents.length,
                    eventsByType,
                };

                return summary;
            },

            getHighlights: () => {
                const state = get();
                return state.events
                    .filter((e) => e.isHighlighted)
                    .sort((a, b) => b.timestamp - a.timestamp);
            },

            // Sorting
            setSortOrder: (order) => set({ sortOrder: order }),

            // Utility
            getEventsByType: (type) => {
                return get().events
                    .filter((e) => e.type === type)
                    .sort((a, b) => b.timestamp - a.timestamp);
            },

            getEventsByTag: (tag) => {
                return get().events
                    .filter((e) => e.metadata.tags?.includes(tag))
                    .sort((a, b) => b.timestamp - a.timestamp);
            },

            clearTimeline: () => {
                set({
                    events: [],
                    reminders: [],
                    searchResults: [],
                    searchQuery: '',
                });
            },

            // Reminder Management
            addReminder: (eventId, reminderTime, frequency) => {
                const newReminder: TimelineReminder = {
                    reminderId: `rem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    eventId,
                    reminderTime,
                    frequency,
                    isActive: true,
                    notificationSent: false,
                };
                set((state) => ({
                    reminders: [...state.reminders, newReminder],
                    events: state.events.map((e) =>
                        e.eventId === eventId
                            ? { ...e, reminderIds: [...(e.reminderIds || []), newReminder.reminderId] }
                            : e
                    ),
                }));
            },

            updateReminder: (reminderId, updates) => {
                set((state) => ({
                    reminders: state.reminders.map((r) =>
                        r.reminderId === reminderId ? { ...r, ...updates } : r
                    ),
                }));
            },

            deleteReminder: (reminderId) => {
                set((state) => {
                    const reminder = state.reminders.find((r) => r.reminderId === reminderId);
                    return {
                        reminders: state.reminders.filter((r) => r.reminderId !== reminderId),
                        events: state.events.map((e) =>
                            reminder && e.eventId === reminder.eventId
                                ? {
                                    ...e,
                                    reminderIds: (e.reminderIds || []).filter(
                                        (id) => id !== reminderId
                                    ),
                                }
                                : e
                        ),
                    };
                });
            },

            getRemindersByEvent: (eventId) => {
                return get().reminders.filter((r) => r.eventId === eventId);
            },

            getActiveReminders: () => {
                return get().reminders.filter((r) => r.isActive);
            },

            getRemindersByDay: (day) => {
                const state = get();
                const dayEvents = state.events.filter((e) => e.day === day);
                const eventIds = dayEvents.map((e) => e.eventId);
                return state.reminders.filter((r) => eventIds.includes(r.eventId) && r.isActive);
            },

            getAllReminders: () => {
                return get().reminders.filter((r) => r.isActive);
            },

            triggerReminder: (reminderId) => {
                const now = Date.now();
                set((state) => ({
                    reminders: state.reminders.map((r) =>
                        r.reminderId === reminderId
                            ? {
                                ...r,
                                notificationSent: true,
                                lastTriggered: now,
                            }
                            : r
                    ),
                }));
            },
        }),
        {
            name: 'timeline-store',
            storage: {
                getItem: async (name) => {
                    const data = await AsyncStorage.getItem(name);
                    return data ? JSON.parse(data) : null;
                },
                setItem: async (name, value) => {
                    await AsyncStorage.setItem(name, JSON.stringify(value));
                },
                removeItem: async (name) => {
                    await AsyncStorage.removeItem(name);
                },
            },
        }
    )
);
