import React, { useRef } from 'react';
import { View, PanResponder, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

interface HiddenTriggerProps {
    children: React.ReactNode;
}

const HiddenTrigger: React.FC<HiddenTriggerProps> = ({ children }) => {
    const navigation = useNavigation<any>();
    const tapCount = useRef(0);
    const lastTapTime = useRef(0);

    const handlePress = () => {
        const now = Date.now();
        if (now - lastTapTime.current < 500) {
            tapCount.current += 1;
        } else {
            tapCount.current = 1;
        }
        lastTapTime.current = now;

        if (tapCount.current === 5) {
            // 5 quick taps triggers the vault entry
            navigation.navigate('Vault');
            tapCount.current = 0;
        }
    };

    return (
        <View onTouchStart={handlePress} style={styles.container}>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});

export default HiddenTrigger;
