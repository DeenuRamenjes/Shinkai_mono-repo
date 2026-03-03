import React, { useMemo, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { useTimelineStore } from '../store';
import { Dialog } from './modals';
import { TimelineEvent } from '../types';
import { FileText, CheckCircle2, RotateCcw, CreditCard, Heart, Star, Lock, Edit2, Trash2, Plus } from 'lucide-react-native';
import { useOfflineTimeline } from '../../../services/offline.helpers';
import { useSync } from '../../../hooks/useSync';
import { timelineService } from '../../../services/timeline.service';

const COLORS = {
    bg: '#030303',
    bgLight: 'rgba(255, 255, 255, 0.03)',
    border: 'rgba(168, 85, 247, 0.1)',
    text: '#ffffff',
    textMuted: '#9ca3af',
    textHint: '#6b7280',
    primary: '#a855f7',
    primaryGlow: 'rgba(168, 85, 247, 0.2)',
    note: '#3b82f6',
    task: '#10b981',
    habit: '#f59e0b',
    expense: '#ef4444',
    health: '#ec4899',
    memory: '#fbbf24',
    vault: '#8b5cf6',
};

const getEventColor = (type: string): string => {
    return COLORS[type as keyof typeof COLORS] || COLORS.primary;
};

const getEventIcon = (type: string) => {
    const iconProps = { size: 16, color: '#ffffff', strokeWidth: 2 };
    const iconMap: Record<string, React.ReactNode> = {
        note: <FileText {...iconProps} />,
        task: <CheckCircle2 {...iconProps} />,
        habit: <RotateCcw {...iconProps} />,
        expense: <CreditCard {...iconProps} />,
        health: <Heart {...iconProps} />,
        memory: <Star {...iconProps} />,
        vault: <Lock {...iconProps} />,
    };
    return iconMap[type] || <FileText {...iconProps} />;
};

export function TimelineMainSection() {
    const { events, sortOrder, setSelectedDay, setCurrentView, highlightEvent, deleteEvent: deleteFromStore } = useTimelineStore();
    const { addEvent, deleteEvent } = useOfflineTimeline();
    const { isOnline, pendingCount, triggerSync } = useSync();
    
    const [selectedEventForEdit, setSelectedEventForEdit] = useState<string | null>(null);
    const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
    const [selectedDeleteId, setSelectedDeleteId] = useState<string | null>(null);
    const [selectedDeleteTitle, setSelectedDeleteTitle] = useState<string | null>(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newEventTitle, setNewEventTitle] = useState('');
    const [newEventCategory, setNewEventCategory] = useState<'work' | 'personal' | 'health' | 'finance' | 'other'>('personal');
    const [isCreating, setIsCreating] = useState(false);

    const groupedEvents = useMemo(() => {
        const sorted = [...events].sort((a, b) =>
            sortOrder === 'desc' ? b.timestamp - a.timestamp : a.timestamp - b.timestamp
        );

        const grouped: Record<string, TimelineEvent[]> = {};
        sorted.forEach((event) => {
            if (!grouped[event.day]) {
                grouped[event.day] = [];
            }
            grouped[event.day].push(event);
        });

        return grouped;
    }, [events, sortOrder]);

    const dayKeys = useMemo(() => {
        return Object.keys(groupedEvents).sort((a, b) =>
            sortOrder === 'desc'
                ? new Date(b).getTime() - new Date(a).getTime()
                : new Date(a).getTime() - new Date(b).getTime()
        );
    }, [groupedEvents, sortOrder]);

    const formatDate = (dateStr: string): string => {
        const date = new Date(dateStr);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (dateStr === today.toISOString().split('T')[0]) {
            return 'today';
        } else if (dateStr === yesterday.toISOString().split('T')[0]) {
            return 'yesterday';
        }

        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatTime = (timestamp: number): string => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
    };

    const handleDeleteEvent = (eventId: string, title: string) => {
        setSelectedDeleteId(eventId);
        setSelectedDeleteTitle(title);
        setDeleteDialogVisible(true);
    };

    const confirmDelete = async () => {
        if (selectedDeleteId) {
            try {
                console.log('[TimelineMainSection] DELETE BUTTON PRESSED');
                console.log('[TimelineMainSection] isOnline:', isOnline);
                console.log('[TimelineMainSection] selectedDeleteId:', selectedDeleteId);
                
                if (isOnline) {
                    // Online: Delete directly via API
                    console.log('[TimelineMainSection] ONLINE PATH - Deleting event via API:', selectedDeleteId);
                    await timelineService.deleteEvent(selectedDeleteId);
                    console.log('[TimelineMainSection] Event deleted via API successfully');
                    
                    // Remove from store and refresh
                    deleteFromStore(selectedDeleteId);
                    
                    // Fetch fresh list to ensure sync
                    const allEvents = await timelineService.getEvents();
                    const storeEvents = allEvents.map((event: any) => ({
                        eventId: event._id || event.id,
                        type: 'note' as const,
                        title: event.title,
                        description: event.description,
                        timestamp: new Date(event.date).getTime(),
                        day: new Date(event.date).toISOString().split('T')[0],
                        sourceModule: 'Timeline',
                        metadata: {
                            category: event.category,
                            tags: event.tags || [],
                            value: event.notes,
                        },
                        importance: 'medium' as const,
                        isHighlighted: false,
                        isEncrypted: false,
                        linkedId: event._id || event.id,
                        reminderIds: event.reminders || [],
                        createdAt: event.createdAt || new Date().toISOString(),
                        updatedAt: event.updatedAt || new Date().toISOString(),
                    }));
                    useTimelineStore.getState().setEvents(storeEvents);
                    Alert.alert('Success', 'Event deleted successfully');
                } else {
                    // Offline: Queue for sync
                    console.log('[TimelineMainSection] OFFLINE PATH - Queuing event deletion for sync');
                    deleteEvent(selectedDeleteId);
                    Alert.alert('Success', 'Event queued for deletion');
                }
            } catch (error: any) {
                console.error('[TimelineMainSection] DELETE EVENT ERROR:', error.message, error);
                console.log('[TimelineMainSection] Error stack:', error.stack);
                Alert.alert('Error', error.message || 'Failed to delete event');
            } finally {
                setDeleteDialogVisible(false);
                setSelectedDeleteId(null);
                setSelectedDeleteTitle(null);
            }
        }
    };

    const cancelDelete = () => {
        setDeleteDialogVisible(false);
        setSelectedDeleteId(null);
        setSelectedDeleteTitle(null);
    };

    const handleCreateEvent = async () => {
        if (!newEventTitle.trim()) {
            Alert.alert('Error', 'Please enter an event title');
            return;
        }

        try {
            setIsCreating(true);

            console.log('[TimelineMainSection] CREATE EVENT BUTTON PRESSED');
            console.log('[TimelineMainSection] isOnline:', isOnline);
            console.log('[TimelineMainSection] newEventTitle:', newEventTitle);

            if (isOnline) {
                // Online: Create directly via API
                console.log('[TimelineMainSection] ONLINE PATH - Creating event via API:', { title: newEventTitle, category: newEventCategory });
                const createdEvent = await timelineService.createEvent({
                    title: newEventTitle,
                    date: new Date().toISOString(),
                    category: newEventCategory,
                    startTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                });
                console.log('[TimelineMainSection] Event created via API, response:', createdEvent);
                
                // Refresh store to get all events including the newly created one
                const allEvents = await timelineService.getEvents();
                console.log('[TimelineMainSection] Fetched all events:', allEvents.length);
                // Convert API events to store format
                const storeEvents = allEvents.map((event: any) => ({
                    eventId: event._id || event.id,
                    type: 'note' as const,
                    title: event.title,
                    description: event.description,
                    timestamp: new Date(event.date).getTime(),
                    day: new Date(event.date).toISOString().split('T')[0],
                    sourceModule: 'Timeline',
                    metadata: {
                        category: event.category,
                        tags: event.tags || [],
                        value: event.notes,
                    },
                    importance: 'medium' as const,
                    isHighlighted: false,
                    isEncrypted: false,
                    linkedId: event._id || event.id,
                    reminderIds: event.reminders || [],
                    createdAt: event.createdAt || new Date().toISOString(),
                    updatedAt: event.updatedAt || new Date().toISOString(),
                }));
                useTimelineStore.getState().setEvents(storeEvents);
                Alert.alert('Success', `Event "${newEventTitle}" created successfully`);
            } else {
                // Offline: Queue for sync
                console.log('[TimelineMainSection] OFFLINE PATH - Queuing event for sync');
                await addEvent({
                    title: newEventTitle,
                    date: new Date().toISOString(),
                    category: newEventCategory,
                    startTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                });
                Alert.alert('Success', `Event "${newEventTitle}" queued for sync`);
            }

            setNewEventTitle('');
            setShowCreateForm(false);
        } catch (error: any) {
            console.error('[TimelineMainSection] CREATE EVENT ERROR:', error.message, error);
            console.log('[TimelineMainSection] Error stack:', error.stack);
            Alert.alert('Error', error.message || 'Failed to create event');
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>{"// timeline"}</Text>
                    <Text style={styles.subtitle}>
                        {`${events.length} events • ${isOnline ? 'online' : 'offline'}`}
                    </Text>
                </View>

                {/* Sync Status */}
                {pendingCount > 0 && (
                    <View style={styles.syncStatusContainer}>
                        <View style={styles.syncStatusContent}>
                            <Text style={styles.syncStatusText}>
                                {pendingCount} pending action{pendingCount !== 1 ? 's' : ''} • {isOnline ? 'syncing...' : 'waiting for connection'}
                            </Text>
                            {isOnline && (
                                <TouchableOpacity 
                                    style={styles.syncButton}
                                    onPress={triggerSync}
                                    disabled={isCreating}
                                >
                                    {isCreating ? (
                                        <ActivityIndicator size="small" color="#a855f7" />
                                    ) : (
                                        <Text style={styles.syncButtonText}>sync now</Text>
                                    )}
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                )}

                {/* Create Event Form */}
                {showCreateForm && (
                    <View style={styles.createFormContainer}>
                        <Text style={styles.formTitle}>Create Event</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Event title"
                            placeholderTextColor="#6b7280"
                            value={newEventTitle}
                            onChangeText={setNewEventTitle}
                            editable={!isCreating}
                        />
                        <View style={styles.categoryButtons}>
                            {['personal', 'work', 'health', 'finance', 'other'].map((cat) => (
                                <TouchableOpacity
                                    key={cat}
                                    style={[
                                        styles.categoryButton,
                                        newEventCategory === cat && styles.categoryButtonActive,
                                    ]}
                                    onPress={() => setNewEventCategory(cat as any)}
                                    disabled={isCreating}
                                >
                                    <Text
                                        style={[
                                            styles.categoryButtonText,
                                            newEventCategory === cat && styles.categoryButtonTextActive,
                                        ]}
                                    >
                                        {cat}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <View style={styles.formButtons}>
                            <TouchableOpacity
                                style={[styles.formButton, styles.formButtonCancel]}
                                onPress={() => {
                                    setShowCreateForm(false);
                                    setNewEventTitle('');
                                }}
                                disabled={isCreating}
                            >
                                <Text style={styles.formButtonText}>cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.formButton, styles.formButtonSubmit]}
                                onPress={handleCreateEvent}
                                disabled={isCreating || !newEventTitle.trim()}
                            >
                                {isCreating ? (
                                    <ActivityIndicator size="small" color="#ffffff" />
                                ) : (
                                    <Text style={styles.formButtonText}>create</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* Create Button */}
                {!showCreateForm && (
                    <TouchableOpacity 
                        style={styles.createButton}
                        onPress={() => setShowCreateForm(true)}
                    >
                        <Plus size={18} color="#ffffff" strokeWidth={2} />
                        <Text style={styles.createButtonText}>add event</Text>
                    </TouchableOpacity>
                )}

                {/* Timeline */}
                <View style={styles.timelineContainer}>
                    {dayKeys.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>{"// no events yet"}</Text>
                            <Text style={styles.emptySubtext}>
                                {"create notes, tasks, or log expenses"}
                            </Text>
                        </View>
                    ) : (
                        dayKeys.map((day, dayIdx) => (
                            <View key={day}>
                                {/* Day Separator */}
                                <TouchableOpacity
                                    style={styles.daySeparator}
                                    onPress={() => {
                                        setSelectedDay(day);
                                        setCurrentView('day');
                                    }}
                                >
                                    <Text style={styles.dateLabel}>{formatDate(day)}</Text>
                                    <Text style={styles.eventCount}>
                                        {groupedEvents[day].length} events
                                    </Text>
                                </TouchableOpacity>

                                {/* Events for this day */}
                                {groupedEvents[day].map((event, eventIdx) => {
                                    const eventColor = getEventColor(event.type);
                                    const isLast =
                                        eventIdx === groupedEvents[day].length - 1 &&
                                        dayIdx === dayKeys.length - 1;

                                    return (
                                        <View key={event.eventId} style={styles.eventWrapper}>
                                            {/* Timeline Dot */}
                                            <View
                                                style={[
                                                    styles.timelineDot,
                                                    { backgroundColor: eventColor },
                                                    event.isHighlighted && styles.highlightedDot,
                                                ]}
                                            />

                                            {/* Connecting Line */}
                                            {!isLast && (
                                                <View
                                                    style={[
                                                        styles.timelineLine,
                                                        { borderColor: eventColor },
                                                    ]}
                                                />
                                            )}

                                            {/* Event Card */}
                                            <TouchableOpacity style={[styles.eventCard, { borderLeftColor: eventColor }]}>
                                                <View style={styles.eventHeader}>
                                                    <View style={[styles.eventTypeIcon, { backgroundColor: eventColor }]}>
                                                        {getEventIcon(event.type)}
                                                    </View>
                                                    <View style={styles.eventTitleContainer}>
                                                        <Text style={styles.eventTitle}>
                                                            {event.title}
                                                        </Text>
                                                        <Text style={styles.eventTime}>
                                                            {formatTime(event.timestamp)} • {event.sourceModule}
                                                        </Text>
                                                    </View>
                                                    <TouchableOpacity
                                                        onPress={() =>
                                                            highlightEvent(event.eventId)
                                                        }
                                                    >
                                                        <Star 
                                                            size={18} 
                                                            color={event.isHighlighted ? '#fbbf24' : COLORS.textMuted}
                                                            fill={event.isHighlighted ? '#fbbf24' : 'none'}
                                                            strokeWidth={2}
                                                        />
                                                    </TouchableOpacity>
                                                </View>

                                                {/* Event Metadata */}
                                                {event.metadata && event.metadata.value && (
                                                    <Text
                                                        style={[
                                                            styles.metadataText,
                                                            { color: eventColor },
                                                        ]}
                                                    >
                                                        {event.metadata.value}
                                                    </Text>
                                                )}

                                                {/* Tags */}
                                                {event.metadata && event.metadata.tags && event.metadata.tags.length > 0 && (
                                                    <View style={styles.tagsContainer}>
                                                        {event.metadata.tags.slice(0, 2).map((tag) => (
                                                            <Text key={tag} style={styles.tag}>
                                                                #{tag}
                                                            </Text>
                                                        ))}
                                                        {event.metadata.tags.length > 2 && (
                                                            <Text style={styles.tag}>
                                                                +{event.metadata.tags.length - 2}
                                                            </Text>
                                                        )}
                                                    </View>
                                                )}

                                                {/* Status & Badges */}
                                                <View style={styles.badgesContainer}>
                                                    {event.isEncrypted && (
                                                        <Text style={styles.badge}>🔐</Text>
                                                    )}
                                                    {event.metadata && event.metadata.status && (
                                                        <Text style={[styles.badge, { color: eventColor }]}>
                                                            {event.metadata.status}
                                                        </Text>
                                                    )}
                                                </View>

                                                {/* Action Buttons */}
                                                <View style={styles.eventActions}>
                                                    <TouchableOpacity 
                                                        style={styles.actionButton}
                                                        onPress={() => setSelectedEventForEdit(event.eventId)}
                                                    >
                                                        <Edit2 size={12} color={COLORS.text} strokeWidth={2} />
                                                    </TouchableOpacity>
                                                    <TouchableOpacity 
                                                        style={[styles.actionButton, styles.deleteButton]}
                                                        onPress={() => handleDeleteEvent(event.eventId, event.title)}
                                                    >
                                                        <Trash2 size={12} color={COLORS.text} strokeWidth={2} />
                                                    </TouchableOpacity>
                                                </View>
                                            </TouchableOpacity>
                                        </View>
                                    );
                                })}
                            </View>
                        ))
                    )}
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Delete Confirmation Dialog */}
            <Dialog
                visible={deleteDialogVisible}
                title="Delete Event"
                message={`Remove "${selectedDeleteTitle}"?`}
                type="error"
                onConfirm={confirmDelete}
                onClose={cancelDelete}
                confirmText="Delete"
                showConfirmButton={true}
            />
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
    subtitle: {
        fontSize: 11,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        marginTop: 6,
        letterSpacing: 0.3,
    },
    timelineContainer: {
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
    daySeparator: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 12,
        marginBottom: 16,
        backgroundColor: COLORS.bgLight,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    dateLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: COLORS.primary,
        fontFamily: 'Courier New',
        textTransform: 'uppercase',
        letterSpacing: 0.4,
    },
    eventCount: {
        fontSize: 10,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    eventWrapper: {
        marginBottom: 20,
        flexDirection: 'row',
    },
    timelineDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginTop: 6,
        marginRight: 16,
        marginLeft: 2,
        borderWidth: 2,
        borderColor: COLORS.bg,
    },
    highlightedDot: {
        width: 16,
        height: 16,
        borderRadius: 8,
        marginTop: 4,
        boxShadow: '0 0 12px rgba(168, 85, 247, 0.5)',
    },
    timelineLine: {
        position: 'absolute',
        width: 2,
        left: 20,
        top: 24,
        bottom: -20,
        borderWidth: 1,
    },
    eventCard: {
        flex: 1,
        backgroundColor: COLORS.bgLight,
        borderRadius: 4,
        borderLeftWidth: 4,
        borderLeftColor: COLORS.primary,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 12
    },
    eventTypeIcon: {
        width: 28,
        height: 28,
        borderRadius: 4,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
        marginTop: 1,
    },
    eventHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    eventIcon: {
        fontSize: 14,
        fontWeight: '600',
    },
    eventTitleContainer: {
        flex: 1,
    },
    eventTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.text,
        fontFamily: 'Courier New',
        marginBottom: 2,
    },
    eventTime: {
        fontSize: 10,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        textTransform: 'uppercase',
        fontWeight: '500',
    },
    starIcon: {
        fontSize: 14,
        marginLeft: 8,
    },
    metadataText: {
        fontSize: 12,
        fontWeight: '600',
        fontFamily: 'Courier New',
        marginBottom: 6,
        letterSpacing: 0.2,
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 6,
        gap: 4,
    },
    tag: {
        fontSize: 8,
        color: COLORS.text,
        fontFamily: 'Courier New',
        backgroundColor: 'rgba(168, 85, 247, 0.15)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 3,
    },
    badgesContainer: {
        flexDirection: 'row',
        gap: 6,
        marginBottom: 6,
    },
    badge: {
        fontSize: 9,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        fontWeight: '600',
    },
    encryptedBadge: {
        fontSize: 10,
        color: COLORS.vault,
        fontFamily: 'Courier New',
        fontWeight: '600',
        marginBottom: 4,
    },
    statusIndicator: {
        fontSize: 10,
        color: COLORS.textMuted,
        fontFamily: 'Courier New',
        letterSpacing: 0.2,
    },
    eventActions: {
        flexDirection: 'row',
        gap: 4,
        marginTop: 8,
    },
    actionButton: {
        width: 28,
        height: 28,
        backgroundColor: COLORS.primary,
        borderRadius: 4,
        justifyContent: 'center',
        alignItems: 'center',
    },
    deleteButton: {
        backgroundColor: COLORS.expense,
    },
    actionButtonText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
    },
    
    // Create Event Styles
    createButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.primary,
        marginHorizontal: 16,
        marginVertical: 16,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        gap: 8,
    },
    createButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
    },
    createFormContainer: {
        backgroundColor: COLORS.bgLight,
        marginHorizontal: 16,
        marginVertical: 12,
        padding: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    formTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: 12,
    },
    input: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: 6,
        paddingHorizontal: 12,
        paddingVertical: 10,
        color: COLORS.text,
        marginBottom: 12,
        fontSize: 14,
    },
    categoryButtons: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 12,
        flexWrap: 'wrap',
    },
    categoryButton: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: 'transparent',
    },
    categoryButtonActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    categoryButtonText: {
        fontSize: 12,
        color: COLORS.textMuted,
        fontWeight: '500',
    },
    categoryButtonTextActive: {
        color: COLORS.text,
        fontWeight: '600',
    },
    formButtons: {
        flexDirection: 'row',
        gap: 8,
    },
    formButton: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 6,
        justifyContent: 'center',
        alignItems: 'center',
    },
    formButtonCancel: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    formButtonSubmit: {
        backgroundColor: COLORS.primary,
    },
    formButtonText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.text,
    },
    syncStatusContainer: {
        marginHorizontal: 16,
        marginVertical: 8,
        padding: 12,
        backgroundColor: 'rgba(168, 85, 247, 0.1)',
        borderRadius: 6,
        borderWidth: 1,
        borderColor: COLORS.primary,
    },
    syncStatusContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    syncStatusText: {
        fontSize: 12,
        color: COLORS.text,
        fontFamily: 'Courier New',
        flex: 1,
    },
    syncButton: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        backgroundColor: COLORS.primary,
        borderRadius: 4,
        marginLeft: 8,
    },
    syncButtonText: {
        fontSize: 11,
        fontWeight: '600',
        color: COLORS.text,
    },
});
