import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  useWindowDimensions,
} from 'react-native';
import { Text } from '../../components/common/AppText';
import { colors } from '../../theme/colors';
import { SUPPORT_TOPICS } from '../../data/mockData';
import { Button } from '../../components/common/Button';
import { Feather } from '@expo/vector-icons';

interface SupportTopicsScreenProps {
  initialSelectedIds?: string[];
  onNext: (selectedTopicIds: string[]) => void;
  onBack: () => void;
}

export const SupportTopicsScreen: React.FC<SupportTopicsScreenProps> = ({
  initialSelectedIds = ['rel', 'stress', 'anxiety'],
  onNext,
  onBack,
}) => {
  const { width } = useWindowDimensions();
  const isWide = width >= 720;
  const [selectedIds, setSelectedIds] = useState<string[]>(initialSelectedIds);

  const toggleTopic = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getFeatherIconName = (name: string): any => {
    switch (name) {
      case 'heart': return 'heart';
      case 'zap': return 'zap';
      case 'feather': return 'feather';
      case 'cloud': return 'cloud-rain';
      case 'briefcase': return 'briefcase';
      case 'users': return 'users';
      case 'smile': return 'smile';
      case 'book-open': return 'book-open';
      case 'star': return 'star';
      case 'message-circle': return 'message-circle';
      default: return 'check-circle';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navBar}>
        <View style={styles.navInner}>
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <Feather name="chevron-left" size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.stepBadge}>Step 1 of 3</Text>
          <View style={{ width: 36 }} />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.centeredWrap}>
          <Text style={styles.title}>What would you like support with?</Text>
          <Text style={styles.subtitle}>
            Choose all that apply (you can always change this later)
          </Text>

          <View style={[styles.list, isWide && styles.listGrid]}>
            {SUPPORT_TOPICS.map((topic) => {
              const isSelected = selectedIds.includes(topic.id);
              return (
                <TouchableOpacity
                  key={topic.id}
                  activeOpacity={0.8}
                  onPress={() => toggleTopic(topic.id)}
                  style={[
                    styles.topicRow,
                    isWide && styles.topicRowWide,
                    isSelected && styles.topicRowSelected,
                  ]}
                >
                  <View style={styles.topicLeft}>
                    <View
                      style={[
                        styles.iconCircle,
                        isSelected && styles.iconCircleSelected,
                      ]}
                    >
                      <Feather
                        name={getFeatherIconName(topic.iconName)}
                        size={16}
                        color={isSelected ? colors.primary : colors.textSecondary}
                      />
                    </View>
                    <Text
                      style={[
                        styles.topicLabel,
                        isSelected && styles.topicLabelSelected,
                      ]}
                    >
                      {topic.label}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.checkbox,
                      isSelected && styles.checkboxSelected,
                    ]}
                  >
                    {isSelected && (
                      <Feather name="check" size={13} color="#FFFFFF" />
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View style={styles.bottomInner}>
          <Button
            title={selectedIds.length > 0 ? `Next (${selectedIds.length} selected)` : 'Next'}
            disabled={selectedIds.length === 0}
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => onNext(selectedIds)}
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
  },
  centeredWrap: {
    width: '100%',
    maxWidth: 720,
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
    marginBottom: 22,
    lineHeight: 20,
  },
  list: {
    gap: 10,
  },
  listGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#E8EDE9',
    backgroundColor: '#FFFFFF',
  },
  topicRowWide: {
    width: '48.8%',
  },
  topicRowSelected: {
    borderColor: colors.primary,
    backgroundColor: '#F3F9F5',
  },
  topicLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconCircleSelected: {
    backgroundColor: colors.sageLight,
  },
  topicLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textPrimary,
    flex: 1,
  },
  topicLabelSelected: {
    fontWeight: '500',
    color: colors.primary,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  checkboxSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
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
    maxWidth: 720,
    alignSelf: 'center',
  },
});
