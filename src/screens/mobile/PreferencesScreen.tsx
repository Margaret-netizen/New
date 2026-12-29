import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  ScrollView,
} from 'react-native';
import { Text } from '../../components/common/AppText';
import { colors } from '../../theme/colors';
import { UserPreferences } from '../../types';
import { Button } from '../../components/common/Button';
import { Feather } from '@expo/vector-icons';

interface PreferencesScreenProps {
  initialPreferences?: UserPreferences;
  onNext: (preferences: UserPreferences) => void;
  onBack: () => void;
}

export const PreferencesScreen: React.FC<PreferencesScreenProps> = ({
  initialPreferences,
  onNext,
  onBack,
}) => {
  const [preferences, setPreferences] = useState<UserPreferences>(
    initialPreferences || {
      gender: 'No preference',
      language: 'English + others',
      faith: 'No preference',
      budget: '$30 - $60',
      availability: 'Any time',
    }
  );

  const [activeModalKey, setActiveModalKey] = useState<keyof UserPreferences | null>(null);

  const optionsMap: Record<keyof UserPreferences, { title: string; options: string[] }> = {
    gender: {
      title: 'Counselor Gender',
      options: ['No preference', 'Female', 'Male', 'Non-binary'],
    },
    language: {
      title: 'Language',
      options: ['English + others', 'English only', 'Twi', 'Spanish', 'Ga', 'Akan'],
    },
    faith: {
      title: 'Faith Preference',
      options: ['No preference', 'Faith-friendly', 'Secular / Non-religious'],
    },
    budget: {
      title: 'Budget (per session)',
      options: ['Under $40', '$25 - $45', '$30 - $60', '$40 - $70', 'Any budget'],
    },
    availability: {
      title: 'Availability',
      options: ['Any time', 'Mornings (8am - 12pm)', 'Afternoons (12pm - 5pm)', 'Evenings (5pm - 9pm)'],
    },
  };

  const rows: {
    key: keyof UserPreferences;
    label: string;
    icon: 'user' | 'globe' | 'heart' | 'dollar-sign' | 'clock';
  }[] = [
    { key: 'gender', label: 'Counselor gender', icon: 'user' },
    { key: 'language', label: 'Language', icon: 'globe' },
    { key: 'faith', label: 'Faith preference', icon: 'heart' },
    { key: 'budget', label: 'Budget (per session)', icon: 'dollar-sign' },
    { key: 'availability', label: 'Availability', icon: 'clock' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navBar}>
        <View style={styles.navInner}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <Feather name="chevron-left" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.stepBadge}>Step 3 of 3</Text>
          <View style={{ width: 36 }} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.centeredWrap}>
          <Text style={styles.title}>Your preferences</Text>
          <Text style={styles.subtitle}>Help us find the right counselor for you.</Text>

          <View style={styles.list}>
            {rows.map((row) => (
              <TouchableOpacity
                key={row.key}
                activeOpacity={0.7}
                onPress={() => setActiveModalKey(row.key)}
                style={styles.prefRow}
              >
                <View style={styles.prefLeft}>
                  <View style={styles.iconCircle}>
                    <Feather name={row.icon} size={16} color={colors.primary} />
                  </View>
                  <Text style={styles.prefLabel}>{row.label}</Text>
                </View>

                <View style={styles.prefRight}>
                  <Text style={styles.prefValue}>{preferences[row.key]}</Text>
                  <Feather name="chevron-right" size={18} color="#9CA3AF" />
                </View>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.matchingNote}>
            <Feather name="check-circle" size={16} color={colors.primary} />
            <Text style={styles.matchingNoteText}>
              We match you with verified African and diaspora counselors aligned with your language, budget, and care preferences.
            </Text>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={activeModalKey !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveModalKey(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>
                {activeModalKey ? optionsMap[activeModalKey].title : ''}
              </Text>
              <TouchableOpacity onPress={() => setActiveModalKey(null)}>
                <Feather name="x" size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 320 }}>
              {activeModalKey &&
                optionsMap[activeModalKey].options.map((opt) => {
                  const isSelected = preferences[activeModalKey] === opt;
                  return (
                    <TouchableOpacity
                      key={opt}
                      style={[
                        styles.sheetOption,
                        isSelected && styles.sheetOptionSelected,
                      ]}
                      onPress={() => {
                        setPreferences({ ...preferences, [activeModalKey]: opt });
                        setActiveModalKey(null);
                      }}
                    >
                      <Text
                        style={[
                          styles.sheetOptionText,
                          isSelected && styles.sheetOptionTextSelected,
                        ]}
                      >
                        {opt}
                      </Text>
                      {isSelected && (
                        <Feather name="check" size={18} color={colors.primary} />
                      )}
                    </TouchableOpacity>
                  );
                })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <View style={styles.bottomBar}>
        <View style={styles.bottomInner}>
          <Button
            title="Enter Nkomo Workspace"
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => onNext(preferences)}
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
  list: {
    gap: 12,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E8EDE9',
    backgroundColor: '#FFFFFF',
  },
  prefLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.sageLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  prefLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  prefRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  prefValue: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
  },
  matchingNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 28,
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#F5FAF7',
    borderWidth: 1,
    borderColor: '#DBECE1',
  },
  matchingNoteText: {
    fontSize: 12,
    color: colors.primary,
    flex: 1,
    lineHeight: 18,
    fontWeight: '500',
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  sheetOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  sheetOptionSelected: {
    backgroundColor: '#F4FAF6',
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  sheetOptionText: {
    fontSize: 15,
    color: colors.textPrimary,
  },
  sheetOptionTextSelected: {
    fontWeight: '500',
    color: colors.primary,
  },
});
