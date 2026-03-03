import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { NoteGroup, Note } from '../types';
import { useThemeStore } from '../../../state/theme.store';
import { Folder } from 'lucide-react-native';

interface GroupFolderProps {
    group: NoteGroup;
    notes: Note[];
    onPress: () => void;
    onLongPress?: () => void;
}

const GroupFolder = ({ group, notes, onPress, onLongPress }: GroupFolderProps) => {
    const { colors } = useThemeStore();
    const count = notes.length;

    // Get up to 4 notes for the preview
    const previewNotes = notes.slice(0, 4);

    // Fill remaining slots with null to always have 4 items for the grid
    const slots = [...previewNotes, ...Array(4 - previewNotes.length).fill(null)].slice(0, 4);

    return (
        <TouchableOpacity
            style={styles.wrapper}
            onPress={onPress}
            onLongPress={onLongPress}
            activeOpacity={0.7}
        >
            {/* Square Grid Container */}
            <View style={[styles.gridContainer, { backgroundColor: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.05)' }]}>
                {slots.map((note, index) => (
                    <View
                        key={note ? note._id : `empty-${index}`}
                        style={[
                            styles.miniPage,
                            {
                                backgroundColor: note ? group.color : 'rgba(255,255,255,0.02)', // Tinted if note exists
                                opacity: note ? 0.9 : 0.3,
                                borderColor: note ? 'transparent' : 'rgba(255,255,255,0.1)',
                                borderWidth: note ? 0 : 1,
                            }
                        ]}
                    >
                        {note && (
                            <>
                                <Text style={[styles.miniTitle, { color: '#000' }]} numberOfLines={2}>
                                    {note.title || 'Untitled'}
                                </Text>
                                <Text style={[styles.miniContent, { color: 'rgba(0,0,0,0.6)' }]} numberOfLines={3}>
                                    {note.content}
                                </Text>
                            </>
                        )}
                    </View>
                ))}
            </View>

            {/* Label Below Folder */}
            <View style={styles.info}>
                <View style={styles.nameRow}>
                    {group.isSecret && <Folder size={12} color="#EF4444" style={{ marginRight: 4 }} />}
                    <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
                        {group.name}
                    </Text>
                </View>
                <Text style={[styles.count, { color: colors.textSecondary }]}>
                    {count} {count === 1 ? 'Note' : 'Notes'}
                </Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        width: '48%',
        marginBottom: 16,
    },
    gridContainer: {
        width: '100%',
        aspectRatio: 1, // FORCE SQUARE
        padding: 10,
        borderRadius: 24,
        borderWidth: 1,
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignContent: 'space-between',
        marginBottom: 8,
    },
    miniPage: {
        width: '48%',
        height: '48%',
        borderRadius: 8,
        padding: 6,
        overflow: 'hidden',
    },
    miniTitle: {
        fontSize: 9,
        fontWeight: '800',
        lineHeight: 11,
        marginBottom: 2,
    },
    miniContent: {
        fontSize: 7,
        lineHeight: 9,
    },
    info: {
        paddingHorizontal: 4,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 2,
    },
    name: {
        fontSize: 14,
        fontWeight: '600',
    },
    count: {
        fontSize: 11,
        opacity: 0.5,
    }
});

export default GroupFolder;
