// Timeline Event Types
export type TimelineEventType = 'note' | 'task' | 'habit' | 'expense' | 'health' | 'memory' | 'vault';
export type ImportanceLevel = 'low' | 'medium' | 'high' | 'critical';
export type ReminderFrequency = 'once' | 'daily' | 'weekly' | 'monthly';
export type MoodType = 'terrible' | 'bad' | 'okay' | 'good' | 'great';

export interface TimelineReminder {
    reminderId: string;
    eventId: string;
    reminderTime: number; // timestamp for when to remind
    frequency: ReminderFrequency;
    isActive: boolean;
    lastTriggered?: number;
    notificationSent?: boolean;
}

export interface TimelineMetadata {
    tags?: string[];
    value?: string;
    status?: 'pending' | 'completed' | 'in-progress';
    category?: string;
    [key: string]: any;
}

export interface TimelineEvent {
    eventId: string;
    type: TimelineEventType;
    title: string;
    description?: string;
    timestamp: number;
    day: string; // ISO date string (YYYY-MM-DD)
    sourceModule: string; // Notes, Tasks, Expenses, Health, etc.
    metadata: TimelineMetadata;
    importance?: ImportanceLevel;
    isHighlighted: boolean;
    isEncrypted: boolean;
    linkedId: string; // Reference to original record
    reminderIds?: string[]; // Array of reminder IDs
    photo?: string;
    createdAt: string;
    updatedAt: string;
}

export interface DayOverview {
    day: string;
    events: TimelineEvent[];
    eventCount: number;
    totalExpenses?: number;
    completedTasks?: number;
    habitsDone?: number;
    habitsMissed?: number;
    mood?: 'great' | 'good' | 'okay' | 'bad' | 'terrible';
    summary?: string;
}

export interface MonthSummary {
    month: string; // YYYY-MM
    days: DayOverview[];
    eventDensity: Record<string, number>; // day -> count
    highlights: TimelineEvent[];
    totalEvents: number;
    totalExpenses?: number;
    completedTasks?: number;
}

export interface YearSummary {
    year: string; // YYYY
    months: MonthSummary[];
    highlights: TimelineEvent[];
    majorMemories: TimelineEvent[];
    totalEvents: number;
    eventsByType: Record<TimelineEventType, number>;
}

export interface TimelineFilter {
    moduleTypes: TimelineEventType[];
    tags: string[];
    importance: ImportanceLevel[];
    includeEncrypted: boolean;
    fromDate?: string;
    toDate?: string;
}

export interface TimelineSearchResult {
    event: TimelineEvent;
    matchedField: string;
    matchPosition: number;
}

export interface TimelineState {
    // Data
    events: TimelineEvent[];
    reminders: TimelineReminder[];
    selectedDay?: string;
    selectedMonth?: string;
    selectedYear?: string;

    // UI State
    filter: TimelineFilter;
    searchQuery: string;
    searchResults: TimelineSearchResult[];
    isLoading: boolean;
    error?: string;

    // View
    currentView: 'timeline' | 'day' | 'month' | 'year' | 'search';
    sortOrder: 'asc' | 'desc';
}
