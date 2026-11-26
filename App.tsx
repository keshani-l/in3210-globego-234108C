import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';

import { CountryServices } from './src/app/CountryServices';
import { RootNavigator } from './src/app/navigation/RootNavigator';
import { store } from './src/app/store';
import { ThemeProvider } from './src/shared/theme/ThemeProvider';

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <Provider store={store}>
        <CountryServices />
        <ThemeProvider>
          <RootNavigator />
        </ThemeProvider>
      </Provider>
    </SafeAreaProvider>
  );
}
