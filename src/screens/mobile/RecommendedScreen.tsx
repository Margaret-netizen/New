import React, { useState, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  useWindowDimensions,
} from 'react-native';
import { Text } from '../../components/common/AppText';
import { colors, shadows } from '../../theme/colors';
import { Counselor } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';
import { SUPPORT_TOPICS } from '../../data/mockData';

interface RecommendedScreenProps {
  onSelectCounselor: (counselor: Counselor) => void;
  onEditPreferences?: () => void;
}

type FilterChip = 'all' | 'online' | 'faith' | 'favorites';

export const RecommendedScreen: React.FC<RecommendedScreenProps> = ({
  onSelectCounselor,
  onEditPreferences,
}) => {
  const { width } = useWindowDimensions();
  const isWide = width >= 760;
  const {
    counselors,
    favoriteCounselorIds,
    toggleFavoriteCounselor,
    selectedTopicIds,
    preferences,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterChip>('all');

  const selectedTopicLabels = useMemo(
    () =>
      SUPPORT_TOPICS.filter((t) => selectedTopicIds.includes(t.id)).map((t) =>
        t.label.toLowerCase()
      ),
    [selectedTopicIds]
  );

  const scoredCounselors = useMemo(() => {
    return counselors
      .map((counselor) => {
        let score = 0;
        counselor.specialties.forEach((spec) => {
          const s = spec.toLowerCase();
          if (selectedTopicLabels.some((lbl) => lbl.includes(s) || s.includes(lbl.split(' ')[0]))) {
            score += 3;
          }
        });
        if (
          preferences.language !== 'English + others' &&
          preferences.language !== 'English only' &&
          counselor.languages.some((l) =>
            l.toLowerCase().includes(preferences.language.toLowerCase())
          )
        ) {
          score += 2;
        }
        if (preferences.faith === 'Faith-friendly' && counselor.faithFriendly) {
          score += 2;
        }
        if (preferences.budget === 'Under $40' && counselor.hourlyPrice <= 40) {
          score += 1;
        }
        if (counselor.isOnline) score += 1;
        return { counselor, score };
      })
      .sort((a, b) => b.score - a.score);
  }, [counselors, selectedTopicLabels, preferences]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scoredCounselors.filter(({ counselor }) => {
      if (activeFilter === 'online' && !counselor.isOnline) return false;
      if (activeFilter === 'faith' && !counselor.faithFriendly) return false;
      if (activeFilter === 'favorites' && !favoriteCounselorIds.includes(counselor.id)) return false;

      if (!q) return true;
      return (
        counselor.name.toLowerCase().includes(q) ||
        counselor.role.toLowerCase().includes(q) ||
        counselor.specialties.some((s) => s.toLowerCase().includes(q)) ||
        counselor.languages.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [scoredCounselors, searchQuery, activeFilter, favoriteCounselorIds]);

  const filterChips: { id: FilterChip; label: string }[] = [
    { id: 'all', label: 'All Counselors' },
    { id: 'online', label: 'Online Now' },
    { id: 'faith', label: 'Faith-Friendly' },
    { id: 'favorites', label: `Favorites (${favoriteCounselorIds.length})` },
  ];

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.scrollContent, isWide && styles.scrollContentWide]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Find Your Counselor</Text>
          <Text style={styles.subtitle}>
            Matched to your goals ({selectedTopicIds.length} focus areas • {preferences.language})
          </Text>
        </View>
        {onEditPreferences && (
          <TouchableOpacity onPress={onEditPreferences} style={styles.prefsBtn}>
            <Feather name="sliders" size={14} color={colors.primary} />
            <Text style={styles.prefsBtnText}>Match Preferences</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Search & Filter Row */}
      <View style={styles.controlsWrap}>
        <View style={styles.searchBox}>
          <Feather name="search" size={16} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by name, specialty (e.g. Anxiety), or language..."
            placeholderTextColor={colors.textMuted}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Feather name="x" size={16} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {filterChips.map((chip) => {
            const active = activeFilter === chip.id;
            return (
              <TouchableOpacity
                key={chip.id}
                onPress={() => setActiveFilter(chip.id)}
                style={[styles.filterChip, active && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                  {chip.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Counselor Grid */}
      {filtered.length === 0 ? (
        <View style={styles.emptyCard}>
          <Feather name="users" size={28} color={colors.textMuted} />
          <Text style={styles.emptyTitle}>No counselors match your filter</Text>
          <Text style={styles.emptySub}>Try clearing your search or switching back to All Counselors.</Text>
          <TouchableOpacity
            onPress={() => {
              setSearchQuery('');
              setActiveFilter('all');
            }}
            style={styles.resetBtn}
          >
            <Text style={styles.resetBtnText}>Reset filters</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={[styles.cardList, isWide && styles.cardGrid]}>
          {filtered.map(({ counselor, score }, idx) => {
            const isFav = favoriteCounselorIds.includes(counselor.id);
            const isTopMatch = idx === 0 && score >= 3;

            return (
              <TouchableOpacity
                key={counselor.id}
                activeOpacity={0.88}
                onPress={() => onSelectCounselor(counselor)}
                style={[styles.counselorCard, isWide && styles.counselorCardWide]}
              >
                <View style={styles.cardTop}>
                  <View style={styles.avatarWrap}>
                    <Image source={{ uri: counselor.avatarUrl }} style={styles.avatar} />
                    {counselor.isOnline && <View style={styles.onlineDot} />}
                  </View>

                  <View style={styles.infoCol}>
                    <View style={styles.nameRow}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, flexWrap: 'wrap' }}>
                        <Text style={styles.nameText}>{counselor.name}</Text>
                        {isTopMatch && <Badge label="Best Match" variant="online" size="sm" />}
                      </View>
                      <TouchableOpacity
                        onPress={(e) => {
                          e.stopPropagation?.();
                          toggleFavoriteCounselor(counselor.id);
                        }}
                        style={styles.favBtn}
                      >
                        <Ionicons
                          name={isFav ? 'heart' : 'heart-outline'}
                          size={20}
                          color={isFav ? '#E11D48' : '#9CA3AF'}
                        />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.roleText}>{counselor.role}</Text>

                    <View style={styles.ratingRow}>
                      <Ionicons name="star" size={13} color="#F59E0B" />
                      <Text style={styles.ratingValue}>{counselor.rating}</Text>
                      <Text style={styles.reviewsCount}>({counselor.reviewsCount} reviews)</Text>
                      <Text style={styles.langText}>• {counselor.languages.join(', ')}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.chipsRow}>
                  {counselor.specialties.map((spec, i) => (
                    <Badge key={i} label={spec} variant="neutral" size="sm" />
                  ))}
                  {counselor.faithFriendly && (
                    <Badge label="Faith-friendly" variant="sage" size="sm" />
                  )}
                </View>

                <View style={styles.cardBottom}>
                  <Text style={styles.rateText}>{counselor.rate}</Text>
                  <View style={styles.viewProfileBtn}>
                    <Text style={styles.viewProfileText}>View profile & book</Text>
                    <Feather name="arrow-right" size={13} color={colors.primary} />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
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
    paddingTop: 26,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  prefsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryGhost,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.14)',
  },
  prefsBtnText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.primary,
  },
  controlsWrap: {
    gap: 12,
    marginBottom: 20,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.1)',
    ...shadows.sm,
  },
  searchInput: {
    fontFamily: 'PlusJakartaSans_400Regular',
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
  },
  chipsScroll: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EAE5',
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  cardList: {
    gap: 14,
  },
  cardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  counselorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.08)',
    justifyContent: 'space-between',
    ...shadows.sm,
  },
  counselorCardWide: {
    width: '48.8%',
  },
  cardTop: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  avatarWrap: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E5E7EB',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 13,
    height: 13,
    borderRadius: 6.5,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  infoCol: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nameText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  favBtn: {
    padding: 4,
  },
  roleText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginVertical: 3,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
    flexWrap: 'wrap',
  },
  ratingValue: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  reviewsCount: {
    fontSize: 11,
    color: colors.textMuted,
  },
  langText: {
    fontSize: 11,
    color: colors.textSecondary,
    marginLeft: 2,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 14,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F4F1',
  },
  rateText: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.primary,
  },
  viewProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primaryGhost,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  viewProfileText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.primary,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 36,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#E7ECE8',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  emptySub: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  resetBtn: {
    marginTop: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 16,
  },
  resetBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
});
