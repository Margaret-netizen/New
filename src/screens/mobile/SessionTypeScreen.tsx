import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { Text } from '../../components/common/AppText';
import { colors } from '../../theme/colors';
import { SessionMode } from '../../types';
import { Button } from '../../components/common/Button';
import { Feather } from '@expo/vector-icons';

interface SessionTypeScreenProps {
  initialMode?: SessionMode;
  onNext: (selectedMode: SessionMode) => void;
  onBack: () => void;
}

export const SessionTypeScreen: React.FC<SessionTypeScreenProps> = ({
  initialMode = 'chat',
  onNext,
  onBack,
}) => {
  const [selectedMode, setSelectedMode] = useState<SessionMode>(initialMode);

  const modes: {
    id: SessionMode;
    title: string;
    description: string;
    icon: 'message-square' | 'phone' | 'video';
  }[] = [
    {
      id: 'chat',
      title: 'Chat',
      description: 'Private text messaging at your own pace',
      icon: 'message-square',
    },
    {
      id: 'audio',
      title: 'Audio',
      description: 'Voice call session from anywhere',
      icon: 'phone',
    },
    {
      id: 'video',
      title: 'Video',
      description: 'Face-to-face counseling over an encrypted link',
      icon: 'video',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navBar}>
        <View style={styles.navInner}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <Feather name="chevron-left" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.stepBadge}>Step 2 of 3</Text>
          <View style={{ width: 36 }} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.centeredWrap}>
          <Text style={styles.title}>How would you like to talk?</Text>
          <Text style={styles.subtitle}>Choose your preferred session type.</Text>

          <View style={styles.cardList}>
            {modes.map((mode) => {
              const isSelected = selectedMode === mode.id;
              return (
                <TouchableOpacity
                  key={mode.id}
                  activeOpacity={0.85}
                  onPress={() => setSelectedMode(mode.id)}
                  style={[
                    styles.optionCard,
                    isSelected && styles.optionCardSelected,
                  ]}
                >
                  <View style={styles.cardLeft}>
                    <View
                      style={[
                        styles.iconCircle,
                        isSelected && styles.iconCircleSelected,
                      ]}
                    >
                      <Feather
                        name={mode.icon}
                        size={20}
                        color={isSelected ? colors.primary : colors.textSecondary}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.modeTitle,
                          isSelected && styles.modeTitleSelected,
                        ]}
                      >
                        {mode.title}
                      </Text>
                      <Text style={styles.modeDesc}>{mode.description}</Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.radio,
                      isSelected && styles.radioSelected,
                    ]}
                  >
                    {isSelected && (
                      <Feather name="check" size={12} color="#FFFFFF" />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.secureBanner}>
            <Feather name="shield" size={16} color={colors.primary} />
            <Text style={styles.secureText}>
              All session types are end-to-end encrypted and completely private.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.bottomInner}>
          <Button
            title="Next"
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => onNext(selectedMode)}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  navBar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2EE',
  },
  navInner: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    padding: 6,
    borderRadius: 18,
  },
  stepBadge: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 32,
  },
  centeredWrap: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 6,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 24,
  },
  cardList: {
    gap: 14,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#E8EDE9',
    backgroundColor: '#FFFFFF',
  },
  optionCardSelected: {
    borderColor: colors.primary,
    backgroundColor: '#F3F9F5',
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    flex: 1,
    paddingRight: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircleSelected: {
    backgroundColor: colors.sageLight,
  },
  modeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  modeTitleSelected: {
    fontWeight: '500',
    color: colors.primary,
  },
  modeDesc: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  secureBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 28,
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#F5FBF7',
    borderWidth: 1,
    borderColor: '#D8EDE0',
  },
  secureText: {
    fontSize: 12,
    color: colors.primary,
    flex: 1,
    lineHeight: 18,
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#EEF2EE',
    backgroundColor: '#FFFFFF',
  },
  bottomInner: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
});
