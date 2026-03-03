import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useOfflineStore } from '../state/offline.store';
import { Cloud, CloudOff, AlertCircle, CheckCircle2 } from 'lucide-react-native';

interface SyncStatusProps {
    onManage?: () => void;
}

export const SyncStatus: React.FC<SyncStatusProps> = ({ onManage }) => {
    const isOnline = useOfflineStore((state) => state.isOnline);
    const pendingCount = useOfflineStore((state) => state.pendingCount);
    const lastSyncTime = useOfflineStore((state) => state.lastSyncTime);

    const timeAgo = useMemo(() => {
        if (!lastSyncTime) return 'Never';
        
        const now = Date.now();
        const diff = now - lastSyncTime;
        
        if (diff < 60000) return 'Now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        
        return `${Math.floor(diff / 86400000)}d ago`;
    }, [lastSyncTime]);

    const statusColor = isOnline ? '#10b981' : '#f59e0b'; // green or amber
    const bgColor = '#f3f4f6';
    const textColor = '#1f2937';
    const mutedColor = '#6b7280';

    return (
        <TouchableOpacity
            onPress={onManage}
            activeOpacity={0.7}
            style={{
                backgroundColor: bgColor,
                borderRadius: 8,
                padding: 12,
                marginHorizontal: 16,
                marginVertical: 8,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderLeftWidth: 4,
                borderLeftColor: statusColor,
            }}
        >
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                {isOnline ? (
                    <Cloud size={18} color={statusColor} />
                ) : (
                    <CloudOff size={18} color={statusColor} />
                )}

                <View style={{ marginLeft: 12, flex: 1 }}>
                    <Text style={{ color: textColor, fontSize: 14, fontWeight: '600' }}>
                        {isOnline ? 'Synced' : 'Offline Mode'}
                    </Text>
                    <Text style={{ color: mutedColor, fontSize: 12, marginTop: 2 }}>
                        {pendingCount > 0
                            ? `${pendingCount} changes pending`
                            : `Last sync ${timeAgo}`}
                    </Text>
                </View>
            </View>

            {pendingCount > 0 ? (
                <View
                    style={{
                        backgroundColor: '#f59e0b',
                        borderRadius: 12,
                        paddingHorizontal: 8,
                        paddingVertical: 4,
                    }}
                >
                    <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>
                        {pendingCount}
                    </Text>
                </View>
            ) : isOnline ? (
                <CheckCircle2 size={20} color="#10b981" />
            ) : (
                <AlertCircle size={20} color="#f59e0b" />
            )}
        </TouchableOpacity>
    );
};
