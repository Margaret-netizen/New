import React, { useState, useRef, useEffect, type ElementRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Text } from '../../components/common/AppText';
import { colors, shadows } from '../../theme/colors';
import { ChatMessage, Counselor, SessionMode } from '../../types';
import { INITIAL_CHAT_MESSAGES } from '../../data/mockData';
import { api } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { Feather } from '@expo/vector-icons';

interface ChatScreenProps {
  counselor: Counselor;
  clientName?: string;
  clientAvatar?: string;
  initialMode?: SessionMode;
  viewerRole?: 'client' | 'counselor';
  onBack?: () => void;
  onOpenSummary: () => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  counselor,
  clientName = 'Adeola Osei',
  clientAvatar = 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&auto=format&fit=crop&q=80',
  initialMode = 'chat',
  viewerRole = 'client',
  onBack,
  onOpenSummary,
}) => {
  const { width } = useWindowDimensions();
  const isWide = width >= 860;
  const { moods } = useApp();

  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionMode, setSessionMode] = useState<SessionMode>(initialMode);
  const [callActive, setCallActive] = useState(initialMode !== 'chat');
  const [isMuted, setIsMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(initialMode === 'video');
  const [callSeconds, setCallSeconds] = useState(0);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const scrollViewRef = useRef<ElementRef<typeof ScrollView>>(null);

  useEffect(() => {
    setSessionMode(initialMode);
    setCallActive(initialMode !== 'chat');
    setCameraOn(initialMode === 'video');
  }, [initialMode]);

  useEffect(() => {
    let isMounted = true;
    api.getChatMessages().then((data) => {
      if (isMounted && data && data.length > 0) {
        setMessages(data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!callActive) {
      setCallSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setCallSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [callActive]);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages, isTyping]);

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const secs = (totalSeconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const peerName = viewerRole === 'client' ? counselor.name : clientName;
  const peerAvatar = viewerRole === 'client' ? counselor.avatarUrl : clientAvatar;
  const myName = viewerRole === 'client' ? clientName : counselor.name;

  const sendMessageText = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    setInputText('');
    setShowAttachMenu(false);

    const optimisticMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: viewerRole,
      senderName: myName,
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, optimisticMsg]);
    if (viewerRole === 'client') {
      setIsTyping(true);
    }

    try {
      await api.sendChatMessage(trimmed, viewerRole, myName, counselor.name);
      if (viewerRole === 'client') {
        setTimeout(async () => {
          const updated = await api.getChatMessages();
          setMessages(updated);
          setIsTyping(false);
        }, 1350);
      }
    } catch {
      setIsTyping(false);
    }
  };

  const handleShareMoodCheckIn = () => {
    const latest = moods[0];
    if (latest) {
      sendMessageText(
        `[Mood Check-in] Today I'm feeling ${latest.emoji} ${latest.label}${latest.note ? ` — "${latest.note}"` : ''}.`
      );
    } else {
      sendMessageText(`[Mood Check-in] Checking in for our session today.`);
    }
  };

  const handleResetChat = async () => {
    const reset = await api.resetChat();
    setMessages(reset);
  };

  return (
    <View style={styles.container}>
      {/* Chat Top Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {onBack && (
            <TouchableOpacity onPress={onBack} style={styles.backBtn}>
              <Feather name="chevron-left" size={22} color={colors.primary} />
            </TouchableOpacity>
          )}
          <Image source={{ uri: peerAvatar }} style={styles.avatar} />
          <View>
            <Text style={styles.headerName}>{peerName}</Text>
            <View style={styles.onlineBadge}>
              <View style={styles.onlineDot} />
              <Text style={styles.onlineText}>
                {viewerRole === 'client' ? 'Licensed Counselor • Encrypted' : 'Client Session • Encrypted'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={() => {
              setSessionMode('audio');
              setCallActive(true);
              setCameraOn(false);
            }}
            style={[styles.modeIconBtn, callActive && !cameraOn && styles.modeIconBtnActive]}
          >
            <Feather name="phone" size={15} color={callActive && !cameraOn ? '#FFFFFF' : colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setSessionMode('video');
              setCallActive(true);
              setCameraOn(true);
            }}
            style={[styles.modeIconBtn, callActive && cameraOn && styles.modeIconBtnActive]}
          >
            <Feather name="video" size={15} color={callActive && cameraOn ? '#FFFFFF' : colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity onPress={onOpenSummary} style={styles.summaryBtn}>
            <Feather name="file-text" size={14} color={colors.primary} />
            <Text style={styles.summaryBtnText}>{isWide ? 'AI Summary' : 'Summary'}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleResetChat} style={styles.resetIconBtn} accessibilityLabel="Reset chat">
            <Feather name="rotate-ccw" size={14} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Active Audio / Video Session Banner */}
      {callActive && (
        <View style={styles.callBanner}>
          <View style={styles.callInfo}>
            <Image source={{ uri: peerAvatar }} style={styles.callAvatar} />
            <View>
              <Text style={styles.callTitle}>
                {sessionMode === 'video' ? 'Encrypted Video Session' : 'Encrypted Audio Call'} • {formatTimer(callSeconds)}
              </Text>
              <Text style={styles.callSub}>
                Connected with {peerName} {cameraOn ? '• Camera On' : '• Voice Only'}
              </Text>
            </View>
          </View>

          <View style={styles.callControls}>
            <TouchableOpacity
              onPress={() => setIsMuted(!isMuted)}
              style={[styles.callCtrlBtn, isMuted && styles.callCtrlBtnMuted]}
            >
              <Feather name={isMuted ? 'mic-off' : 'mic'} size={15} color="#FFFFFF" />
            </TouchableOpacity>
            {sessionMode === 'video' && (
              <TouchableOpacity
                onPress={() => setCameraOn(!cameraOn)}
                style={[styles.callCtrlBtn, !cameraOn && styles.callCtrlBtnMuted]}
              >
                <Feather name={cameraOn ? 'video' : 'video-off'} size={15} color="#FFFFFF" />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              onPress={() => {
                setCallActive(false);
                setSessionMode('chat');
              }}
              style={styles.endCallBtn}
            >
              <Feather name="phone-off" size={15} color="#FFFFFF" />
              <Text style={styles.endCallText}>End</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={[styles.messagesContent, isWide && styles.messagesContentWide]}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((msg) => {
            if (msg.sender === 'system') {
              return (
                <View key={msg.id} style={styles.systemNote}>
                  <Feather name="shield" size={13} color={colors.primary} style={{ marginRight: 6 }} />
                  <Text style={styles.systemText}>{msg.text}</Text>
                </View>
              );
            }

            const isOwnMessage = msg.sender === viewerRole;

            return (
              <View
                key={msg.id}
                style={[
                  styles.messageRow,
                  isOwnMessage ? styles.ownRow : styles.peerRow,
                ]}
              >
                {!isOwnMessage && (
                  <Image source={{ uri: peerAvatar }} style={styles.bubbleAvatar} />
                )}

                <View
                  style={[
                    styles.bubble,
                    isOwnMessage ? styles.ownBubble : styles.peerBubble,
                  ]}
                >
                  <Text
                    style={[
                      styles.bubbleText,
                      isOwnMessage ? styles.ownText : styles.peerText,
                    ]}
                  >
                    {msg.text}
                  </Text>
                  <Text
                    style={[
                      styles.timeText,
                      isOwnMessage ? styles.ownTime : styles.peerTime,
                    ]}
                  >
                    {msg.timestamp}
                  </Text>
                </View>
              </View>
            );
          })}

          {isTyping && (
            <View style={[styles.messageRow, styles.peerRow]}>
              <Image source={{ uri: counselor.avatarUrl }} style={styles.bubbleAvatar} />
              <View style={[styles.bubble, styles.peerBubble, styles.typingBubble]}>
                <Text style={styles.typingText}>{counselor.name} is typing...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Quick Prompts / Attachment Tray */}
        {showAttachMenu && (
          <View style={styles.attachTray}>
            <TouchableOpacity onPress={handleShareMoodCheckIn} style={styles.trayChip}>
              <Feather name="smile" size={14} color={colors.primary} />
              <Text style={styles.trayChipText}>Share Latest Mood Check-in</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                sendMessageText("I just completed a 3-minute breathing reset and want to talk through what came up.")
              }
              style={styles.trayChip}
            >
              <Feather name="wind" size={14} color={colors.primary} />
              <Text style={styles.trayChipText}>Share Breathing Reflection</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Input Bar */}
        <View style={styles.inputBar}>
          <TouchableOpacity
            onPress={() => setShowAttachMenu(!showAttachMenu)}
            style={styles.attachBtn}
          >
            <Feather name="plus-circle" size={22} color={showAttachMenu ? colors.primary : '#9CA3AF'} />
          </TouchableOpacity>

          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder={`Message ${peerName}...`}
            placeholderTextColor="#9CA3AF"
            multiline
            onKeyPress={(e: any) => {
              if (Platform.OS === 'web' && e.nativeEvent.key === 'Enter' && !e.nativeEvent.shiftKey) {
                e.preventDefault?.();
                sendMessageText(inputText);
              }
            }}
          />

          <TouchableOpacity
            onPress={() => sendMessageText(inputText)}
            disabled={!inputText.trim()}
            style={[
              styles.sendBtn,
              !inputText.trim() && styles.sendBtnDisabled,
            ]}
          >
            <Feather
              name="arrow-up"
              size={18}
              color={inputText.trim() ? '#FFFFFF' : '#9CA3AF'}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2EE',
    flexWrap: 'wrap',
    gap: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    padding: 4,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  headerName: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  onlineText: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modeIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primaryGhost,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modeIconBtnActive: {
    backgroundColor: colors.primary,
  },
  summaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: colors.sageLight,
  },
  summaryBtnText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.primary,
  },
  resetIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  callBanner: {
    backgroundColor: colors.primaryDark,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  callInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  callAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: colors.mint,
  },
  callTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: '#FFFFFF',
  },
  callSub: {
    fontSize: 11,
    color: '#A7F3D0',
    marginTop: 2,
  },
  callControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  callCtrlBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  callCtrlBtnMuted: {
    backgroundColor: '#F59E0B',
  },
  endCallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EF4444',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  endCallText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: 16,
    paddingVertical: 18,
    gap: 12,
  },
  messagesContentWide: {
    paddingHorizontal: 32,
  },
  systemNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF3ED',
    padding: 12,
    borderRadius: 14,
    marginVertical: 4,
    maxWidth: 680,
    alignSelf: 'center',
  },
  systemText: {
    fontSize: 12,
    color: colors.primary,
    flex: 1,
    lineHeight: 17,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  ownRow: {
    justifyContent: 'flex-end',
  },
  peerRow: {
    justifyContent: 'flex-start',
  },
  bubbleAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginBottom: 4,
  },
  bubble: {
    maxWidth: '76%',
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 14,
    ...shadows.sm,
  },
  ownBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  peerBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E8EEE9',
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
  },
  ownText: {
    color: '#FFFFFF',
  },
  peerText: {
    color: colors.textPrimary,
  },
  timeText: {
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  ownTime: {
    color: '#A7F3D0',
  },
  peerTime: {
    color: '#9CA3AF',
  },
  typingBubble: {
    paddingVertical: 8,
  },
  typingText: {
    fontSize: 12,
    fontStyle: 'italic',
    color: colors.textSecondary,
  },
  attachTray: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F3F7F4',
    borderTopWidth: 1,
    borderTopColor: '#E4ECE6',
  },
  trayChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(15, 76, 58, 0.14)',
  },
  trayChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EEF2EE',
    gap: 10,
  },
  attachBtn: {
    padding: 4,
  },
  textInput: {
    fontFamily: 'PlusJakartaSans_400Regular',
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 9,
    fontSize: 14,
    color: colors.textPrimary,
    maxHeight: 100,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: '#E5E7EB',
  },
});
