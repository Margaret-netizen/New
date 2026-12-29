import React, { useState, useEffect } from 'react';
import {
  View,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import { Text } from '../common/AppText';
import { colors, shadows } from '../../theme/colors';
import { Feather } from '@expo/vector-icons';

interface BreathingModalProps {
  visible: boolean;
  onClose: () => void;
}

export const BreathingModal: React.FC<BreathingModalProps> = ({ visible, onClose }) => {
  const [phase, setPhase] = useState<'Inhale' | 'Hold (In)' | 'Exhale' | 'Hold (Out)'>('Inhale');
  const [timer, setTimer] = useState(4);
  const [circleAnim] = useState(new Animated.Value(1));
  const [opacityAnim] = useState(new Animated.Value(0.7));

  useEffect(() => {
    if (!visible) return;

    let currentPhase: 'Inhale' | 'Hold (In)' | 'Exhale' | 'Hold (Out)' = 'Inhale';
    let count = 4;

    const useNative = Platform.OS !== 'web';
    const triggerPhaseAnimation = (nextPhase: typeof currentPhase) => {
      if (nextPhase === 'Inhale') {
        Animated.parallel([
          Animated.timing(circleAnim, {
            toValue: 1.4,
            duration: 4000,
            useNativeDriver: useNative,
          }),
          Animated.timing(opacityAnim, {
            toValue: 1,
            duration: 4000,
            useNativeDriver: useNative,
          }),
        ]).start();
      } else if (nextPhase === 'Exhale') {
        Animated.parallel([
          Animated.timing(circleAnim, {
            toValue: 1.0,
            duration: 4000,
            useNativeDriver: useNative,
          }),
          Animated.timing(opacityAnim, {
            toValue: 0.65,
            duration: 4000,
            useNativeDriver: useNative,
          }),
        ]).start();
      }
    };

    triggerPhaseAnimation('Inhale');

    const interval = setInterval(() => {
      count -= 1;
      if (count <= 0) {
        count = 4;
        if (currentPhase === 'Inhale') currentPhase = 'Hold (In)';
        else if (currentPhase === 'Hold (In)') currentPhase = 'Exhale';
        else if (currentPhase === 'Exhale') currentPhase = 'Hold (Out)';
        else currentPhase = 'Inhale';

        setPhase(currentPhase);
        triggerPhaseAnimation(currentPhase);
      }
      setTimer(count);
    }, 1000);

    return () => clearInterval(interval);
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Feather name="x" size={18} color={colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.headerBadge}>
            <Feather name="wind" size={14} color={colors.mint} />
            <Text style={styles.headerBadgeText}>3-Min Reset</Text>
          </View>

          <Text style={styles.title}>Box Breathing Exercise</Text>
          <Text style={styles.subtitle}>
            Inhale calm, release tension. Follow the circle rhythm to balance your mind.
          </Text>

          <View style={styles.animationArea}>
            {/* Ambient Background Aura Ring */}
            <Animated.View
              style={[
                styles.auraRing,
                {
                  transform: [{ scale: circleAnim }],
                  opacity: opacityAnim,
                },
              ]}
            />

            <Animated.View
              style={[
                styles.outerPulse,
                {
                  transform: [{ scale: circleAnim }],
                },
              ]}
            >
              <View style={styles.innerPulse}>
                <Text style={styles.phaseText}>{phase}</Text>
                <Text style={styles.timerText}>{timer}s</Text>
              </View>
            </Animated.View>
          </View>

          <TouchableOpacity onPress={onClose} style={styles.doneBtn}>
            <Text style={styles.doneBtnText}>I feel calmer</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 40, 31, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    width: '100%',
    maxWidth: 400,
    padding: 28,
    alignItems: 'center',
    position: 'relative',
    ...shadows.lg,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.1)',
  },
  closeBtn: {
    position: 'absolute',
    top: 20,
    right: 20,
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#F0F4F1',
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.mintLight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    marginBottom: 12,
  },
  headerBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textEmerald,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: 10,
    marginBottom: 28,
  },
  animationArea: {
    width: 220,
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28,
    position: 'relative',
  },
  auraRing: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  outerPulse: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: colors.sageLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.mint,
    ...shadows.md,
  },
  innerPulse: {
    width: 114,
    height: 114,
    borderRadius: 57,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  phaseText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
    marginBottom: 2,
    textAlign: 'center',
  },
  timerText: {
    color: '#6EE7B7',
    fontSize: 14,
    fontWeight: '600',
  },
  doneBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    ...shadows.md,
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '500',
  },
});
