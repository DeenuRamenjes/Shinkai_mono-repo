import { create } from 'zustand';
import { darkTheme, lightTheme, ThemeColors } from '../ui/theme/theme';

interface ThemeState {
    isDarkMode: boolean;
    accentColor: string;
    colors: ThemeColors;
    toggleTheme: () => void;
    setAccentColor: (color: string) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
    isDarkMode: true, // Default to dark as requested
    accentColor: '#A855F7', // Default purple accent
    colors: darkTheme,
    toggleTheme: () => set((state) => ({
        isDarkMode: !state.isDarkMode,
        colors: !state.isDarkMode ? darkTheme : lightTheme
    })),
    setAccentColor: (accentColor) => set({ accentColor }),
}));
