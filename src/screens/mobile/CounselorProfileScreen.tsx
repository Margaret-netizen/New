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
import { Appointment, Counselor, SessionMode } from '../../types';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';

interface CounselorProfileScreenProps {
  counselor: Counselor;
  onBack: () => void;
  onBookingConfirmed: (appointment: Appointment) => void;
  onViewAppointments: () => void;
}

const DATE_OPTIONS = ['Today', 'Tomorrow', 'Fri, Aug 26', 'Sat, Aug 27'];

export const CounselorProfileScreen: React.FC<CounselorProfileScreenProps> = ({
  counselor,
  onBack,
  onBookingConfirmed,
  onViewAppointments,
}) => {
  const { width } = useWindowDimensions();
  const isWide = width >= 860;
  const {
    preferredMode,
    favoriteCounselorIds,
    toggleFavoriteCounselor,
    appointments,
    bookAppointment,
  } = useApp();

  const isFavorite = favoriteCounselorIds.includes(counselor.id);

  const [selectedDate, setSelectedDate] = useState<string>(DATE_OPTIONS[0]);
  const [selectedTime, setSelectedTime] = useState<string>(
    counselor.availableTimes[0] || '10:00 AM'
  );
  const [selectedMode, setSelectedMode] = useState<SessionMode>(preferredMode);
  const [bookingNote, setBookingNote] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [confirmedAppt, setConfirmedAppt] = useState<Appointment | null>(null);

  const bookedSlotsForDate = useMemo(() => {
    return appointments
      .filter(
        (a) =>
          (a.counselorId === counselor.id || a.counselorName === counselor.name) &&
          a.date === selectedDate &&
          a.status !== 'cancelled'
      )
      .map((a) => a.time);
  }, [appointments, counselor, selectedDate]);

  const handleConfirmBooking = async () => {
    if (!selectedTime || bookedSlotsForDate.includes(selectedTime)) return;
    setIsBooking(true);
    try {
      const created = await bookAppointment({
        counselor,
        date: selectedDate,
        time: selectedTime,
        mode: selectedMode,
        note: bookingNote.trim() || undefined,
      });
      setConfirmedAppt(created);
    } finally {
      setIsBooking(false);
    }
  };

  const modeOptions: { id: SessionMode; label: string; icon: 'message-square' | 'phone' | 'video' }[] = [
    { id: 'chat', label: 'Chat', icon: 'message-square' },
    { id: 'audio', label: 'Audio', icon: 'phone' },
    { id: 'video', label: 'Video', icon: 'video' },
  ];

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.navBar}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Feather name="chevron-left" size={22} color={colors.primary} />
          <Text style={styles.backLabel}>Back to Counselors</Text>
        </TouchableOpacity>
        <Text style={styles.rateChip}>{counselor.rate}</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, isWide && styles.scrollContentWide]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.layoutRow, isWide && styles.layoutRowWide]}>
          {/* Left Column: Profile & Bio */}
          <View style={[styles.leftCol, isWide && { flex: 1 }]}>
            <View style={styles.heroCard}>
              <View style={styles.heroTop}>
                <View style={{ position: 'relative' }}>
                  <Image source={{ uri: counselor.avatarUrl }} style={styles.heroAvatar} />
                  {counselor.isOnline && <View style={styles.onlineDot} />}
                </View>
                <View style={styles.heroInfo}>
                  <View style={styles.nameRow}>
                    <Text style={styles.heroName}>{counselor.name}</Text>
                    <TouchableOpacity
                      onPress={() => toggleFavoriteCounselor(counselor.id)}
                      style={styles.favBtn}
                    >
                      <Ionicons
                        name={isFavorite ? 'heart' : 'heart-outline'}
                        size={22}
                        color={isFavorite ? '#E11D48' : '#9CA3AF'}
                      />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.heroRole}>{counselor.role}</Text>
                  <View style={styles.ratingRow}>
                    <Ionicons name="star" size={14} color="#F59E0B" />
                    <Text style={styles.ratingScore}>{counselor.rating}</Text>
                    <Text style={styles.reviewsCount}>({counselor.reviewsCount} reviews)</Text>
                  </View>
                </View>
              </View>

              <View style={styles.chipsRow}>
                {counselor.specialties.map((spec, i) => (
                  <Badge key={i} label={spec} variant="neutral" size="sm" />
                ))}
              </View>

              <View style={styles.badgesRow}>
                <View style={styles.metaBadge}>
                  <Feather name="globe" size={12} color={colors.primary} />
                  <Text style={styles.metaBadgeText}>{counselor.languages.join(' • ')}</Text>
                </View>
                {counselor.faithFriendly && (
                  <View style={styles.metaBadge}>
                    <Feather name="heart" size={12} color={colors.primary} />
                    <Text style={styles.metaBadgeText}>Faith-friendly</Text>
                  </View>
                )}
              </View>

              <View style={styles.rateHighlight}>
                <Text style={styles.rateValue}>{counselor.rate}</Text>
                <Text style={styles.rateSub}>45-min private consultation</Text>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>About {counselor.name.split(' ')[0]}</Text>
              <Text style={styles.bioText}>{counselor.bio}</Text>
            </View>
          </View>

          {/* Right Column: Booking Panel */}
          <View style={[styles.rightCol, isWide && { flex: 1.05 }]}>
            {confirmedAppt ? (
              <View style={styles.confirmedCard}>
                <View style={styles.confirmedIconWrap}>
                  <Feather name="check-circle" size={32} color={colors.mint} />
                </View>
                <Text style={styles.confirmedTitle}>Session Booked!</Text>
                <Text style={styles.confirmedSub}>
                  Your {confirmedAppt.mode} session with {confirmedAppt.counselorName} is confirmed for{' '}
                  {confirmedAppt.date} at {confirmedAppt.time}.
                </Text>

                <View style={styles.confirmedActions}>
                  <Button
                    title="Open Session Now"
                    variant="primary"
                    size="lg"
                    fullWidth
                    onPress={() => onBookingConfirmed(confirmedAppt)}
                  />
                  <Button
                    title="View My Appointments"
                    variant="secondary"
                    size="md"
                    fullWidth
                    onPress={onViewAppointments}
                  />
                </View>
              </View>
            ) : (
              <View style={styles.sectionCard}>
                <Text style={styles.sectionTitle}>Book a Session</Text>

                {/* Date Picker */}
                <Text style={styles.fieldLabel}>1. Select Date</Text>
                <View style={styles.pillRow}>
                  {DATE_OPTIONS.map((d) => {
                    const active = selectedDate === d;
                    return (
                      <TouchableOpacity
                        key={d}
                        onPress={() => setSelectedDate(d)}
                        style={[styles.choicePill, active && styles.choicePillActive]}
                      >
                        <Text style={[styles.choicePillText, active && styles.choicePillTextActive]}>
                          {d}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Time Slot Picker */}
                <Text style={styles.fieldLabel}>2. Select Time ({selectedDate})</Text>
                <View style={styles.timeSlotsGrid}>
                  {counselor.availableTimes.map((time) => {
                    const isBooked = bookedSlotsForDate.includes(time);
                    const isSelected = selectedTime === time && !isBooked;
                    return (
                      <TouchableOpacity
                        key={time}
                        disabled={isBooked}
                        activeOpacity={0.8}
                        onPress={() => setSelectedTime(time)}
                        style={[
                          styles.timeSlot,
                          isSelected && styles.timeSlotSelected,
                          isBooked && styles.timeSlotBooked,
                        ]}
                      >
                        <Text
                          style={[
                            styles.timeSlotText,
                            isSelected && styles.timeSlotTextSelected,
                            isBooked && styles.timeSlotTextBooked,
                          ]}
                        >
                          {time} {isBooked ? '(Booked)' : ''}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Session Type Picker */}
                <Text style={styles.fieldLabel}>3. Session Format</Text>
                <View style={styles.pillRow}>
                  {modeOptions.map((m) => {
                    const active = selectedMode === m.id;
                    return (
                      <TouchableOpacity
                        key={m.id}
                        onPress={() => setSelectedMode(m.id)}
                        style={[styles.modePill, active && styles.choicePillActive]}
                      >
                        <Feather
                          name={m.icon}
                          size={14}
                          color={active ? '#FFFFFF' : colors.primary}
                        />
                        <Text style={[styles.choicePillText, active && styles.choicePillTextActive]}>
                          {m.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Optional Note */}
                <Text style={styles.fieldLabel}>4. Note for your counselor (optional)</Text>
                <TextInput
                  style={styles.noteInput}
                  value={bookingNote}
                  onChangeText={setBookingNote}
                  placeholder="Share what's on your mind ahead of the session..."
                  placeholderTextColor={colors.textMuted}
                  multiline
                />

                <Button
                  title={`Confirm Booking • ${selectedDate}, ${selectedTime}`}
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={isBooking}
                  disabled={bookedSlotsForDate.includes(selectedTime)}
                  onPress={handleConfirmBooking}
                  style={{ marginTop: 16 }}
                />
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2EE',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.primary,
  },
  rateChip: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textEmerald,
    backgroundColor: colors.mintLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 32,
  },
  scrollContentWide: {
    paddingHorizontal: 30,
    paddingTop: 24,
  },
  layoutRow: {
    gap: 18,
  },
  layoutRowWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 24,
  },
  leftCol: {
    gap: 18,
  },
  rightCol: {
    gap: 18,
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E7ECE8',
    ...shadows.sm,
  },
  heroTop: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 14,
  },
  heroAvatar: {
    width: 74,
    height: 74,
    borderRadius: 37,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.mint,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  heroInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroName: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  favBtn: {
    padding: 2,
  },
  heroRole: {
    fontSize: 13,
    color: colors.textSecondary,
    marginVertical: 3,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingScore: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  reviewsCount: {
    fontSize: 12,
    color: colors.textMuted,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.sageLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  metaBadgeText: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '600',
  },
  rateHighlight: {
    backgroundColor: '#F7FAF8',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rateValue: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.primary,
  },
  rateSub: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E7ECE8',
    ...shadows.sm,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  bioText: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
    marginTop: 12,
    marginBottom: 8,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  choicePill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  choicePillActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  choicePillText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  choicePillTextActive: {
    color: '#FFFFFF',
  },
  timeSlotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeSlot: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    minWidth: 88,
    alignItems: 'center',
  },
  timeSlotSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  timeSlotBooked: {
    backgroundColor: '#F3F4F6',
    borderColor: '#E5E7EB',
    opacity: 0.6,
  },
  timeSlotText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  timeSlotTextSelected: {
    color: '#FFFFFF',
  },
  timeSlotTextBooked: {
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  noteInput: {
    fontFamily: 'PlusJakartaSans_400Regular',
    backgroundColor: '#F7FAF8',
    borderWidth: 1,
    borderColor: '#E2EBE5',
    borderRadius: 14,
    padding: 12,
    fontSize: 13,
    color: colors.textPrimary,
    minHeight: 72,
    textAlignVertical: 'top',
  },
  confirmedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.mint,
    ...shadows.md,
  },
  confirmedIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.mintLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  confirmedTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 8,
  },
  confirmedSub: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 22,
  },
  confirmedActions: {
    width: '100%',
    gap: 10,
  },
});
