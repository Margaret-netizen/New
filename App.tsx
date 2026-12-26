import React, { useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, Platform, ImageBackground } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from './src/context/AppContext';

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
  // Inject Google Fonts on Web
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const fontId = 'google-fonts-nkomo-theme';
      if (!document.getElementById(fontId)) {
        const link = document.createElement('link');
        link.id = fontId;
        link.rel = 'stylesheet';
        link.href =
          'https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
        document.head.appendChild(link);

        const style = document.createElement('style');
        style.id = 'nkomo-global-font-style';
        style.textContent = `
          html, body, input, textarea, button, select {
            font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          }
          [class*="css-text-"]:not([class*="r-fontFamily-"]):not([style*="font-family"]) {
            font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          }
        `;
        document.head.appendChild(style);
      }
    }
  }, []);

  return (
    <AppProvider>
      <ImageBackground
        source={{
          uri: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=1600&auto=format&fit=crop&q=80',
        }}
        style={styles.globalBackground}
      >
        <View
          style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(245, 247, 245, 0.72)' }]}
          pointerEvents="none"
        />
        <SafeAreaView style={styles.appRoot}>
          <StatusBar style="dark" />
          <View style={styles.body}>
            <MainNavigator />
          </View>
        </SafeAreaView>
      </ImageBackground>
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  globalBackground: {
    flex: 1,
  },
  appRoot: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  body: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
