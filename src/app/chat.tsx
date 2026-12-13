import React, { useRef, useState, useEffect } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

import { apiRequest } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';

export default function ChatScreen() {
  const { conversationId } = useLocalSearchParams<{ conversationId: string }>();
  const { user } = useAuth();
  const scrollViewRef = useRef<ScrollView>(null);
  const [inputText, setInputText] = useState('');
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const defaultMessages = [
    {
      id: 'm1',
      sender: 'them',
      text: 'Hey Anthony! Our executive team reviewed your latest R&B stem package for the upcoming album rollout.',
      time: '10:14 AM',
    },
    {
      id: 'm2',
      sender: 'me',
      text: 'Thanks Marcus! Glad the team enjoyed the arrangement. The mixing on track 02 was customized specifically for Dolby Atmos.',
      time: '10:16 AM',
      status: 'read',
    },
    {
      id: 'm3',
      sender: 'them',
      type: 'audio',
      audioName: 'Voice_Note_Licensing_Terms.mp3',
      audioDuration: '0:38',
      time: '10:20 AM',
    },
    {
      id: 'm4',
      sender: 'them',
      type: 'contract',
      contractTitle: 'DefJam_Sync_Licensing_Agreement_v2.pdf',
      contractAmount: '$12,500.00',
      time: '10:22 AM',
    },
    {
      id: 'm5',
      sender: 'me',
      text: 'I have reviewed the agreement and signed the counter-proposal. Excited for this partnership!',
      time: '10:25 AM',
      status: 'read',
    },
  ];

  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    if (!conversationId) return;
    let active = true;
    const load = async () => { try {
      const history = await apiRequest(`/conversations/${conversationId}/messages`);
      if (active) setMessages(history.map((m:any)=>({id:m.id,sender:m.isMe?'me':'them',text:m.text,time:new Date(m.sentAt).toLocaleTimeString(),status:'delivered'})));
    } catch (e) { console.warn(e); } };
    load(); const timer=setInterval(load,3000);
    return ()=>{active=false;clearInterval(timer);};
  }, [conversationId,user]);

  const quickReplies = [
    'Send Stems',
    'Schedule Call',
    'Send Invoice',
    'Accept Terms',
  ];

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const idempotencyKey = `${Date.now()}_${Math.random().toString(36).substring(7)}`;

    const newMsg = {
      id: idempotencyKey,
      sender: 'me',
      text: text.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sending',
    };

    setMessages((prev) => [...prev, newMsg]);
    if (!textToSend) setInputText('');
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);

    if (conversationId) {
      try { await apiRequest(`/conversations/${conversationId}/messages`,{method:'POST',body:{text:text.trim(),idempotencyKey}}); }
      catch { setInputText(text); setMessages(prev=>prev.filter(m=>m.id!==idempotencyKey)); }
    }

  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            activeOpacity={0.7}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.contactInfoWrapper}>
            <View style={styles.avatarContainer}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300',
                }}
                style={styles.avatar}
              />
              <View style={styles.onlineDot} />
            </View>

            <View style={styles.contactTextDetails}>
              <View style={styles.contactNameRow}>
                <Text style={styles.contactName}>Marcus Vance</Text>
                <Ionicons name="checkmark-circle" size={14} color="#E5C158" />
              </View>
              <Text style={styles.contactRole}>Senior A&R • Def Jam Recordings</Text>
            </View>
          </View>

          <View style={styles.headerRightActions}>
            <TouchableOpacity style={styles.headerIconButton} activeOpacity={0.7}>
              <Ionicons name="call-outline" size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerIconButton} activeOpacity={0.7}>
              <Ionicons name="videocam-outline" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Active Deal Context Bar */}
        <View style={styles.dealBanner}>
          <View style={styles.dealBannerLeft}>
            <Ionicons name="briefcase" size={16} color="#10B981" />
            <View style={styles.dealBannerTextGroup}>
              <Text style={styles.dealBannerTitle}>Active Contract: R&B Track Sync</Text>
              <Text style={styles.dealBannerSub}>Valued at $12,500.00 USD</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.dealBannerBtn} activeOpacity={0.8}>
            <Text style={styles.dealBannerBtnText}>View Contract</Text>
          </TouchableOpacity>
        </View>

        {/* Scrollable Message List */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesScrollView}
          contentContainerStyle={styles.messagesScrollContent}
          onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.chatDateDivider}>TODAY, OCTOBER 1</Text>

          {messages.map((msg) => {
            const isMe = msg.sender === 'me';
            return (
              <View
                key={msg.id}
                style={[
                  styles.messageRow,
                  isMe ? styles.messageRowMe : styles.messageRowThem,
                ]}
              >
                {!isMe && (
                  <Image
                    source={{
                      uri: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300',
                    }}
                    style={styles.messageAvatar}
                  />
                )}

                <View style={styles.messageBubbleWrapper}>
                  {isMe ? (
                    <LinearGradient
                      colors={['#8B3DFF', '#6D28D9']}
                      style={[styles.messageBubble, styles.bubbleMe]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                    >
                      <Text style={styles.messageTextMe}>{msg.text}</Text>
                      <View style={styles.messageMetaRowMe}>
                        <Text style={styles.messageTimeMe}>{msg.time}</Text>
                        <Ionicons name="checkmark-done" size={14} color="#E9D5FF" />
                      </View>
                    </LinearGradient>
                  ) : msg.type === 'audio' ? (
                    <View style={[styles.messageBubble, styles.bubbleThem]}>
                      <View style={styles.audioCardHeader}>
                        <TouchableOpacity
                          style={styles.audioPlayBtn}
                          activeOpacity={0.8}
                          onPress={() => setIsPlayingAudio(!isPlayingAudio)}
                        >
                          <Ionicons
                            name={isPlayingAudio ? 'pause' : 'play'}
                            size={18}
                            color="#FFFFFF"
                          />
                        </TouchableOpacity>

                        <View style={styles.audioDetails}>
                          <Text style={styles.audioTitle}>{msg.audioName}</Text>
                          <Text style={styles.audioSub}>Voice Note • {msg.audioDuration}</Text>
                        </View>
                      </View>

                      {/* Waveform graphic */}
                      <View style={styles.audioWaveform}>
                        {[40, 70, 100, 60, 30, 85, 95, 50, 40, 70, 90, 60, 30, 80, 50].map((h, i) => (
                          <View
                            key={i}
                            style={[
                              styles.miniWaveBar,
                              {
                                height: `${h}%`,
                                backgroundColor: isPlayingAudio && i < 7 ? '#A855F7' : '#4B5563',
                              },
                            ]}
                          />
                        ))}
                      </View>
                      <Text style={styles.messageTimeThem}>{msg.time}</Text>
                    </View>
                  ) : msg.type === 'contract' ? (
                    <View style={[styles.messageBubble, styles.bubbleThem]}>
                      <View style={styles.contractCard}>
                        <View style={styles.contractIconBg}>
                          <Ionicons name="document-text" size={24} color="#E5C158" />
                        </View>
                        <View style={styles.contractDetails}>
                          <Text style={styles.contractTitle}>{msg.contractTitle}</Text>
                          <Text style={styles.contractAmount}>Deal Value: {msg.contractAmount}</Text>
                        </View>
                      </View>

                      <TouchableOpacity style={styles.reviewContractBtn} activeOpacity={0.8}>
                        <Text style={styles.reviewContractBtnText}>Review & Sign Document</Text>
                      </TouchableOpacity>
                      <Text style={styles.messageTimeThem}>{msg.time}</Text>
                    </View>
                  ) : (
                    <View style={[styles.messageBubble, styles.bubbleThem]}>
                      <Text style={styles.messageTextThem}>{msg.text}</Text>
                      <Text style={styles.messageTimeThem}>{msg.time}</Text>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
        </ScrollView>

        {/* Quick Replies Suggestion Row */}
        <View style={styles.quickRepliesRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {quickReplies.map((reply, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.quickReplyPill}
                activeOpacity={0.7}
                onPress={() => handleSend(reply)}
              >
                <Ionicons name="sparkles" size={12} color="#A855F7" />
                <Text style={styles.quickReplyText}>{reply}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Input Bar */}
        <View style={styles.inputContainer}>
          <TouchableOpacity style={styles.inputIconButton} activeOpacity={0.7}>
            <Ionicons name="add" size={24} color="#9CA3AF" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.inputIconButton} activeOpacity={0.7}>
            <Ionicons name="mic-outline" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          <TextInput
            style={styles.textInput}
            placeholder="Type your message..."
            placeholderTextColor="#6B7280"
            value={inputText}
            onChangeText={setInputText}
            multiline
          />

          <TouchableOpacity
            style={styles.sendButton}
            activeOpacity={0.8}
            onPress={() => handleSend()}
          >
            <LinearGradient
              colors={['#8B3DFF', '#6D28D9']}
              style={styles.sendButtonGradient}
            >
              <Ionicons name="paper-plane" size={18} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#07050A',
  },
  container: {
    flex: 1,
    backgroundColor: '#07050A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1429',
    backgroundColor: '#07050A',
  },
  backButton: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: '#130F20',
  },
  contactInfoWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 10,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E5C158',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#07050A',
  },
  contactTextDetails: {
    marginLeft: 10,
    flex: 1,
  },
  contactNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  contactName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  contactRole: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 1,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerIconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#130F20',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#241D35',
  },
  dealBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#130F22',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#241B3B',
  },
  dealBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dealBannerTextGroup: {},
  dealBannerTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  dealBannerSub: {
    fontSize: 10,
    color: '#10B981',
    fontWeight: '600',
  },
  dealBannerBtn: {
    backgroundColor: '#1F1735',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3B2960',
  },
  dealBannerBtnText: {
    fontSize: 11,
    color: '#A855F7',
    fontWeight: '600',
  },
  messagesScrollView: {
    flex: 1,
  },
  messagesScrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  chatDateDivider: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B7280',
    textAlign: 'center',
    marginVertical: 12,
    letterSpacing: 0.5,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 14,
    alignItems: 'flex-end',
  },
  messageRowMe: {
    justifyContent: 'flex-end',
  },
  messageRowThem: {
    justifyContent: 'flex-start',
  },
  messageAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 2,
  },
  messageBubbleWrapper: {
    maxWidth: '80%',
  },
  messageBubble: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  bubbleMe: {
    borderBottomRightRadius: 4,
  },
  bubbleThem: {
    backgroundColor: '#140E24',
    borderWidth: 1,
    borderColor: '#251A3B',
    borderBottomLeftRadius: 4,
  },
  messageTextMe: {
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 20,
  },
  messageTextThem: {
    fontSize: 14,
    color: '#E5E7EB',
    lineHeight: 20,
  },
  messageMetaRowMe: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
    gap: 4,
  },
  messageTimeMe: {
    fontSize: 10,
    color: '#E9D5FF',
  },
  messageTimeThem: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 6,
    alignSelf: 'flex-end',
  },
  audioCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  audioPlayBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#8B3DFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioDetails: {
    flex: 1,
  },
  audioTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  audioSub: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 2,
  },
  audioWaveform: {
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 10,
  },
  miniWaveBar: {
    width: 3,
    borderRadius: 2,
  },
  contractCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  contractIconBg: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#1F182E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contractDetails: {
    flex: 1,
  },
  contractTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  contractAmount: {
    fontSize: 11,
    color: '#E5C158',
    fontWeight: '600',
    marginTop: 2,
  },
  reviewContractBtn: {
    backgroundColor: '#8B3DFF',
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  reviewContractBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  quickRepliesRow: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#171126',
    backgroundColor: '#07050A',
  },
  quickReplyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#130F20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#241D35',
    marginRight: 8,
    gap: 4,
  },
  quickReplyText: {
    fontSize: 12,
    color: '#D1D5DB',
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#0A0713',
    borderTopWidth: 1,
    borderTopColor: '#1F182E',
    gap: 8,
  },
  inputIconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#130F20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    backgroundColor: '#130F20',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#241D35',
    paddingHorizontal: 14,
    paddingVertical: 8,
    color: '#FFFFFF',
    fontSize: 14,
    maxHeight: 100,
  },
  sendButton: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  sendButtonGradient: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
