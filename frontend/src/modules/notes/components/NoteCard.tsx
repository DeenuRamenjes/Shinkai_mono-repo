import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Note } from '../types';
import { useThemeStore } from '../../../state/theme.store';
import { Pin, Tag, Folder } from 'lucide-react-native';

interface NoteCardProps {
    note: Note;
    onPress: () => void;
}

const NoteCard = ({ note, onPress }: NoteCardProps) => {
    const { colors } = useThemeStore();
    const groupName = typeof note.group === 'object' ? note.group?.name : null;
    const groupColor = typeof note.group === 'object' ? note.group?.color : colors.accent;

    return (
        <TouchableOpacity
            style={[styles.container, { backgroundColor: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.05)' }]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            {note.isPinned && (
                <View style={styles.pinIcon}>
                    <Pin size={12} color={colors.accent} fill={colors.accent} />
                </View>
            )}

            <View style={styles.header}>
                <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                    {note.title}
                </Text>
                {groupName && (
                    <View style={[styles.groupBadge, { backgroundColor: `${groupColor}20`, borderColor: `${groupColor}40` }]}>
                        <Folder size={10} color={groupColor} />
                        <Text style={[styles.groupText, { color: groupColor }]}>{groupName}</Text>
                    </View>
                )}
            </View>

            <Text style={[styles.content, { color: colors.textSecondary }]} numberOfLines={3}>
                {note.content}
            </Text>

            <View style={styles.footer}>
                <View style={styles.tagContainer}>
                    {note.tags.slice(0, 2).map((tag, index) => (
                        <View key={index} style={styles.tag}>
                            <Tag size={10} color={colors.textSecondary} />
                            <Text style={[styles.tagText, { color: colors.textSecondary }]}>{tag}</Text>
                        </View>
                    ))}
                    {note.tags.length > 2 && (
                        <Text style={[styles.tagText, { color: colors.textSecondary, opacity: 0.5 }]}>
                            +{note.tags.length - 2}
                        </Text>
                    )}
                </View>
                <Text style={[styles.date, { color: colors.textSecondary }]}>
                    {new Date(note.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                </Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 12,
    },
    pinIcon: {
        position: 'absolute',
        top: -6,
        right: 12,
        transform: [{ rotate: '45deg' }],
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        flex: 1,
        marginRight: 8,
    },
    groupBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        gap: 4,
    },
    groupText: {
        fontSize: 10,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    content: {
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 12,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    tagContainer: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
    },
    tag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    tagText: {
        fontSize: 11,
    },
    date: {
        fontSize: 10,
        opacity: 0.5,
    }
});

export default NoteCard;
