import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Switch,
  useWindowDimensions,
} from 'react-native';
import { colors, shadows } from '../../theme/colors';
import { NkomoLogo } from '../../components/common/NkomoLogo';
import { MetricCard } from '../../components/counselor/MetricCard';
import { AppointmentRow } from '../../components/counselor/AppointmentRow';
import { Button } from '../../components/common/Button';
import { ChatScreen } from '../mobile/ChatScreen';
import { SessionSummaryScreen } from '../mobile/SessionSummaryScreen';
import { useApp } from '../../context/AppContext';
import { ClientProfile, CounselorNavTab, SessionMode } from '../../types';
import { Feather, Ionicons } from '@expo/vector-icons';

const ALL_TIME_SLOTS = [
  '8:30 AM',
  '9:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '1:30 PM',
  '2:00 PM',
  '3:30 PM',
  '4:00 PM',
  '5:30 PM',
];

export const CounselorWebDashboard: React.FC = () => {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const {
    user,
    counselors,
    appointments,
    clients,
    updateAppointmentStatus,
    updateCounselorAvailability,
    signOut,
  } = useApp();

  const myCounselor = useMemo(
    () => counselors.find((c) => c.id === (user?.counselorId || 'ama-mensah')) || counselors[0],
    [counselors, user]
  );

  const [activeNav, setActiveNav] = useState<CounselorNavTab>('dashboard');
  const [selectedClient, setSelectedClient] = useState<ClientProfile>(clients[0]);
  const [activeSessionMode, setActiveSessionMode] = useState<SessionMode>('chat');
  const [viewingSummary, setViewingSummary] = useState(false);
  const [clientFilter, setClientFilter] = useState<'all' | 'active' | 'past'>('all');
  const [clientSearch, setClientSearch] = useState('');
  const [apptFilter, setApptFilter] = useState<'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled'>('all');
  const [autoSummarize, setAutoSummarize] = useState(true);
  const [showNotifs, setShowNotifs] = useState(false);

  const navItems: { id: CounselorNavTab; label: string; shortLabel: string; icon: any }[] = [
    { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: 'grid' },
    { id: 'clients', label: 'My Clients', shortLabel: 'Clients', icon: 'users' },
    { id: 'appointments', label: 'Appointments', shortLabel: 'Schedule', icon: 'calendar' },
    { id: 'messages', label: 'Messages', shortLabel: 'Inbox', icon: 'message-circle' },
    { id: 'availability', label: 'Availability', shortLabel: 'Hours', icon: 'clock' },
    { id: 'profile', label: 'Profile & Earnings', shortLabel: 'Profile', icon: 'user' },
  ];

  const myAppointments = useMemo(
    () =>
      appointments.filter(
        (a) => !a.counselorId || a.counselorId === myCounselor.id || a.counselorName === myCounselor.name
      ),
    [appointments, myCounselor]
  );

  const upcomingCount = myAppointments.filter(
    (a) => a.status === 'confirmed' || a.status === 'pending'
  ).length;
  const todayCount = myAppointments.filter(
    (a) => a.date === 'Today' && a.status !== 'cancelled'
  ).length;
  const pendingCount = myAppointments.filter((a) => a.status === 'pending').length;
  const completedCount = myAppointments.filter((a) => a.status === 'completed').length;
  const nextAppt = myAppointments.find((a) => a.status === 'confirmed' || a.status === 'pending');

  const filteredClients = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    return clients.filter((c) => {
      if (clientFilter !== 'all' && c.status !== clientFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.topicInterest || '').toLowerCase().includes(q)
      );
    });
  }, [clients, clientFilter, clientSearch]);

  const filteredAppointments = useMemo(() => {
    if (apptFilter === 'all') return myAppointments;
    return myAppointments.filter((a) => a.status === apptFilter);
  }, [myAppointments, apptFilter]);

  const openChatWith = (clientName: string, mode: SessionMode = 'chat') => {
    const found = clients.find((c) => c.name === clientName) || {
      id: `c-${clientName}`,
      name: clientName,
      avatarUrl: clients[0].avatarUrl,
      mode,
      status: 'active' as const,
      duration: '45 min',
    };
    setSelectedClient(found);
    setActiveSessionMode(mode);
    setViewingSummary(false);
    setActiveNav('messages');
  };

  const toggleSlot = (slot: string) => {
    const exists = myCounselor.availableTimes.includes(slot);
    const updated = exists
      ? myCounselor.availableTimes.filter((s) => s !== slot)
      : [...myCounselor.availableTimes, slot];
    updateCounselorAvailability(myCounselor.id, updated);
  };

  const handleNavChange = (tab: CounselorNavTab) => {
    setActiveNav(tab);
    setViewingSummary(false);
    setShowNotifs(false);
  };

  const renderMainBody = () => {
    if (activeNav === 'messages') {
      if (viewingSummary) {
        return <SessionSummaryScreen onClose={() => setViewingSummary(false)} />;
      }

      return (
        <View style={{ flex: 1 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.threadStrip}
            contentContainerStyle={styles.threadStripContent}
          >
            {clients.map((c) => {
              const active = selectedClient.id === c.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setSelectedClient(c)}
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
            counselor={myCounselor}
            clientName={selectedClient.name}
            clientAvatar={selectedClient.avatarUrl}
            initialMode={activeSessionMode}
            viewerRole="counselor"
            onOpenSummary={() => setViewingSummary(true)}
          />
        </View>
      );
    }

    if (activeNav === 'clients') {
      return (
        <ScrollView
          style={styles.mainArea}
          contentContainerStyle={[styles.mainContent, !isWide && styles.mainContentCompact]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.welcomeTitle}>My Client Roster</Text>
          <Text style={styles.welcomeSub}>
            Search active and past clients, review notes, or open a live session.
          </Text>

          <View style={styles.searchBox}>
            <Feather name="search" size={16} color={colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              value={clientSearch}
              onChangeText={setClientSearch}
              placeholder="Search clients by name or focus area..."
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.filterRow}>
            {(['all', 'active', 'past'] as const).map((tab) => {
              const active = clientFilter === tab;
              return (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setClientFilter(tab)}
                  style={[styles.filterTab, active && styles.filterTabActive]}
                >
                  <Text style={[styles.filterTabText, active && styles.filterTabTextActive]}>
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.appointmentsBlock}>
            {filteredClients.map((client) => (
              <View key={client.id} style={styles.clientRowCard}>
                <Image source={{ uri: client.avatarUrl }} style={styles.clientAvatarLg} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: colors.textPrimary }}>
                    {client.name}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>
                    Focus: {client.topicInterest || 'General Counseling'}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.textEmerald, fontWeight: '600', marginTop: 3 }}>
                    {client.nextSession
                      ? `Next: ${client.nextSession}`
                      : `Last: ${client.lastSession}`} • {client.mode.toUpperCase()}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedClient(client);
                      setActiveNav('messages');
                      setViewingSummary(true);
                    }}
                    style={styles.aiNotesBtn}
                  >
                    <Text style={styles.aiNotesText}>Notes</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => openChatWith(client.name, client.mode)}
                    style={styles.joinBtn}
                  >
                    <Text style={styles.joinBtnText}>Open Chat</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      );
    }

    if (activeNav === 'appointments') {
      return (
        <ScrollView
          style={styles.mainArea}
          contentContainerStyle={[styles.mainContent, !isWide && styles.mainContentCompact]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.welcomeTitle}>Appointments & Schedule</Text>
          <Text style={styles.welcomeSub}>
            Confirm pending requests, join active sessions, or mark sessions completed.
          </Text>

          <View style={styles.filterRow}>
            {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map((tab) => {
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

          <View style={styles.appointmentsBlock}>
            {filteredAppointments.length === 0 ? (
              <Text style={{ fontSize: 13, color: colors.textSecondary }}>
                No {apptFilter} appointments found.
              </Text>
            ) : (
              filteredAppointments.map((app) => (
                <AppointmentRow
                  key={app.id}
                  appointment={app}
                  onPressAction={() => openChatWith(app.clientName, app.mode)}
                  onConfirm={() => updateAppointmentStatus(app.id, 'confirmed')}
                  onComplete={() => updateAppointmentStatus(app.id, 'completed')}
                  onCancel={() => updateAppointmentStatus(app.id, 'cancelled')}
                />
              ))
            )}
          </View>
        </ScrollView>
      );
    }

    if (activeNav === 'availability') {
      return (
        <ScrollView
          style={styles.mainArea}
          contentContainerStyle={[styles.mainContent, !isWide && styles.mainContentCompact]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.welcomeTitle}>Schedule & Availability</Text>
          <Text style={styles.welcomeSub}>
            Toggle the time slots clients can book with you. Changes update client booking immediately.
          </Text>

          <View style={styles.appointmentsBlock}>
            <Text style={styles.sectionTitle}>Active Booking Slots</Text>
            <View style={styles.slotsGrid}>
              {ALL_TIME_SLOTS.map((slot) => {
                const active = myCounselor.availableTimes.includes(slot);
                return (
                  <TouchableOpacity
                    key={slot}
                    onPress={() => toggleSlot(slot)}
                    style={[styles.slotPill, active && styles.slotPillActive]}
                  >
                    <Feather
                      name={active ? 'check-circle' : 'circle'}
                      size={14}
                      color={active ? '#FFFFFF' : colors.textMuted}
                    />
                    <Text style={[styles.slotPillText, active && styles.slotPillTextActive]}>
                      {slot}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <Text style={{ fontSize: 12, color: colors.textSecondary, marginTop: 14 }}>
              {myCounselor.availableTimes.length} daily slots currently open for client bookings.
            </Text>
          </View>
        </ScrollView>
      );
    }

    if (activeNav === 'profile') {
      const revenue = 2450 + completedCount * myCounselor.hourlyPrice;
      return (
        <ScrollView
          style={styles.mainArea}
          contentContainerStyle={[styles.mainContent, !isWide && styles.mainContentCompact]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.welcomeTitle}>Practitioner Profile & Earnings</Text>
          <Text style={styles.welcomeSub}>
            Your credentials, practice revenue, and clinical settings.
          </Text>

          <View style={styles.appointmentsBlock}>
            <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center', marginBottom: 16 }}>
              <Image
                source={{ uri: myCounselor.avatarUrl }}
                style={{ width: 74, height: 74, borderRadius: 37, borderWidth: 3, borderColor: colors.mint }}
              />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 20, fontWeight: '800', color: colors.textPrimary }}>
                  {myCounselor.name}
                </Text>
                <Text style={{ fontSize: 13, color: colors.textSecondary }}>{myCounselor.role}</Text>
                <Text style={{ fontSize: 13, color: colors.textEmerald, fontWeight: '700', marginTop: 4 }}>
                  ★ {myCounselor.rating} ({myCounselor.reviewsCount} Reviews)
                </Text>
              </View>
            </View>
            <Text style={{ fontSize: 13, color: colors.textSecondary, lineHeight: 20 }}>
              {myCounselor.bio}
            </Text>
          </View>

          <View style={styles.appointmentsBlock}>
            <Text style={{ fontSize: 14, fontWeight: '700', color: colors.textSecondary, marginBottom: 4 }}>
              This Month's Revenue
            </Text>
            <Text style={{ fontSize: 32, fontWeight: '800', color: colors.primary, marginBottom: 8 }}>
              ${revenue.toLocaleString()}.00
            </Text>
            <Text style={{ fontSize: 13, color: colors.textSecondary }}>
              {32 + completedCount} Completed Sessions • Next payout: Aug 31
            </Text>
          </View>

          <View style={styles.appointmentsBlock}>
            <Text style={styles.sectionTitle}>Clinical AI & Security</Text>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: colors.textPrimary }}>
                  Auto-draft AI Session Summaries
                </Text>
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                  Generate editable structured clinical notes after sessions
                </Text>
              </View>
              <Switch
                value={autoSummarize}
                onValueChange={setAutoSummarize}
                trackColor={{ false: '#D1D5DB', true: colors.mint }}
              />
            </View>
            <Text style={{ fontSize: 12, color: colors.textEmerald, fontWeight: '600', marginVertical: 12 }}>
              ✓ End-to-End Encrypted Portal Active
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
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <View style={styles.counselorBadge}>
              <Text style={styles.counselorBadgeText}>Counselor Portal</Text>
            </View>
            <Text style={[styles.welcomeTitle, !isWide && { fontSize: 22 }]}>
              Welcome back, {myCounselor.name} 👋
            </Text>
            <Text style={styles.welcomeSub}>
              You have {todayCount} active sessions scheduled for today
              {pendingCount > 0 ? ` (${pendingCount} pending confirmation)` : ''}.
            </Text>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity
              onPress={() => {
                setActiveNav('messages');
                setViewingSummary(true);
              }}
              style={styles.aiNotesBtn}
            >
              <Feather name="file-text" size={15} color={colors.primary} />
              <Text style={styles.aiNotesText}>Session summaries</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowNotifs(!showNotifs)}
              style={styles.bellBtn}
            >
              <Feather name="bell" size={18} color={colors.textSecondary} />
              {pendingCount > 0 && <View style={styles.unreadDot} />}
            </TouchableOpacity>
          </View>
        </View>

        {showNotifs && (
          <View style={styles.notifDrawer}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: colors.primary, marginBottom: 4 }}>
              Practice Alerts
            </Text>
            <Text style={{ fontSize: 12, color: colors.textSecondary }}>
              {pendingCount > 0
                ? `You have ${pendingCount} pending appointment request(s) awaiting confirmation.`
                : 'All scheduled appointments are confirmed.'}
            </Text>
          </View>
        )}

        {/* Live Metrics */}
        <View style={styles.metricsRow}>
          <MetricCard
            label="Upcoming Sessions"
            value={upcomingCount}
            subtext={`${pendingCount} pending confirmation`}
            icon={<Feather name="calendar" size={16} color={colors.primary} />}
          />
          <MetricCard
            label="Today's Sessions"
            value={todayCount}
            subtext={nextAppt ? `Next at ${nextAppt.time}` : 'Schedule clear'}
            icon={<Feather name="clock" size={16} color={colors.primary} />}
          />
          <MetricCard
            label="Active Clients"
            value={clients.filter((c) => c.status === 'active').length}
            subtext={`${clients.length} total on roster`}
            icon={<Feather name="users" size={16} color={colors.primary} />}
          />
          <MetricCard
            label="Rating"
            value={myCounselor.rating}
            subtext={`From ${myCounselor.reviewsCount} reviews`}
            icon={<Ionicons name="star" size={16} color="#F59E0B" />}
          />
        </View>

        {/* Schedule & Messages */}
        <View style={styles.scheduleMessagesRow}>
          <View style={styles.appointmentsBlock}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
              <TouchableOpacity onPress={() => handleNavChange('appointments')}>
                <Text style={styles.seeAllText}>Manage all</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.appointmentsList}>
              {myAppointments.slice(0, 4).map((app) => (
                <AppointmentRow
                  key={app.id}
                  appointment={app}
                  onPressAction={() => openChatWith(app.clientName, app.mode)}
                  onConfirm={() => updateAppointmentStatus(app.id, 'confirmed')}
                  onComplete={() => updateAppointmentStatus(app.id, 'completed')}
                />
              ))}
            </View>

            {nextAppt && (
              <View style={styles.sessionCallout}>
                <View style={styles.calloutLeft}>
                  <View style={styles.pulseDot} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.calloutTitle}>Next: {nextAppt.clientName}</Text>
                    <Text style={styles.calloutSub}>
                      {nextAppt.mode.toUpperCase()} • {nextAppt.date} at {nextAppt.time}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={() => openChatWith(nextAppt.clientName, nextAppt.mode)}
                  style={styles.joinBtn}
                >
                  <Text style={styles.joinBtnText}>Join session</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.messagesBlock}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Client Messages</Text>
              <TouchableOpacity onPress={() => handleNavChange('messages')}>
                <Text style={styles.seeAllText}>Open inbox</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.messagesFeed}>
              {clients.slice(0, 3).map((client) => (
                <TouchableOpacity
                  key={client.id}
                  onPress={() => openChatWith(client.name, client.mode)}
                  style={styles.messageCard}
                >
                  <Image source={{ uri: client.avatarUrl }} style={styles.clientThumb} />
                  <View style={styles.clientMeta}>
                    <View style={styles.clientNameRow}>
                      <Text style={styles.clientRowName}>{client.name}</Text>
                      <Text style={styles.messageTime}>{client.mode.toUpperCase()}</Text>
                    </View>
                    <Text numberOfLines={1} style={styles.messageSnippet}>
                      {client.topicInterest || 'Click to open live encrypted session'}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    );
  };

  return (
    <View style={[styles.container, !isWide && styles.containerCompact]}>
      {isWide ? (
        <View style={styles.sidebar}>
          <View style={styles.sidebarLogo}>
            <NkomoLogo size="md" variant="dark" />
          </View>

          <View style={styles.navGroup}>
            {navItems.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => handleNavChange(item.id)}
                  style={[styles.navItem, isActive && styles.navItemActive]}
                >
                  <Feather
                    name={item.icon}
                    size={16}
                    color={isActive ? '#FFFFFF' : colors.textSecondary}
                  />
                  <Text style={[styles.navText, isActive && styles.navTextActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.counselorFooter}>
            <Image source={{ uri: myCounselor.avatarUrl }} style={styles.counselorAvatar} />
            <View style={{ flex: 1 }}>
              <Text numberOfLines={1} style={styles.counselorName}>{myCounselor.name}</Text>
              <Text style={styles.counselorRole}>Licensed Counselor</Text>
            </View>
            <TouchableOpacity onPress={signOut} style={styles.signOutIcon}>
              <Feather name="log-out" size={15} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.mobileHeader}>
          <NkomoLogo size="sm" variant="dark" />
          <TouchableOpacity onPress={() => handleNavChange('profile')} style={styles.mobileUserPill}>
            <Image source={{ uri: myCounselor.avatarUrl }} style={styles.mobileAvatar} />
            <Text style={styles.mobileUserName}>Dr. Mensah</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.workspace}>{renderMainBody()}</View>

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
                  size={18}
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
  counselorFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#EEF2EE',
  },
  counselorAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: colors.mint,
  },
  counselorName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  counselorRole: {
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
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: 12,
  },
  counselorBadge: {
    backgroundColor: colors.mintLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  counselorBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textEmerald,
  },
  welcomeTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.5,
  },
  welcomeSub: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  aiNotesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primaryGhost,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.12)',
  },
  aiNotesText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    ...shadows.sm,
  },
  unreadDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  notifDrawer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  scheduleMessagesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
  },
  appointmentsBlock: {
    flex: 1.4,
    minWidth: 300,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.08)',
    ...shadows.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  appointmentsList: {
    marginBottom: 14,
  },
  sessionCallout: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    backgroundColor: '#EDF6F1',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  calloutLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  pulseDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.mint,
  },
  calloutTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.primary,
  },
  calloutSub: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  joinBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 16,
    ...shadows.sm,
  },
  joinBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  messagesBlock: {
    flex: 1,
    minWidth: 280,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.08)',
    ...shadows.md,
  },
  messagesFeed: {
    gap: 10,
  },
  messageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#F7FAF8',
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.05)',
  },
  clientThumb: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  clientMeta: {
    flex: 1,
  },
  clientNameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  clientRowName: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  messageTime: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textEmerald,
  },
  messageSnippet: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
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
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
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
  clientRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#F7FAF8',
    borderWidth: 1,
    borderColor: '#E7EFE9',
    marginBottom: 10,
  },
  clientAvatarLg: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  slotPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: '#F4F7F5',
    borderWidth: 1,
    borderColor: '#E0E8E2',
  },
  slotPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  slotPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  slotPillTextActive: {
    color: '#FFFFFF',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F2',
  },
});
