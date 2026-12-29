import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  TextInput,
  Switch,
  useWindowDimensions,
} from 'react-native';
import { colors, shadows } from '../../theme/colors';
import { NkomoLogo } from '../../components/common/NkomoLogo';
import { MoodTracker } from '../../components/client/MoodTracker';
import { BreathingModal } from '../../components/client/BreathingModal';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { RecommendedScreen } from '../mobile/RecommendedScreen';
import { CounselorProfileScreen } from '../mobile/CounselorProfileScreen';
import { ChatScreen } from '../mobile/ChatScreen';
import { SessionSummaryScreen } from '../mobile/SessionSummaryScreen';
import { useApp } from '../../context/AppContext';
import { Appointment, ClientNavTab, Counselor, SessionMode } from '../../types';
import { SUPPORT_TOPICS } from '../../data/mockData';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export const ClientWebDashboard: React.FC = () => {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const {
    user,
    counselors,
    appointments,
    moods,
    selectedTopicIds,
    preferences,
    preferredMode,
    notificationsEnabled,
    setNotificationsEnabled,
    remindersEnabled,
    setRemindersEnabled,
    setAuthStage,
    signOut,
    updateUserProfile,
    updateAppointmentStatus,
    rescheduleAppointment,
  } = useApp();

  const [activeNav, setActiveNav] = useState<ClientNavTab>('dashboard');
  const [selectedCounselor, setSelectedCounselor] = useState<Counselor>(counselors[0]);
  const [viewingProfile, setViewingProfile] = useState(false);
  const [viewingSummary, setViewingSummary] = useState(false);
  const [activeSessionMode, setActiveSessionMode] = useState<SessionMode>(preferredMode);
  const [showBreathing, setShowBreathing] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [apptFilter, setApptFilter] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('Tomorrow');
  const [rescheduleTime, setRescheduleTime] = useState('10:00 AM');
  const [profileName, setProfileName] = useState(user?.name || 'Adeola Osei');
  const [profileEmail, setProfileEmail] = useState(user?.email || 'adeola.osei@example.com');
  const [profileSaved, setProfileSaved] = useState(false);

  const clientName = user?.name || 'Adeola Osei';
  const firstName = clientName.split(' ')[0];

  const upcomingAppointments = useMemo(
    () => appointments.filter((a) => a.status === 'confirmed' || a.status === 'pending'),
    [appointments]
  );

  const nextAppointment = upcomingAppointments[0] || null;

  const filteredAppointments = useMemo(() => {
    if (apptFilter === 'upcoming') {
      return appointments.filter((a) => a.status === 'confirmed' || a.status === 'pending');
    }
    return appointments.filter((a) => a.status === apptFilter);
  }, [appointments, apptFilter]);

  const matchedCounselorForAppt = (appt: Appointment) =>
    counselors.find((c) => c.id === appt.counselorId || c.name === appt.counselorName) ||
    counselors[0];

  const openSessionWith = (counselor: Counselor, mode: SessionMode = 'chat') => {
    setSelectedCounselor(counselor);
    setActiveSessionMode(mode);
    setViewingProfile(false);
    setViewingSummary(false);
    setActiveNav('messages');
  };

  const navItems: { id: ClientNavTab; label: string; shortLabel: string; icon: any }[] = [
    { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: 'home' },
    { id: 'counselors', label: 'Counselors', shortLabel: 'Counselors', icon: 'users' },
    { id: 'appointments', label: 'Appointments', shortLabel: 'Bookings', icon: 'calendar' },
    { id: 'messages', label: 'Messages', shortLabel: 'Session', icon: 'message-square' },
    { id: 'profile', label: 'Profile & Settings', shortLabel: 'Profile', icon: 'user' },
  ];

  const handleNavChange = (tab: ClientNavTab) => {
    setActiveNav(tab);
    setViewingProfile(false);
    setViewingSummary(false);
    setShowNotifications(false);
  };

  const selectedTopicLabels = SUPPORT_TOPICS.filter((t) => selectedTopicIds.includes(t.id)).map(
    (t) => t.label
  );

  const renderMainBody = () => {
    if (activeNav === 'counselors') {
      if (viewingProfile) {
        return (
          <CounselorProfileScreen
            counselor={selectedCounselor}
            onBack={() => setViewingProfile(false)}
            onBookingConfirmed={(appt) => openSessionWith(selectedCounselor, appt.mode)}
            onViewAppointments={() => {
              setViewingProfile(false);
              setActiveNav('appointments');
            }}
          />
        );
      }
      return (
        <RecommendedScreen
          onSelectCounselor={(c) => {
            setSelectedCounselor(c);
            setViewingProfile(true);
          }}
          onEditPreferences={() => setAuthStage('onboarding_topics')}
        />
      );
    }

    if (activeNav === 'messages') {
      if (viewingSummary) {
        return <SessionSummaryScreen onClose={() => setViewingSummary(false)} />;
      }
      return (
        <View style={{ flex: 1 }}>
          {/* Counselor Quick Switcher Strip */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.threadStrip}
            contentContainerStyle={styles.threadStripContent}
          >
            {counselors.map((c) => {
              const active = selectedCounselor.id === c.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setSelectedCounselor(c)}
                  style={[styles.threadPill, active && styles.threadPillActive]}
                >
                  <Image source={{ uri: c.avatarUrl }} style={styles.threadAvatar} />
                  <Text style={[styles.threadName, active && styles.threadNameActive]}>
                    {c.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <ChatScreen
            counselor={selectedCounselor}
            clientName={clientName}
            clientAvatar={user?.avatarUrl}
            initialMode={activeSessionMode}
            viewerRole="client"
            onOpenSummary={() => setViewingSummary(true)}
          />
        </View>
      );
    }

    if (activeNav === 'appointments') {
      return (
        <ScrollView
          style={styles.mainArea}
          contentContainerStyle={[styles.mainContent, !isWide && styles.mainContentCompact]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.sectionTopRow}>
            <View>
              <Text style={styles.greetingTitle}>My Appointments</Text>
              <Text style={styles.greetingSubtitle}>
                Manage your upcoming, completed, and cancelled counseling sessions.
              </Text>
            </View>
            <Button
              title="+ Book Session"
              size="sm"
              onPress={() => handleNavChange('counselors')}
            />
          </View>

          {/* Filter Tabs */}
          <View style={styles.filterRow}>
            {(['upcoming', 'completed', 'cancelled'] as const).map((tab) => {
              const active = apptFilter === tab;
              return (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setApptFilter(tab)}
                  style={[styles.filterTab, active && styles.filterTabActive]}
                >
                  <Text style={[styles.filterTabText, active && styles.filterTabTextActive]}>
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {filteredAppointments.length === 0 ? (
            <View style={styles.tabCard}>
              <Text style={styles.emptyTitle}>No {apptFilter} appointments</Text>
              <Text style={styles.emptySub}>
                Browse verified counselors to schedule a chat, audio, or video session.
              </Text>
              <Button
                title="Find a Counselor"
                size="md"
                onPress={() => handleNavChange('counselors')}
                style={{ alignSelf: 'flex-start', marginTop: 12 }}
              />
            </View>
          ) : (
            <View style={{ gap: 14 }}>
              {filteredAppointments.map((appt) => {
                const c = matchedCounselorForAppt(appt);
                return (
                  <View key={appt.id} style={styles.apptCard}>
                    <View style={styles.apptCardTop}>
                      <Image
                        source={{ uri: appt.counselorAvatar || c.avatarUrl }}
                        style={styles.counselorThumb}
                      />
                      <View style={{ flex: 1 }}>
                        <View style={styles.apptTitleRow}>
                          <Text style={styles.dateTimeText}>
                            {appt.date} • {appt.time}
                          </Text>
                          <Badge
                            label={appt.status.charAt(0).toUpperCase() + appt.status.slice(1)}
                            variant={
                              appt.status === 'confirmed'
                                ? 'online'
                                : appt.status === 'pending'
                                ? 'amber'
                                : appt.status === 'completed'
                                ? 'green'
                                : 'neutral'
                            }
                          />
                        </View>
                        <Text style={styles.counselorNameText}>{appt.counselorName}</Text>
                        <Text style={styles.apptMeta}>
                          {appt.mode.toUpperCase()} Session • {appt.duration}
                        </Text>
                        {appt.note ? (
                          <Text style={styles.apptNote}>Note: "{appt.note}"</Text>
                        ) : null}
                      </View>
                    </View>

                    <View style={styles.apptActions}>
                      {appt.status !== 'cancelled' && (
                        <TouchableOpacity
                          onPress={() => openSessionWith(c, appt.mode)}
                          style={styles.primaryActionChip}
                        >
                          <Feather name="message-circle" size={13} color="#FFFFFF" />
                          <Text style={styles.primaryActionChipText}>
                            {appt.status === 'completed' ? 'View Transcript' : 'Join Session'}
                          </Text>
                        </TouchableOpacity>
                      )}

                      {(appt.status === 'confirmed' || appt.status === 'pending') && (
                        <>
                          <TouchableOpacity
                            onPress={() => {
                              setRescheduleTarget(appt);
                              setRescheduleDate(appt.date);
                              setRescheduleTime(appt.time);
                            }}
                            style={styles.secondaryActionChip}
                          >
                            <Feather name="calendar" size={13} color={colors.primary} />
                            <Text style={styles.secondaryActionChipText}>Reschedule</Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            onPress={() => updateAppointmentStatus(appt.id, 'cancelled')}
                            style={styles.dangerActionChip}
                          >
                            <Feather name="x-circle" size={13} color={colors.danger} />
                            <Text style={styles.dangerActionChipText}>Cancel</Text>
                          </TouchableOpacity>
                        </>
                      )}

                      {appt.status === 'completed' && (
                        <TouchableOpacity
                          onPress={() => {
                            setSelectedCounselor(c);
                            setActiveNav('messages');
                            setViewingSummary(true);
                          }}
                          style={styles.secondaryActionChip}
                        >
                          <Feather name="file-text" size={13} color={colors.primary} />
                          <Text style={styles.secondaryActionChipText}>View AI Summary</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      );
    }

    if (activeNav === 'profile') {
      return (
        <ScrollView
          style={styles.mainArea}
          contentContainerStyle={[styles.mainContent, !isWide && styles.mainContentCompact]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.greetingTitle}>Profile & Settings</Text>
          <Text style={styles.greetingSubtitle}>
            Manage your personal details, matching preferences, and privacy controls.
          </Text>

          <View style={styles.tabCard}>
            <View style={styles.profileHeader}>
              <Image
                source={{ uri: user?.avatarUrl }}
                style={styles.profileAvatarLg}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.profileNameLg}>{clientName}</Text>
                <Text style={styles.profileEmail}>{user?.email}</Text>
                <Text style={styles.profilePlan}>{user?.plan || 'Premium Care Plan'}</Text>
              </View>
            </View>

            <View style={styles.formGrid}>
              <View style={styles.formField}>
                <Text style={styles.fieldLabel}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  value={profileName}
                  onChangeText={setProfileName}
                />
              </View>
              <View style={styles.formField}>
                <Text style={styles.fieldLabel}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  value={profileEmail}
                  onChangeText={setProfileEmail}
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 }}>
              <Button
                title="Save Changes"
                size="sm"
                onPress={() => {
                  updateUserProfile({ name: profileName.trim() || clientName, email: profileEmail.trim() });
                  setProfileSaved(true);
                  setTimeout(() => setProfileSaved(false), 2500);
                }}
              />
              {profileSaved && (
                <Text style={{ fontSize: 12, color: colors.textEmerald, fontWeight: '700' }}>
                  ✓ Profile updated
                </Text>
              )}
            </View>
          </View>

          <View style={styles.tabCard}>
            <View style={styles.sectionTopRow}>
              <Text style={styles.blockTitle}>Your Care & Match Preferences</Text>
              <TouchableOpacity
                onPress={() => setAuthStage('onboarding_topics')}
                style={styles.secondaryActionChip}
              >
                <Feather name="edit-2" size={12} color={colors.primary} />
                <Text style={styles.secondaryActionChipText}>Update Quiz</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.prefSubLabel}>Selected Topics</Text>
            <View style={styles.chipsWrap}>
              {selectedTopicLabels.map((lbl) => (
                <Badge key={lbl} label={lbl} variant="sage" size="sm" />
              ))}
            </View>

            <View style={styles.prefMetaList}>
              <Text style={styles.prefMetaItem}>• Preferred format: {preferredMode.toUpperCase()}</Text>
              <Text style={styles.prefMetaItem}>• Language: {preferences.language}</Text>
              <Text style={styles.prefMetaItem}>• Faith preference: {preferences.faith}</Text>
              <Text style={styles.prefMetaItem}>• Budget: {preferences.budget}</Text>
            </View>
          </View>

          <View style={styles.tabCard}>
            <Text style={styles.blockTitle}>Notifications & Privacy</Text>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchTitle}>Appointment Reminders</Text>
                <Text style={styles.switchSub}>Receive alerts 15 minutes before sessions</Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: '#D1D5DB', true: colors.mint }}
              />
            </View>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchTitle}>Daily Mood & Breathing Prompts</Text>
                <Text style={styles.switchSub}>Gentle daily check-in reminders</Text>
              </View>
              <Switch
                value={remindersEnabled}
                onValueChange={setRemindersEnabled}
                trackColor={{ false: '#D1D5DB', true: colors.mint }}
              />
            </View>
          </View>

          <View style={styles.tabCard}>
            <Text style={styles.blockTitle}>Help & Crisis Support</Text>
            <Text style={{ fontSize: 13, color: colors.danger, fontWeight: '700', marginBottom: 8 }}>
              If you are in immediate crisis, please call emergency services or 988.
            </Text>
            <Text style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 16 }}>
              Support Team: support@nkomohealth.com • Available 24/7
            </Text>
            <Button title="Sign Out" variant="outline" size="md" onPress={signOut} />
          </View>
        </ScrollView>
      );
    }

    // Default: Dashboard
    return (
      <ScrollView
        style={styles.mainArea}
        contentContainerStyle={[styles.mainContent, !isWide && styles.mainContentCompact]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.greetingTitle, !isWide && { fontSize: 23 }]}>
              Hello, {firstName} 👋
            </Text>
            <Text style={styles.greetingSubtitle}>
              Take care of your mind. You matter.
            </Text>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity
              onPress={() => setShowNotifications(!showNotifications)}
              style={styles.iconButton}
            >
              <Feather name="bell" size={18} color={colors.textSecondary} />
              {upcomingAppointments.length > 0 && <View style={styles.notifDot} />}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleNavChange('counselors')}
              style={styles.iconButton}
            >
              <Feather name="search" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleNavChange('profile')}>
              <Image source={{ uri: user?.avatarUrl }} style={styles.avatarImg} />
            </TouchableOpacity>
          </View>
        </View>

        {showNotifications && (
          <View style={styles.notifDrawer}>
            <View style={styles.notifHeader}>
              <Text style={styles.notifTitle}>Notifications</Text>
              <TouchableOpacity onPress={() => setShowNotifications(false)}>
                <Feather name="x" size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            {nextAppointment ? (
              <Text style={styles.notifItem}>
                📅 Upcoming {nextAppointment.mode} session with {nextAppointment.counselorName} ({nextAppointment.date} at {nextAppointment.time}).
              </Text>
            ) : (
              <Text style={styles.notifItem}>🌿 You have no pending alerts right now.</Text>
            )}
          </View>
        )}

        {/* Next Session & Mood Tracker */}
        <View style={styles.topCardsRow}>
          <LinearGradient
            colors={['#ffffff', '#eaf5f0']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.nextSessionCard}
          >
            <View style={styles.cardHeaderRow}>
              <Text style={styles.cardSectionLabel}>Next session</Text>
              <View style={styles.livePill}>
                <View style={styles.greenPulse} />
                <Text style={styles.liveText}>
                  {nextAppointment ? nextAppointment.status.toUpperCase() : 'OPEN'}
                </Text>
              </View>
            </View>

            {nextAppointment ? (
              <>
                <View style={styles.sessionCounselorRow}>
                  <Image
                    source={{
                      uri:
                        nextAppointment.counselorAvatar ||
                        matchedCounselorForAppt(nextAppointment).avatarUrl,
                    }}
                    style={styles.counselorThumb}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.dateTimeText}>
                      {nextAppointment.date} • {nextAppointment.time}
                    </Text>
                    <Text style={styles.counselorNameText}>
                      with {nextAppointment.counselorName}
                    </Text>
                    <Text style={styles.modeTagText}>
                      {nextAppointment.mode.toUpperCase()} • {nextAppointment.duration}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() =>
                    openSessionWith(matchedCounselorForAppt(nextAppointment), nextAppointment.mode)
                  }
                  style={styles.viewDetailsBtn}
                >
                  <Text style={styles.viewDetailsText}>Join session & chat</Text>
                  <Feather name="arrow-right" size={14} color={colors.primary} />
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 16 }}>
                  You don't have an upcoming session scheduled yet. Book a time with a matched counselor.
                </Text>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => handleNavChange('counselors')}
                  style={styles.viewDetailsBtn}
                >
                  <Text style={styles.viewDetailsText}>Book a counselor</Text>
                  <Feather name="arrow-right" size={14} color={colors.primary} />
                </TouchableOpacity>
              </>
            )}
          </LinearGradient>

          <View style={styles.moodTrackerWrap}>
            <MoodTracker />
          </View>
        </View>

        {/* Quick Actions & Recommended Breathing */}
        <View style={styles.bottomGrid}>
          <View style={styles.quickActionsCard}>
            <Text style={styles.blockTitle}>Quick actions</Text>
            <View style={styles.actionsList}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => handleNavChange('counselors')}
                style={styles.actionListItem}
              >
                <View style={styles.actionIconBox}>
                  <Feather name="calendar" size={16} color={colors.primary} />
                </View>
                <Text style={styles.actionItemText}>Find & book a counselor</Text>
                <Feather name="chevron-right" size={16} color="#9CA3AF" />
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => handleNavChange('appointments')}
                style={styles.actionListItem}
              >
                <View style={styles.actionIconBox}>
                  <Feather name="clock" size={16} color={colors.primary} />
                </View>
                <Text style={styles.actionItemText}>
                  My appointments ({upcomingAppointments.length} upcoming)
                </Text>
                <Feather name="chevron-right" size={16} color="#9CA3AF" />
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => openSessionWith(selectedCounselor, 'chat')}
                style={styles.actionListItem}
              >
                <View style={styles.actionIconBox}>
                  <Feather name="message-circle" size={16} color={colors.primary} />
                </View>
                <Text style={styles.actionItemText}>Message my counselor</Text>
                <Feather name="chevron-right" size={16} color="#9CA3AF" />
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setShowProgressModal(true)}
                style={styles.actionListItem}
              >
                <View style={styles.actionIconBox}>
                  <Feather name="trending-up" size={16} color={colors.primary} />
                </View>
                <Text style={styles.actionItemText}>Track my progress</Text>
                <Feather name="chevron-right" size={16} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
          </View>

          <LinearGradient
            colors={['#ffffff', '#f0fdf4']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.resourceCard}
          >
            <View style={styles.resourceTop}>
              <Text style={styles.blockTitle}>Recommended for you</Text>
              <View style={styles.leafIconBadge}>
                <MaterialCommunityIcons name="spa-outline" size={18} color={colors.primary} />
              </View>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setShowBreathing(true)}
              style={styles.resourceInnerCard}
            >
              <View style={styles.resourceContent}>
                <Text style={styles.resourceTitle}>When life feels heavy</Text>
                <Text style={styles.resourceDesc}>
                  A guided 3-minute box breathing exercise to help you calm your nervous system.
                </Text>
                <View style={styles.resourceMetaRow}>
                  <Feather name="clock" size={12} color={colors.primary} />
                  <Text style={styles.resourceMetaText}>3 min • Self-care</Text>
                </View>
              </View>

              <View style={styles.startExerciseBtn}>
                <Feather name="play" size={16} color="#FFFFFF" />
              </View>
            </TouchableOpacity>

            <View style={styles.quoteCard}>
              <Text style={styles.quoteText}>
                "You don't have to carry it all by yourself. Small moments of gentleness matter."
              </Text>
            </View>
          </LinearGradient>
        </View>
      </ScrollView>
    );
  };

  return (
    <View style={[styles.container, !isWide && styles.containerCompact]}>
      {/* Desktop Sidebar */}
      {isWide ? (
        <View style={styles.sidebar}>
          <View style={styles.sidebarLogo}>
            <NkomoLogo size="md" variant="dark" />
          </View>

          <View style={styles.navGroup}>
            {navItems.map((link) => {
              const isActive = activeNav === link.id;
              return (
                <TouchableOpacity
                  key={link.id}
                  onPress={() => handleNavChange(link.id)}
                  style={[styles.navItem, isActive && styles.navItemActive]}
                >
                  <Feather
                    name={link.icon}
                    size={16}
                    color={isActive ? '#FFFFFF' : colors.textSecondary}
                  />
                  <Text style={[styles.navText, isActive && styles.navTextActive]}>
                    {link.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.sidebarFooter}>
            <Image source={{ uri: user?.avatarUrl }} style={styles.userThumb} />
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={styles.userName}>{clientName}</Text>
              <Text style={styles.userPlan}>{user?.plan || 'Client Member'}</Text>
            </View>
            <TouchableOpacity onPress={signOut} style={styles.signOutIcon}>
              <Feather name="log-out" size={15} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        /* Compact Mobile Header */
        <View style={styles.mobileHeader}>
          <NkomoLogo size="sm" variant="dark" />
          <TouchableOpacity onPress={() => handleNavChange('profile')} style={styles.mobileUserPill}>
            <Image source={{ uri: user?.avatarUrl }} style={styles.mobileAvatar} />
            <Text style={styles.mobileUserName}>{firstName}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Main Content */}
      <View style={styles.workspace}>{renderMainBody()}</View>

      {/* Compact Bottom Navigation */}
      {!isWide && (
        <View style={styles.bottomNav}>
          {navItems.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => handleNavChange(item.id)}
                style={styles.bottomTab}
              >
                <Feather
                  name={item.icon}
                  size={19}
                  color={isActive ? colors.primary : '#9CA3AF'}
                />
                <Text style={[styles.bottomTabLabel, isActive && styles.bottomTabLabelActive]}>
                  {item.shortLabel}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Breathing Modal */}
      <BreathingModal visible={showBreathing} onClose={() => setShowBreathing(false)} />

      {/* Progress Insights Modal */}
      <Modal
        visible={showProgressModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowProgressModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.notifHeader}>
              <Text style={styles.modalTitle}>Your Wellness Progress</Text>
              <TouchableOpacity onPress={() => setShowProgressModal(false)}>
                <Feather name="x" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.progressStatsRow}>
              <View style={styles.progressStatBox}>
                <Text style={styles.progressStatVal}>{moods.length}</Text>
                <Text style={styles.progressStatLbl}>Mood Check-ins</Text>
              </View>
              <View style={styles.progressStatBox}>
                <Text style={styles.progressStatVal}>{appointments.filter((a) => a.status !== 'cancelled').length}</Text>
                <Text style={styles.progressStatLbl}>Active Sessions</Text>
              </View>
              <View style={styles.progressStatBox}>
                <Text style={styles.progressStatVal}>{selectedTopicIds.length}</Text>
                <Text style={styles.progressStatLbl}>Focus Areas</Text>
              </View>
            </View>

            <Text style={styles.prefSubLabel}>Recent Mood Entries</Text>
            <View style={{ gap: 8, marginBottom: 18 }}>
              {moods.slice(0, 4).map((m, i) => (
                <View key={m.id || i} style={styles.progressMoodRow}>
                  <Text style={{ fontSize: 18 }}>{m.emoji}</Text>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary, flex: 1 }}>
                    {m.label}
                  </Text>
                  <Text style={{ fontSize: 11, color: colors.textMuted }}>{m.date}</Text>
                </View>
              ))}
              {moods.length === 0 && (
                <Text style={{ fontSize: 13, color: colors.textSecondary }}>
                  Log your first mood check-in on the dashboard to see trends here.
                </Text>
              )}
            </View>

            <Button
              title="Close"
              variant="primary"
              fullWidth
              onPress={() => setShowProgressModal(false)}
            />
          </View>
        </View>
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        visible={rescheduleTarget !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setRescheduleTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.notifHeader}>
              <Text style={styles.modalTitle}>Reschedule Session</Text>
              <TouchableOpacity onPress={() => setRescheduleTarget(null)}>
                <Feather name="x" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 14 }}>
              Choose a new date & time with {rescheduleTarget?.counselorName}
            </Text>

            <Text style={styles.fieldLabel}>Date</Text>
            <View style={styles.chipsWrap}>
              {['Today', 'Tomorrow', 'Fri, Aug 26', 'Sat, Aug 27'].map((d) => (
                <TouchableOpacity
                  key={d}
                  onPress={() => setRescheduleDate(d)}
                  style={[styles.filterTab, rescheduleDate === d && styles.filterTabActive]}
                >
                  <Text style={[styles.filterTabText, rescheduleDate === d && styles.filterTabTextActive]}>
                    {d}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Time</Text>
            <View style={[styles.chipsWrap, { marginBottom: 18 }]}>
              {['9:00 AM', '10:00 AM', '2:00 PM', '4:00 PM'].map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setRescheduleTime(t)}
                  style={[styles.filterTab, rescheduleTime === t && styles.filterTabActive]}
                >
                  <Text style={[styles.filterTabText, rescheduleTime === t && styles.filterTabTextActive]}>
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Button
              title="Save New Time"
              fullWidth
              onPress={async () => {
                if (rescheduleTarget) {
                  await rescheduleAppointment(rescheduleTarget.id, rescheduleDate, rescheduleTime);
                }
                setRescheduleTarget(null);
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'transparent',
  },
  containerCompact: {
    flexDirection: 'column',
  },
  sidebar: {
    width: 245,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRightWidth: 1,
    borderRightColor: 'rgba(15, 76, 58, 0.08)',
    paddingVertical: 24,
    paddingHorizontal: 18,
    justifyContent: 'space-between',
  },
  sidebarLogo: {
    paddingHorizontal: 6,
    marginBottom: 28,
  },
  navGroup: {
    gap: 8,
    flex: 1,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  navItemActive: {
    backgroundColor: colors.primary,
    ...shadows.sm,
  },
  navText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  navTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  sidebarFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#EEF2EE',
  },
  userThumb: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: colors.mintLight,
  },
  userName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  userPlan: {
    fontSize: 11,
    color: colors.textEmerald,
    fontWeight: '600',
  },
  signOutIcon: {
    padding: 6,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
  },
  mobileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(15, 76, 58, 0.08)',
  },
  mobileUserPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primaryGhost,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 18,
  },
  mobileAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  mobileUserName: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  workspace: {
    flex: 1,
  },
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: '#E5ECE7',
  },
  bottomTab: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  bottomTabLabel: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 3,
    fontWeight: '600',
  },
  bottomTabLabelActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  mainArea: {
    flex: 1,
  },
  mainContent: {
    padding: 30,
    gap: 22,
  },
  mainContentCompact: {
    padding: 16,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  greetingTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.5,
  },
  greetingSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.1)',
    position: 'relative',
    ...shadows.sm,
  },
  notifDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.mint,
  },
  avatarImg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.mint,
  },
  notifDrawer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    ...shadows.sm,
  },
  notifHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primary,
  },
  notifItem: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  topCardsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
  },
  nextSessionCard: {
    flex: 1,
    minWidth: 280,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.08)',
    justifyContent: 'space-between',
    ...shadows.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardSectionLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.mintLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  greenPulse: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.mint,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textEmerald,
  },
  sessionCounselorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 18,
  },
  counselorThumb: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: colors.sage,
  },
  dateTimeText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  counselorNameText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  modeTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textEmerald,
    marginTop: 3,
  },
  viewDetailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.primaryGhost,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 18,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.12)',
  },
  viewDetailsText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  moodTrackerWrap: {
    flex: 1.25,
    minWidth: 290,
  },
  bottomGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
  },
  quickActionsCard: {
    flex: 1,
    minWidth: 280,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.08)',
    ...shadows.md,
  },
  blockTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 14,
  },
  actionsList: {
    gap: 10,
  },
  actionListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#F7FAF8',
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.05)',
  },
  actionIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.mintLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  actionItemText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  resourceCard: {
    flex: 1.2,
    minWidth: 290,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.08)',
    justifyContent: 'space-between',
    ...shadows.md,
  },
  resourceTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  leafIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.mintLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resourceInnerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF6F1',
    padding: 18,
    borderRadius: 20,
    gap: 14,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  resourceContent: {
    flex: 1,
  },
  resourceTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primary,
    marginBottom: 4,
  },
  resourceDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: 10,
  },
  resourceMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resourceMetaText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textEmerald,
  },
  startExerciseBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.glow,
  },
  quoteCard: {
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#FEFCE8',
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  quoteText: {
    fontSize: 12,
    fontStyle: 'italic',
    color: '#92400E',
    lineHeight: 19,
    fontWeight: '500',
  },
  threadStrip: {
    maxHeight: 58,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2EE',
  },
  threadStripContent: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    alignItems: 'center',
  },
  threadPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#F4F7F5',
    borderWidth: 1,
    borderColor: '#E5ECE7',
  },
  threadPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  threadAvatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  threadName: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  threadNameActive: {
    color: '#FFFFFF',
  },
  sectionTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  filterTab: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E9E4',
  },
  filterTabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filterTabTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  tabCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.08)',
    ...shadows.sm,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  apptCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.08)',
    gap: 14,
    ...shadows.sm,
  },
  apptCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  apptTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  apptMeta: {
    fontSize: 12,
    color: colors.textEmerald,
    fontWeight: '700',
    marginTop: 2,
  },
  apptNote: {
    fontSize: 12,
    fontStyle: 'italic',
    color: colors.textSecondary,
    marginTop: 4,
  },
  apptActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F4F1',
  },
  primaryActionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  primaryActionChipText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  secondaryActionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryGhost,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  secondaryActionChipText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  dangerActionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.dangerLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  dangerActionChipText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '700',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 18,
  },
  profileAvatarLg: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 3,
    borderColor: colors.mint,
  },
  profileNameLg: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  profileEmail: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  profilePlan: {
    fontSize: 12,
    color: colors.textEmerald,
    fontWeight: '700',
    marginTop: 3,
  },
  formGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  formField: {
    flex: 1,
    minWidth: 220,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F6F9F7',
    borderWidth: 1,
    borderColor: '#DCE6DF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.textPrimary,
  },
  prefSubLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  prefMetaList: {
    marginTop: 14,
    gap: 6,
  },
  prefMetaItem: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F5F3',
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  switchSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 40, 31, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    ...shadows.lg,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.primary,
  },
  progressStatsRow: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 16,
  },
  progressStatBox: {
    flex: 1,
    backgroundColor: '#F3F8F5',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
  },
  progressStatVal: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primary,
  },
  progressStatLbl: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  progressMoodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F7FAF8',
    padding: 10,
    borderRadius: 12,
  },
});
