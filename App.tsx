import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { AppProvider, useApp } from './src/context/AppContext';
import { colors } from './src/theme/colors';

// Auth & Onboarding Screens
import { WelcomeScreen } from './src/screens/mobile/WelcomeScreen';
import { SupportTopicsScreen } from './src/screens/mobile/SupportTopicsScreen';
import { SessionTypeScreen } from './src/screens/mobile/SessionTypeScreen';
import { PreferencesScreen } from './src/screens/mobile/PreferencesScreen';

// Unified Responsive Workspaces
import { ClientWebDashboard } from './src/screens/desktop/ClientWebDashboard';
import { CounselorWebDashboard } from './src/screens/desktop/CounselorWebDashboard';

const MainNavigator: React.FC = () => {
  const {
    user,
    authStage,
    setAuthStage,
    selectedTopicIds,
    setSelectedTopicIds,
    preferredMode,
    setPreferredMode,
    preferences,
    completeOnboarding,
    signInAsClient,
    signInAsCounselor,
  } = useApp();

  if (authStage === 'onboarding_topics') {
    return (
      <SupportTopicsScreen
        initialSelectedIds={selectedTopicIds}
        onBack={() => setAuthStage(user ? 'app' : 'welcome')}
        onNext={(ids) => {
          setSelectedTopicIds(ids);
          setAuthStage('onboarding_mode');
        }}
      />
    );
  }

  if (authStage === 'onboarding_mode') {
    return (
      <SessionTypeScreen
        initialMode={preferredMode}
        onBack={() => setAuthStage('onboarding_topics')}
        onNext={(mode) => {
          setPreferredMode(mode);
          setAuthStage('onboarding_preferences');
        }}
      />
    );
  }

  if (authStage === 'onboarding_preferences') {
    return (
      <PreferencesScreen
        initialPreferences={preferences}
        onBack={() => setAuthStage('onboarding_mode')}
        onNext={(prefs) => {
          completeOnboarding(prefs);
        }}
      />
    );
  }

  if (!user || authStage === 'welcome') {
    return (
      <WelcomeScreen
        onStartOnboarding={() => setAuthStage('onboarding_topics')}
        onSignInClient={signInAsClient}
        onSignInCounselor={signInAsCounselor}
      />
    );
  }

  if (user.role === 'counselor') {
    return <CounselorWebDashboard />;
  }

  return <ClientWebDashboard />;
};

export default function App() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
  });

  if (!fontsLoaded) {
    return <View style={[styles.appRoot, { backgroundColor: colors.background }]} />;
  }

  return (
    <AppProvider>
      <SafeAreaView style={styles.appRoot}>
        <StatusBar style="dark" />
        <View style={styles.body}>
          <MainNavigator />
        </View>
      </SafeAreaView>
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  appRoot: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
