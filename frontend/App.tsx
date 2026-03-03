import React, { useEffect } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import { useThemeStore } from './src/state/theme.store';
import { darkTheme, lightTheme } from './src/ui/theme/theme';


import { syncService } from './src/services/sync.service';

function App(): React.JSX.Element {
  const { isDarkMode, colors } = useThemeStore();

  useEffect(() => {
    syncService.init();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <RootNavigator />
    </SafeAreaProvider>
  );
}

export default App;
