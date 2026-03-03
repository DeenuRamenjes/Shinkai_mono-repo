import React from 'react';
import { ScrollView, Text, StyleSheet, TouchableOpacity, View } from 'react-native';
import { NoteGroup } from '../types';
import { useThemeStore } from '../../../state/theme.store';

interface GroupFilterProps {
    groups: NoteGroup[];
    selectedGroupId: string | null;
    onSelect: (id: string | null) => void;
}

const GroupFilter = ({ groups, selectedGroupId, onSelect }: GroupFilterProps) => {
    const { colors, accentColor } = useThemeStore();

    return (
        <View style={styles.wrapper}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.container}
            >
                <TouchableOpacity
                    style={[
                        styles.chip,
                        { backgroundColor: selectedGroupId === null ? accentColor : 'rgba(255,255,255,0.05)' }
                    ]}
                    onPress={() => onSelect(null)}
                >
                    <Text style={[styles.chipText, { color: selectedGroupId === null ? '#FFF' : colors.text }]}>
                        All Notes
                    </Text>
                </TouchableOpacity>

                {groups.map(group => (
                    <TouchableOpacity
                        key={group._id}
                        style={[
                            styles.chip,
                            {
                                backgroundColor: selectedGroupId === group._id ? group.color : 'rgba(255,255,255,0.05)',
                                borderColor: selectedGroupId === group._id ? 'transparent' : 'rgba(255,255,255,0.1)'
                            }
                        ]}
                        onPress={() => onSelect(group._id)}
                    >
                        <View style={[styles.dot, { backgroundColor: group.color }]} />
                        <Text style={[styles.chipText, { color: selectedGroupId === group._id ? '#FFF' : colors.text }]}>
                            {group.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        marginBottom: 20,
    },
    container: {
        paddingHorizontal: 20,
        gap: 10,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    chipText: {
        fontSize: 13,
        fontWeight: '600',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 8,
    }
});

export default GroupFilter;
