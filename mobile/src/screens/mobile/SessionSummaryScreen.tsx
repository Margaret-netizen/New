import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  useWindowDimensions,
} from 'react-native';
import { Text } from '../../components/common/AppText';
import { colors, shadows } from '../../theme/colors';
import { Button } from '../../components/common/Button';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';

interface SessionSummaryScreenProps {
  onClose: () => void;
}

export const SessionSummaryScreen: React.FC<SessionSummaryScreenProps> = ({
  onClose,
}) => {
  const { width } = useWindowDimensions();
  const isWide = width >= 760;
  const { summary, updateSummary } = useApp();

  const [concerns, setConcerns] = useState<string[]>(summary.presentingConcerns);
  const [topics, setTopics] = useState<string[]>(summary.topicsDiscussed);
  const [goals, setGoals] = useState<string[]>(summary.goals);
  const [clinicalNotes, setClinicalNotes] = useState<string>(summary.clinicalNotes || '');
  const [newConcern, setNewConcern] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [newGoal, setNewGoal] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setConcerns(summary.presentingConcerns);
    setTopics(summary.topicsDiscussed);
    setGoals(summary.goals);
    setClinicalNotes(summary.clinicalNotes || '');
  }, [summary]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSummary({
        presentingConcerns: concerns.filter((c) => c.trim().length > 0),
        topicsDiscussed: topics.filter((t) => t.trim().length > 0),
        goals: goals.filter((g) => g.trim().length > 0),
        clinicalNotes: clinicalNotes.trim(),
      });
      setSavedToast(true);
      setTimeout(() => {
        setSavedToast(false);
      }, 2500);
    } finally {
      setSaving(false);
    }
  };

  const renderEditableSection = (
    title: string,
    items: string[],
    setItems: React.Dispatch<React.SetStateAction<string[]>>,
    newItem: string,
    setNewItem: React.Dispatch<React.SetStateAction<string>>,
    placeholder: string
  ) => (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.bulletList}>
        {items.map((item, idx) => (
          <View key={idx} style={styles.bulletRow}>
            <View style={styles.bulletDot} />
            <TextInput
              style={styles.bulletInput}
              value={item}
              onChangeText={(text) =>
                setItems((prev) => prev.map((v, i) => (i === idx ? text : v)))
              }
              multiline
            />
            <TouchableOpacity
              onPress={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
              style={styles.removeBtn}
            >
              <Feather name="trash-2" size={14} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <View style={styles.addRow}>
        <TextInput
          style={styles.addInput}
          value={newItem}
          onChangeText={setNewItem}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
        />
        <TouchableOpacity
          onPress={() => {
            if (!newItem.trim()) return;
            setItems((prev) => [...prev, newItem.trim()]);
            setNewItem('');
          }}
          style={styles.addBtn}
        >
          <Feather name="plus" size={16} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.primary} />
          <Text style={styles.backText}>Back to Session</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Session Summary</Text>
        <View style={{ width: 90 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, isWide && styles.scrollContentWide]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.innerWrap}>
          <View style={styles.aiBadge}>
            <Feather name="file-text" size={14} color={colors.primary} />
            <Text style={styles.aiBadgeText}>
              AI-assisted summary • Editable & saved securely
            </Text>
          </View>

          {renderEditableSection(
            'Presenting Concerns',
            concerns,
            setConcerns,
            newConcern,
            setNewConcern,
            'Add a presenting concern...'
          )}

          {renderEditableSection(
            'Topics Discussed',
            topics,
            setTopics,
            newTopic,
            setNewTopic,
            'Add a topic discussed...'
          )}

          {renderEditableSection(
            'Actionable Goals',
            goals,
            setGoals,
            newGoal,
            setNewGoal,
            'Add a therapy goal...'
          )}

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Clinical & Reflection Notes</Text>
            <TextInput
              style={styles.notesInput}
              value={clinicalNotes}
              onChangeText={setClinicalNotes}
              placeholder="Write private follow-up notes or takeaways..."
              placeholderTextColor={colors.textMuted}
              multiline
            />
          </View>

          <View style={styles.privacyBox}>
            <Feather name="lock" size={13} color={colors.textSecondary} />
            <Text style={styles.privacyText}>
              Only visible to you and your counselor.
            </Text>
          </View>

          {savedToast && (
            <View style={styles.toast}>
              <Feather name="check-circle" size={15} color={colors.textEmerald} />
              <Text style={styles.toastText}>Summary saved and synced securely.</Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.bottomInner}>
          <Button
            title="Save Summary"
            variant="primary"
            size="lg"
            fullWidth
            loading={saving}
            onPress={handleSave}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2EE',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.primary,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 28,
  },
  scrollContentWide: {
    paddingHorizontal: 30,
  },
  innerWrap: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    gap: 16,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.mintLight,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  aiBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textEmerald,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E7ECE8',
    ...shadows.sm,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 12,
  },
  bulletList: {
    gap: 8,
    marginBottom: 12,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F7FAF8',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#EAF0EC',
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.mint,
  },
  bulletInput: {
    fontFamily: 'PlusJakartaSans_400Regular',
    flex: 1,
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 19,
  },
  removeBtn: {
    padding: 4,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addInput: {
    fontFamily: 'PlusJakartaSans_400Regular',
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE5DF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: colors.textPrimary,
  },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notesInput: {
    fontFamily: 'PlusJakartaSans_400Regular',
    backgroundColor: '#F7FAF8',
    borderWidth: 1,
    borderColor: '#DCE5DF',
    borderRadius: 14,
    padding: 12,
    fontSize: 13,
    color: colors.textPrimary,
    minHeight: 90,
    textAlignVertical: 'top',
  },
  privacyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  privacyText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.mintLight,
    padding: 12,
    borderRadius: 14,
  },
  toastText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textEmerald,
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
    maxWidth: 760,
    alignSelf: 'center',
  },
});
