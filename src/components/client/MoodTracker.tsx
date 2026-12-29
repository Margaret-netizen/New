import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  TextInput,
} from 'react-native';
import { Text } from '../common/AppText';
import { Feather } from '@expo/vector-icons';
import { colors, shadows } from '../../theme/colors';
import { MoodLevel } from '../../types';
import { useApp } from '../../context/AppContext';

interface MoodOption {
  level: MoodLevel;
  emoji: string;
  label: string;
  color: string;
}

const MOODS: MoodOption[] = [
  { level: 'sad', emoji: '😢', label: 'Overwhelmed', color: colors.moodSad },
  { level: 'down', emoji: '🙁', label: 'Down', color: colors.moodDown },
  { level: 'neutral', emoji: '😐', label: 'Neutral', color: colors.moodNeutral },
  { level: 'good', emoji: '🙂', label: 'Good', color: colors.moodGood },
  { level: 'joyful', emoji: '😄', label: 'Joyful', color: colors.moodJoyful },
];

export const MoodTracker: React.FC = () => {
  const { moods, logMood } = useApp();
  const [selectedMood, setSelectedMood] = useState<MoodLevel>('good');
  const [note, setNote] = useState('');
  const [loggedMessage, setLoggedMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleLog = async () => {
    const option = MOODS.find((m) => m.level === selectedMood);
    if (!option || isSaving) return;

    setIsSaving(true);
    try {
      const msg = await logMood(option.level, option.emoji, option.label, note.trim() || undefined);
      setLoggedMessage(msg);
      setNote('');
    } finally {
      setIsSaving(false);
      setTimeout(() => {
        setLoggedMessage(null);
      }, 4000);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>How are you feeling today?</Text>
          <Text style={styles.subtitle}>Track your emotional rhythm over time.</Text>
        </View>
        {moods.length > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{moods.length} logged</Text>
          </View>
        )}
      </View>

      {/* 5-Face Emoji Row */}
      <View style={styles.emojiRow}>
        {MOODS.map((item) => {
          const isSelected = selectedMood === item.level;
          return (
            <TouchableOpacity
              key={item.level}
              activeOpacity={0.8}
              onPress={() => setSelectedMood(item.level)}
              style={[
                styles.emojiBtn,
                isSelected && {
                  borderColor: item.color,
                  backgroundColor: '#FFFFFF',
                  transform: [{ scale: 1.06 }],
                  shadowColor: item.color,
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.22,
                  shadowRadius: 8,
                },
              ]}
            >
              <Text style={styles.emojiIcon}>{item.emoji}</Text>
              <Text
                numberOfLines={1}
                style={[
                  styles.emojiLabel,
                  isSelected && { color: colors.textPrimary, fontWeight: '500' },
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Reflection Note + Log Button */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.noteInput}
          value={note}
          onChangeText={setNote}
          placeholder="Optional reflection (e.g. calmer after walk)..."
          placeholderTextColor={colors.textMuted}
        />
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleLog}
          disabled={isSaving}
          style={styles.logBtn}
        >
          <Text style={styles.logBtnText}>{isSaving ? 'Saving...' : 'Log mood'}</Text>
        </TouchableOpacity>
      </View>

      {loggedMessage && (
        <View style={styles.toast}>
          <Feather name="check" size={13} color={colors.textEmerald} />
          <Text style={styles.toastText}>{loggedMessage}</Text>
        </View>
      )}

      {/* Recent Mood Strip */}
      {moods.length > 0 && (
        <View style={styles.historyWrap}>
          <Text style={styles.historyTitle}>Recent check-ins</Text>
          <View style={styles.historyRow}>
            {moods.slice(0, 4).map((entry, idx) => (
              <View key={entry.id || idx} style={styles.historyChip}>
                <Text style={styles.historyEmoji}>{entry.emoji}</Text>
                <View>
                  <Text style={styles.historyLabel}>{entry.label}</Text>
                  <Text style={styles.historyDate}>{entry.date}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.08)',
    ...shadows.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  countBadge: {
    backgroundColor: colors.mintLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countText: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.textEmerald,
  },
  emojiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    gap: 6,
  },
  emojiBtn: {
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    backgroundColor: '#F4F8F5',
    flex: 1,
  },
  emojiIcon: {
    fontSize: 26,
    marginBottom: 4,
  },
  emojiLabel: {
    fontSize: 10,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  noteInput: {
    fontFamily: 'PlusJakartaSans_400Regular',
    flex: 1,
    minWidth: 180,
    backgroundColor: '#F7FAF8',
    borderWidth: 1,
    borderColor: '#E1EAE4',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
    fontSize: 13,
    color: colors.textPrimary,
  },
  logBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    ...shadows.sm,
  },
  logBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '500',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    backgroundColor: colors.mintLight,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.08)',
  },
  toastText: {
    fontSize: 12,
    color: colors.textEmerald,
    fontWeight: '500',
  },
  historyWrap: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#EEF3EF',
  },
  historyTitle: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.textMuted,
    marginBottom: 8,
  },
  historyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  historyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F5F9F6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5EDE8',
  },
  historyEmoji: {
    fontSize: 16,
  },
  historyLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  historyDate: {
    fontSize: 10,
    color: colors.textMuted,
  },
});
