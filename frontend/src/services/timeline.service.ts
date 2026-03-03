import axios from 'axios';
import { useAuthStore } from '../state/auth.store';
import { CONFIG } from '../config/index';

const API_BASE_URL = CONFIG.API_BASE_URL;

export interface TimelineEvent {
    _id?: string;
    title: string;
    description?: string;
    date: string;
    startTime?: string;
    endTime?: string;
    category: 'work' | 'personal' | 'health' | 'finance' | 'other';
    mood?: 'excellent' | 'good' | 'neutral' | 'bad' | 'terrible';
    tags?: string[];
    notes?: string;
    isPrivate?: boolean;
    reminders?: string[];
    _lastModified?: number;
}

export interface TimelineReminder {
    _id?: string;
    title: string;
    description?: string;
    reminderTime: string;
    reminderType: 'once' | 'daily' | 'weekly' | 'monthly';
    priority: 'low' | 'medium' | 'high';
    isActive?: boolean;
    isCompleted?: boolean;
    completedAt?: string;
    eventId?: string;
    tags?: string[];
    _lastModified?: number;
}

class TimelineService {
    private baseURL = `${API_BASE_URL}/timeline`;

    private getHeaders() {
        const { token } = useAuthStore.getState();
        return {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        };
    }

    // ===== EVENTS =====

    async createEvent(data: TimelineEvent): Promise<TimelineEvent> {
        try {
            console.log('[TimelineService] Creating event with data:', data);
            const response = await axios.post(`${this.baseURL}/events`, data, {
                headers: this.getHeaders(),
            });
            console.log('[TimelineService] Event created, response:', response.data);
            return response.data;
        } catch (error: any) {
            console.error('[TimelineService] Create event failed:', error.response?.data || error.message);
            throw error;
        }
    }

    async getEvents(filters?: { startDate?: string; endDate?: string }): Promise<TimelineEvent[]> {
        try {
            const params = new URLSearchParams();
            if (filters?.startDate) params.append('startDate', filters.startDate);
            if (filters?.endDate) params.append('endDate', filters.endDate);

            const response = await axios.get(
                `${this.baseURL}/events${params.toString() ? '?' + params : ''}`,
                { headers: this.getHeaders() }
            );
            console.log('[TimelineService] Fetched events:', response.data?.length || 0, 'events');
            return response.data;
        } catch (error: any) {
            console.error('[TimelineService] Get events failed:', error.response?.data || error.message);
            throw error;
        }
    }

    async getEventById(id: string): Promise<TimelineEvent> {
        try {
            const response = await axios.get(`${this.baseURL}/events/${id}`, {
                headers: this.getHeaders(),
            });
            return response.data;
        } catch (error) {
            console.error('[TimelineService] Get event by ID failed:', error);
            throw error;
        }
    }

    async updateEvent(id: string, updates: Partial<TimelineEvent>): Promise<TimelineEvent> {
        try {
            const response = await axios.patch(`${this.baseURL}/events/${id}`, updates, {
                headers: this.getHeaders(),
            });
            return response.data;
        } catch (error) {
            console.error('[TimelineService] Update event failed:', error);
            throw error;
        }
    }

    async deleteEvent(id: string): Promise<void> {
        try {
            console.log('[TimelineService] Deleting event with id:', id);
            await axios.delete(`${this.baseURL}/events/${id}`, {
                headers: this.getHeaders(),
            });
            console.log('[TimelineService] Event deleted successfully');
        } catch (error: any) {
            console.error('[TimelineService] Delete event failed with status:', error.response?.status, 'error:', error.response?.data || error.message);
            throw error;
        }
    }

    // ===== REMINDERS =====

    async createReminder(data: TimelineReminder): Promise<TimelineReminder> {
        try {
            const response = await axios.post(`${this.baseURL}/reminders`, data, {
                headers: this.getHeaders(),
            });
            return response.data;
        } catch (error) {
            console.error('[TimelineService] Create reminder failed:', error);
            throw error;
        }
    }

    async getReminders(filters?: { isActive?: boolean }): Promise<TimelineReminder[]> {
        try {
            const params = new URLSearchParams();
            if (filters?.isActive !== undefined) params.append('isActive', String(filters.isActive));

            const response = await axios.get(
                `${this.baseURL}/reminders${params.toString() ? '?' + params : ''}`,
                { headers: this.getHeaders() }
            );
            return response.data;
        } catch (error) {
            console.error('[TimelineService] Get reminders failed:', error);
            throw error;
        }
    }

    async getReminderById(id: string): Promise<TimelineReminder> {
        try {
            const response = await axios.get(`${this.baseURL}/reminders/${id}`, {
                headers: this.getHeaders(),
            });
            return response.data;
        } catch (error) {
            console.error('[TimelineService] Get reminder by ID failed:', error);
            throw error;
        }
    }

    async updateReminder(id: string, updates: Partial<TimelineReminder>): Promise<TimelineReminder> {
        try {
            const response = await axios.patch(`${this.baseURL}/reminders/${id}`, updates, {
                headers: this.getHeaders(),
            });
            return response.data;
        } catch (error) {
            console.error('[TimelineService] Update reminder failed:', error);
            throw error;
        }
    }

    async completeReminder(id: string): Promise<TimelineReminder> {
        try {
            const response = await axios.post(
                `${this.baseURL}/reminders/${id}/complete`,
                {},
                { headers: this.getHeaders() }
            );
            return response.data;
        } catch (error) {
            console.error('[TimelineService] Complete reminder failed:', error);
            throw error;
        }
    }

    async deleteReminder(id: string): Promise<void> {
        try {
            await axios.delete(`${this.baseURL}/reminders/${id}`, {
                headers: this.getHeaders(),
            });
        } catch (error) {
            console.error('[TimelineService] Delete reminder failed:', error);
            throw error;
        }
    }
}

export const timelineService = new TimelineService();
