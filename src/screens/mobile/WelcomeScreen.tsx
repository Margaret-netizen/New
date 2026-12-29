import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Image,
  ScrollView,
  Modal,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { colors, shadows } from '../../theme/colors';
import { NkomoLogo } from '../../components/common/NkomoLogo';
import { Button } from '../../components/common/Button';
import { Feather } from '@expo/vector-icons';

interface WelcomeScreenProps {
  onStartOnboarding: () => void;
  onSignInClient: (name?: string, email?: string) => void;
  onSignInCounselor: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onStartOnboarding,
  onSignInClient,
  onSignInCounselor,
}) => {
  const { width } = useWindowDimensions();
  const isWide = width >= 860;
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [clientName, setClientName] = useState('Adeola Osei');
  const [clientEmail, setClientEmail] = useState('adeola.osei@example.com');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.backgroundBlob1} pointerEvents="none" />
      <View style={styles.backgroundBlob2} pointerEvents="none" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          isWide && styles.scrollContentWide,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.shell, isWide && styles.shellWide]}>
          {/* Left / Top Brand & Hero Copy */}
          <View style={[styles.leftCol, isWide && styles.leftColWide]}>
            <View style={[styles.logoHalo, isWide && { alignSelf: 'flex-start' }]}>
              <NkomoLogo size={isWide ? 'md' : 'lg'} variant="dark" />
            </View>

            <View style={[styles.trustBadge, isWide && { alignSelf: 'flex-start' }]}>
              <Feather name="shield" size={13} color={colors.mint} />
              <Text style={styles.trustBadgeText}>100% Confidential & Encrypted</Text>
            </View>

            <Text style={[styles.heroTitle, isWide && styles.heroTitleWide]}>
              Your safe space{'\n'}to talk & heal
            </Text>
            <Text style={[styles.heroSubtitle, isWide && styles.heroSubtitleWide]}>
              Private counseling with qualified African and diaspora mental health professionals. Real support, real people, wherever you are.
            </Text>

            <View style={[styles.featuresRow, isWide && { justifyContent: 'flex-start' }]}>
              <View style={styles.featurePill}>
                <Feather name="video" size={12} color={colors.primary} />
                <Text style={styles.featurePillText}>Video & Audio</Text>
              </View>
              <View style={styles.featurePill}>
                <Feather name="message-square" size={12} color={colors.primary} />
                <Text style={styles.featurePillText}>Private Chat</Text>
              </View>
              <View style={styles.featurePill}>
                <Feather name="check-circle" size={12} color={colors.primary} />
                <Text style={styles.featurePillText}>Verified Counselors</Text>
              </View>
            </View>
          </View>

          {/* Right / Bottom Card with Image & Actions */}
          <View style={[styles.rightCol, isWide && styles.rightColWide]}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&auto=format&fit=crop&q=80',
              }}
              style={[styles.heroImage, isWide && styles.heroImageWide]}
            />

            <View style={styles.actionsGroup}>
              <Button
                title="Get Started Now"
                variant="primary"
                size="lg"
                fullWidth
                onPress={onStartOnboarding}
                style={styles.actionBtn}
              />

              <Button
                title="Sign In to My Account"
                variant="secondary"
                size="md"
                fullWidth
                onPress={() => setShowSignInModal(true)}
                textStyle={{ color: colors.primary, fontWeight: '700' }}
              />

              <TouchableOpacity
                onPress={onSignInCounselor}
                style={styles.counselorLinkBtn}
              >
                <Feather name="briefcase" size={14} color={colors.textSecondary} />
                <Text style={styles.counselorLinkText}>
                  Are you a practitioner? Sign in as Dr. Ama Mensah
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Better mental health. A brighter you 🌱
          </Text>
        </View>
      </ScrollView>

      {/* Sign In Modal */}
      <Modal
        visible={showSignInModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSignInModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Welcome back</Text>
              <TouchableOpacity
                onPress={() => setShowSignInModal(false)}
                style={styles.modalCloseBtn}
              >
                <Feather name="x" size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Continue to your Nkomo care workspace.
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput
                style={styles.input}
                value={clientName}
                onChangeText={setClientName}
                placeholder="Your name"
                placeholderTextColor={colors.textMuted}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.input}
                value={clientEmail}
                onChangeText={setClientEmail}
                placeholder="you@example.com"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <Button
              title="Continue as Client"
              variant="primary"
              size="lg"
              fullWidth
              onPress={() => {
                setShowSignInModal(false);
                onSignInClient(clientName, clientEmail);
              }}
              style={{ marginTop: 8 }}
            />

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <Button
              title="Sign in as Counselor (Dr. Ama Mensah)"
              variant="outline"
              size="md"
              fullWidth
              onPress={() => {
                setShowSignInModal(false);
                onSignInCounselor();
              }}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F8F6',
    position: 'relative',
    overflow: 'hidden',
  },
  backgroundBlob1: {
    position: 'absolute',
    top: -120,
    right: -120,
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
  },
  backgroundBlob2: {
    position: 'absolute',
    bottom: -80,
    left: -120,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(15, 76, 58, 0.08)',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 28,
  },
  scrollContentWide: {
    paddingHorizontal: 48,
    paddingVertical: 40,
  },
  shell: {
    width: '100%',
    maxWidth: 1040,
    alignSelf: 'center',
    gap: 24,
  },
  shellWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderRadius: 32,
    padding: 44,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.08)',
    ...shadows.lg,
  },
  leftCol: {
    alignItems: 'center',
  },
  leftColWide: {
    flex: 1.15,
    alignItems: 'flex-start',
  },
  rightCol: {
    alignItems: 'center',
    width: '100%',
  },
  rightColWide: {
    flex: 0.9,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.08)',
    ...shadows.md,
  },
  logoHalo: {
    padding: 14,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    ...shadows.sm,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.06)',
    marginBottom: 18,
  },
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.mintLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  trustBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textEmerald,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.primary,
    textAlign: 'center',
    lineHeight: 40,
    marginBottom: 14,
    letterSpacing: -0.5,
  },
  heroTitleWide: {
    fontSize: 42,
    lineHeight: 50,
    textAlign: 'left',
  },
  heroSubtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 23,
    marginBottom: 22,
    maxWidth: 460,
  },
  heroSubtitleWide: {
    textAlign: 'left',
    fontSize: 16,
    lineHeight: 25,
  },
  featuresRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.1)',
    ...shadows.sm,
  },
  featurePillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  heroImage: {
    width: '100%',
    maxWidth: 320,
    height: 180,
    borderRadius: 22,
    marginBottom: 22,
    ...shadows.md,
  },
  heroImageWide: {
    maxWidth: '100%',
    height: 220,
  },
  actionsGroup: {
    width: '100%',
    maxWidth: 400,
    gap: 10,
  },
  actionBtn: {
    ...shadows.md,
  },
  counselorLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    marginTop: 4,
  },
  counselorLinkText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  footer: {
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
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
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 26,
    ...shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primary,
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
  },
  modalSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 18,
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F6F9F7',
    borderWidth: 1,
    borderColor: '#DCE6DF',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.textPrimary,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5ECE7',
  },
  dividerText: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '600',
  },
});
