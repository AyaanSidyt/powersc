import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { pickUpload } from '../services/uploads';
import { apiRequest } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';

export default function OpportunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();

  const [opp, setOpp] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [pitch, setPitch] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  useEffect(() => {
    async function loadOpportunity() {
      try {
        setIsLoading(true);
        const data = await apiRequest(`/opportunities/${id}`);
        setOpp(data);
        setIsSaved(!!data.isSaved);

        // Check if user has already applied
        if (user?.role === 'creator') {
          const myApps = await apiRequest('/applications/mine');
          const existing = myApps.find((a: any) => a.opportunityId === id);
          if (existing) {
            setAlreadyApplied(true);
          }
        }
      } catch (err: any) {
        Alert.alert('Error', err.message || 'Failed to load opportunity details');
      } finally {
        setIsLoading(false);
      }
    }

    if (id) {
      loadOpportunity();
    }
  }, [id, user]);

  const handleToggleSave = async () => {
    try {
      if (isSaved) {
        await apiRequest(`/opportunities/${id}/save`, { method: 'DELETE' });
        setIsSaved(false);
      } else {
        await apiRequest(`/opportunities/${id}/save`, { method: 'POST' });
        setIsSaved(true);
      }
    } catch {}
  };

  const handleSubmitApplication = async () => {
    if (!pitch.trim()) {
      Alert.alert('Required', 'Please enter your introduction pitch.');
      return;
    }

    try {
      setIsSubmitting(true);
      const confirmed=await new Promise<boolean>(resolve=>Alert.alert("Content ownership","Confirm you own or have permission to submit this file.",[{text:"Cancel",onPress:()=>resolve(false)},{text:"Confirm",onPress:()=>resolve(true)}],{cancelable:false}));if(!confirmed)return;const path=await pickUpload();if(!path)return;
      const formattedAnswers = (opp?.customQuestions || []).map((q: any) => ({
        questionId: q.id,
        question: q.question,
        answer: answers[q.id] || '',
      }));

      await apiRequest('/applications', {
        method: 'POST',
        body: {
          opportunityId: id,
          pitch: pitch.trim(),
          path, ownership: true,
          answers: formattedAnswers,
        },
      });

      setAlreadyApplied(true);
      setIsApplying(false);
      Alert.alert(
        'Pitch Submitted!',
        'Your application has been directly delivered to the verified publisher team.',
        [{ text: 'View Submissions', onPress: () => router.push('/activity' as any) }]
      );
    } catch (err: any) {
      Alert.alert('Submission Error', err.message || 'Failed to submit application');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#9333EA" />
          <Text style={styles.loadingText}>Loading opportunity...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!opp) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Text style={styles.errorTitle}>Opportunity Not Found</Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.7}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle} numberOfLines={1}>
            {opp.title}
          </Text>

          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.7}
            onPress={handleToggleSave}
          >
            <Ionicons
              name={isSaved ? 'bookmark' : 'bookmark-outline'}
              size={22}
              color={isSaved ? '#E5C158' : '#FFFFFF'}
            />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Publisher Card */}
          <View style={styles.publisherCard}>
            <Image
              source={
                opp.publisherLogo
                  ? { uri: opp.publisherLogo }
                  : require('../../assets/images/netflix_logo.png')
              }
              style={styles.publisherLogo}
            />
            <View style={styles.publisherInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.publisherName}>{opp.publisherName}</Text>
                {opp.publisherVerified && (
                  <Ionicons
                    name="checkmark-circle"
                    size={16}
                    color="#E5C158"
                    style={{ marginLeft: 6 }}
                  />
                )}
              </View>
              <Text style={styles.publisherSub}>
                {opp.publisherIndustry || 'Entertainment'} • {opp.location}
              </Text>
            </View>
          </View>

          {/* Opportunity Details Hero */}
          <View style={styles.detailsCard}>
            <Text style={styles.titleText}>{opp.title}</Text>

            <View style={styles.tagsRow}>
              <View style={styles.tagPill}>
                <Ionicons name="pricetag-outline" size={13} color="#A855F7" />
                <Text style={styles.tagPillText}>{opp.category}</Text>
              </View>

              <View style={styles.tagPill}>
                <Ionicons name="globe-outline" size={13} color="#E5C158" />
                <Text style={[styles.tagPillText, { color: '#E5C158' }]}>
                  {opp.workArrangement?.toUpperCase()}
                </Text>
              </View>

              <View style={styles.tagPill}>
                <Ionicons name="cash-outline" size={13} color="#10B981" />
                <Text style={[styles.tagPillText, { color: '#10B981' }]}>
                  {opp.compensationAmount
                    ? `$${opp.compensationAmount.toLocaleString()}`
                    : opp.compensationType}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <Text style={styles.sectionHeading}>Description</Text>
            <Text style={styles.bodyText}>{opp.description}</Text>

            <View style={styles.divider} />

            <Text style={styles.sectionHeading}>Required Skills & Stems</Text>
            <View style={styles.skillsRow}>
              {(opp.requiredSkills || []).map((skill: string, idx: number) => (
                <View key={idx} style={styles.skillBadge}>
                  <Text style={styles.skillBadgeText}>{skill}</Text>
                </View>
              ))}
            </View>

            <View style={styles.divider} />

            <Text style={styles.sectionHeading}>Submission Instructions</Text>
            <Text style={styles.bodyText}>{opp.submissionInstructions}</Text>
          </View>

          {/* Application Submission Form or Status */}
          {user?.role === 'creator' && (
            <View style={styles.applySection}>
              {alreadyApplied ? (
                <View style={styles.appliedBanner}>
                  <Ionicons name="checkmark-circle" size={26} color="#10B981" />
                  <View style={{ marginLeft: 12, flex: 1 }}>
                    <Text style={styles.appliedTitle}>Application Submitted</Text>
                    <Text style={styles.appliedSub}>
                      Your pitch is under review by the publisher team. Track status in your Activity tab.
                    </Text>
                  </View>
                </View>
              ) : isApplying ? (
                <View style={styles.applyFormCard}>
                  <Text style={styles.formTitle}>Submit Your Direct Pitch</Text>
                  <Text style={styles.formSub}>
                    Introduce your talent and why you are the best fit for this project.
                  </Text>

                  <Text style={styles.inputLabel}>Intro Pitch / Proposal</Text>
                  <TextInput
                    style={styles.textArea}
                    multiline
                    numberOfLines={5}
                    placeholder="Describe your creative vision, experience with Dolby Atmos / stems, and timeline availability..."
                    placeholderTextColor="#6B7280"
                    value={pitch}
                    onChangeText={setPitch}
                  />

                  {/* Custom Questions if any */}
                  {(opp.customQuestions || []).map((q: any) => (
                    <View key={q.id} style={{ marginTop: 12 }}>
                      <Text style={styles.inputLabel}>{q.question}</Text>
                      <TextInput
                        style={styles.inputField}
                        placeholder="Your answer..."
                        placeholderTextColor="#6B7280"
                        value={answers[q.id] || ''}
                        onChangeText={(txt) => setAnswers({ ...answers, [q.id]: txt })}
                      />
                    </View>
                  ))}

                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={styles.cancelBtn}
                      onPress={() => setIsApplying(false)}
                    >
                      <Text style={styles.cancelBtnText}>Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.submitBtn}
                      activeOpacity={0.85}
                      onPress={handleSubmitApplication}
                      disabled={isSubmitting}
                    >
                      <LinearGradient
                        colors={['#9333EA', '#8B3DFF']}
                        style={styles.submitGradient}
                      >
                        {isSubmitting ? (
                          <ActivityIndicator color="#FFFFFF" />
                        ) : (
                          <Text style={styles.submitBtnText}>Submit Pitch</Text>
                        )}
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.actionButtonContainer}
                  activeOpacity={0.85}
                  onPress={() => setIsApplying(true)}
                >
                  <LinearGradient
                    colors={['#9333EA', '#8B3DFF']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.actionButtonGradient}
                  >
                    <Ionicons name="paper-plane-outline" size={20} color="#FFFFFF" />
                    <Text style={styles.actionButtonText}>Pitch For Opportunity</Text>
                  </LinearGradient>
                </TouchableOpacity>
              )}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#07050A',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1429',
  },
  iconButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 10,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#8E8C9A',
    fontSize: 14,
    marginTop: 12,
  },
  errorTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  backBtn: {
    marginTop: 16,
    backgroundColor: '#241D35',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  backBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  publisherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#110D1D',
    borderWidth: 1,
    borderColor: '#231C33',
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
  },
  publisherLogo: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#1A1429',
  },
  publisherInfo: {
    marginLeft: 12,
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  publisherName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  publisherSub: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  detailsCard: {
    backgroundColor: '#110D1D',
    borderWidth: 1,
    borderColor: '#231C33',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  titleText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    lineHeight: 28,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  tagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C142D',
    borderWidth: 1,
    borderColor: '#2E224A',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  tagPillText: {
    color: '#A855F7',
    fontSize: 11,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#1F182E',
    marginVertical: 16,
  },
  sectionHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: '#E5C158',
    letterSpacing: 0.6,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  bodyText: {
    color: '#D1D5DB',
    fontSize: 14,
    lineHeight: 22,
  },
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillBadge: {
    backgroundColor: '#1A1326',
    borderWidth: 1,
    borderColor: '#362454',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  skillBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  applySection: {
    marginTop: 6,
  },
  actionButtonContainer: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  actionButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  appliedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    borderRadius: 14,
    padding: 16,
  },
  appliedTitle: {
    color: '#10B981',
    fontSize: 16,
    fontWeight: 'bold',
  },
  appliedSub: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 2,
    lineHeight: 18,
  },
  applyFormCard: {
    backgroundColor: '#130F20',
    borderWidth: 1,
    borderColor: '#2E2248',
    borderRadius: 16,
    padding: 16,
  },
  formTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  formSub: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 4,
    marginBottom: 16,
  },
  inputLabel: {
    color: '#8E8C9A',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  textArea: {
    backgroundColor: '#0E0A17',
    borderWidth: 1,
    borderColor: '#241C33',
    borderRadius: 12,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  inputField: {
    backgroundColor: '#0E0A17',
    borderWidth: 1,
    borderColor: '#241C33',
    borderRadius: 12,
    padding: 12,
    color: '#FFFFFF',
    fontSize: 14,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
  },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#1E162B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    color: '#8E8C9A',
    fontWeight: '600',
  },
  submitBtn: {
    flex: 2,
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitGradient: {
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
