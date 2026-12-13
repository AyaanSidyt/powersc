import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../services/apiClient';

const CATEGORIES = [
  'Music',
  'Acting',
  'Modeling',
  'Filmmaking',
  'Content Creation',
  'Influencing',
  'Entrepreneurship',
  'Design',
  'Technology',
  'Sports',
  'Other',
];

const WORK_ARRANGEMENTS = [
  { id: 'remote', label: 'Remote' },
  { id: 'hybrid', label: 'Hybrid' },
  { id: 'on-site', label: 'On-Site' },
];

const COMPENSATION_TYPES = [
  { id: 'paid', label: 'Paid' },
  { id: 'negotiable', label: 'Negotiable' },
  { id: 'unpaid', label: 'Unpaid' },
];

export default function CreateOpportunityScreen() {
  const { user, profile } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Music');
  const [description, setDescription] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [workArrangement, setWorkArrangement] = useState<'remote' | 'hybrid' | 'on-site'>('remote');
  const [location, setLocation] = useState('Global / Remote');
  const [compensationType, setCompensationType] = useState<'paid' | 'negotiable' | 'unpaid'>('paid');
  const [compensationAmount, setCompensationAmount] = useState('5000');
  const [currency, setCurrency] = useState('USD');
  const [deadline, setDeadline] = useState(
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [submissionInstructions, setSubmissionInstructions] = useState('');
  const [customQuestions, setCustomQuestions] = useState<string[]>([
    'Why are you the ideal talent for this project?',
  ]);
  const [newQuestionText, setNewQuestionText] = useState('');

  const isVerified = (profile as any)?.verificationStatus === 'approved';

  const handleAddQuestion = () => {
    if (!newQuestionText.trim()) return;
    setCustomQuestions([...customQuestions, newQuestionText.trim()]);
    setNewQuestionText('');
  };

  const handleRemoveQuestion = (index: number) => {
    setCustomQuestions(customQuestions.filter((_, i) => i !== index));
  };

  const handleSubmit = async (publishImmediately: boolean) => {
    if (!title.trim()) {
      Alert.alert('Required Field', 'Please provide an opportunity title.');
      return;
    }
    if (!description.trim() || description.length < 20) {
      Alert.alert('Required Field', 'Please provide a detailed description (at least 20 characters).');
      return;
    }

    if (publishImmediately && !isVerified) {
      Alert.alert(
        'Verification Required',
        'Your publisher account is not yet verified. You can save this as a draft, or submit verification to publish publicly.',
        [
          { text: 'Save as Draft', onPress: () => performSave(false) },
          { text: 'Get Verified', onPress: () => router.push('/publisher-verification' as any) },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
      return;
    }

    performSave(publishImmediately);
  };

  const performSave = async (publishImmediately: boolean) => {
    setSubmitting(true);
    try {
      const skillsArray = requiredSkills
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const payload = {
        title: title.trim(),
        category,
        description: description.trim(),
        requiredSkills: skillsArray.length > 0 ? skillsArray : ['General'],
        workArrangement,
        location: location.trim() || 'Remote',
        compensationType,
        compensationAmount: compensationType === 'paid' ? Number(compensationAmount) || 0 : undefined,
        compensationCurrency: currency,
        deadline: new Date(deadline).toISOString(),
        submissionInstructions: submissionInstructions.trim() || 'Submit your relevant portfolio items and answers.',
        customQuestions: customQuestions.map((q, idx) => ({
          id: `q_${idx + 1}`,
          prompt: q,
          required: true,
          type: 'text',
        })),
        lifecycleState: publishImmediately ? 'open' : 'draft',
      };

      const res = await apiClient.post<{ opportunity: { _id: string; title: string } }>(
        '/opportunities',
        payload
      );

      if (res.data?.opportunity) {
        Alert.alert(
          'Success!',
          publishImmediately
            ? 'Your opportunity has been published to the marketplace.'
            : 'Opportunity draft saved successfully.',
          [{ text: 'View Opportunities', onPress: () => router.replace('/search' as any) }]
        );
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to create opportunity.';
      Alert.alert('Error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle}>Create Opportunity</Text>
            <Text style={styles.headerSub}>Publish casting calls & talent briefs</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>

        {!isVerified && (
          <View style={styles.verificationBanner}>
            <Ionicons name="shield-outline" size={20} color="#E5C158" />
            <Text style={styles.verificationBannerText}>
              Note: Unverified publishers can create drafts. Official verification is required to publish publicly.
            </Text>
          </View>
        )}

        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Title */}
          <Text style={styles.fieldLabel}>OPPORTUNITY TITLE *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Lead Sound Designer - Cyberpunk RPG"
            placeholderTextColor="#6B7280"
            value={title}
            onChangeText={setTitle}
          />

          {/* Category selection */}
          <Text style={styles.fieldLabel}>TALENT CATEGORY *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[styles.categoryChip, isSelected && styles.categoryChipActive]}
                >
                  <Text style={[styles.categoryChipText, isSelected && styles.categoryChipTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Description */}
          <Text style={styles.fieldLabel}>OPPORTUNITY DESCRIPTION *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Detailed brief, deliverable requirements, scope, background..."
            placeholderTextColor="#6B7280"
            multiline
            numberOfLines={5}
            textAlignVertical="top"
            value={description}
            onChangeText={setDescription}
          />

          {/* Required Skills */}
          <Text style={styles.fieldLabel}>REQUIRED SKILLS (comma separated)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Ableton Live, Sound Synthesis, Mixing, Stems"
            placeholderTextColor="#6B7280"
            value={requiredSkills}
            onChangeText={setRequiredSkills}
          />

          {/* Work Arrangement */}
          <Text style={styles.fieldLabel}>WORK ARRANGEMENT</Text>
          <View style={styles.rowSelector}>
            {WORK_ARRANGEMENTS.map((wa) => (
              <TouchableOpacity
                key={wa.id}
                onPress={() => setWorkArrangement(wa.id as any)}
                style={[styles.selectOption, workArrangement === wa.id && styles.selectOptionActive]}
              >
                <Text
                  style={[
                    styles.selectOptionText,
                    workArrangement === wa.id && styles.selectOptionTextActive,
                  ]}
                >
                  {wa.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Location */}
          <Text style={styles.fieldLabel}>LOCATION</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Los Angeles, CA or Global Remote"
            placeholderTextColor="#6B7280"
            value={location}
            onChangeText={setLocation}
          />

          {/* Compensation Type & Amount */}
          <Text style={styles.fieldLabel}>COMPENSATION</Text>
          <View style={styles.rowSelector}>
            {COMPENSATION_TYPES.map((ct) => (
              <TouchableOpacity
                key={ct.id}
                onPress={() => setCompensationType(ct.id as any)}
                style={[styles.selectOption, compensationType === ct.id && styles.selectOptionActive]}
              >
                <Text
                  style={[
                    styles.selectOptionText,
                    compensationType === ct.id && styles.selectOptionTextActive,
                  ]}
                >
                  {ct.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {compensationType === 'paid' && (
            <View style={styles.compRow}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={styles.subFieldLabel}>AMOUNT</Text>
                <TextInput
                  style={styles.input}
                  placeholder="5000"
                  placeholderTextColor="#6B7280"
                  keyboardType="numeric"
                  value={compensationAmount}
                  onChangeText={setCompensationAmount}
                />
              </View>
              <View style={{ width: 100 }}>
                <Text style={styles.subFieldLabel}>CURRENCY</Text>
                <TextInput
                  style={styles.input}
                  placeholder="USD"
                  placeholderTextColor="#6B7280"
                  value={currency}
                  onChangeText={setCurrency}
                />
              </View>
            </View>
          )}

          {/* Deadline */}
          <Text style={styles.fieldLabel}>DEADLINE (YYYY-MM-DD)</Text>
          <TextInput
            style={styles.input}
            placeholder="2026-12-31"
            placeholderTextColor="#6B7280"
            value={deadline}
            onChangeText={setDeadline}
          />

          {/* Submission Instructions */}
          <Text style={styles.fieldLabel}>SUBMISSION INSTRUCTIONS</Text>
          <TextInput
            style={[styles.input, { minHeight: 70 }]}
            placeholder="Instructions for applicants when pitching..."
            placeholderTextColor="#6B7280"
            multiline
            textAlignVertical="top"
            value={submissionInstructions}
            onChangeText={setSubmissionInstructions}
          />

          {/* Custom Questions */}
          <Text style={styles.fieldLabel}>CUSTOM SCREENING QUESTIONS</Text>
          {customQuestions.map((q, idx) => (
            <View key={idx} style={styles.questionItem}>
              <Text style={styles.questionIndex}>{idx + 1}.</Text>
              <Text style={styles.questionText}>{q}</Text>
              <TouchableOpacity onPress={() => handleRemoveQuestion(idx)} style={styles.removeQBtn}>
                <Ionicons name="close-circle" size={20} color="#EF4444" />
              </TouchableOpacity>
            </View>
          ))}

          <View style={styles.addQuestionRow}>
            <TextInput
              style={[styles.input, { flex: 1, marginBottom: 0 }]}
              placeholder="Add another screening question..."
              placeholderTextColor="#6B7280"
              value={newQuestionText}
              onChangeText={setNewQuestionText}
            />
            <TouchableOpacity onPress={handleAddQuestion} style={styles.addQButton}>
              <Ionicons name="add" size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Submit Action Buttons */}
          <View style={styles.buttonStack}>
            <TouchableOpacity
              onPress={() => handleSubmit(true)}
              disabled={submitting}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#9333EA', '#7C3AED']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.primaryButton}
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="flash" size={18} color="#E5C158" style={{ marginRight: 8 }} />
                    <Text style={styles.primaryButtonText}>Publish Opportunity Live</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleSubmit(false)}
              disabled={submitting}
              style={styles.draftButton}
            >
              <Text style={styles.draftButtonText}>Save as Draft</Text>
            </TouchableOpacity>
          </View>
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
    borderBottomColor: '#1F182E',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#171222',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleWrap: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  headerSub: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  verificationBanner: {
    flexDirection: 'row',
    backgroundColor: '#1E162A',
    borderWidth: 1,
    borderColor: 'rgba(229, 193, 88, 0.3)',
    borderRadius: 8,
    marginHorizontal: 16,
    marginTop: 10,
    padding: 12,
    alignItems: 'center',
    gap: 10,
  },
  verificationBannerText: {
    flex: 1,
    color: '#E5C158',
    fontSize: 12,
    lineHeight: 17,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B6AEC5',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 16,
  },
  subFieldLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#8A819C',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#110D1D',
    borderWidth: 1,
    borderColor: '#241D35',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#F7F5FA',
    fontSize: 14,
  },
  textArea: {
    minHeight: 110,
  },
  chipRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  categoryChip: {
    backgroundColor: '#171222',
    borderWidth: 1,
    borderColor: '#241D35',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: '#9333EA',
    borderColor: '#9333EA',
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  categoryChipTextActive: {
    color: '#FFFFFF',
  },
  rowSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  selectOption: {
    flex: 1,
    backgroundColor: '#110D1D',
    borderWidth: 1,
    borderColor: '#241D35',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  selectOptionActive: {
    borderColor: '#9333EA',
    backgroundColor: 'rgba(147, 51, 234, 0.15)',
  },
  selectOptionText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  selectOptionTextActive: {
    color: '#E5C158',
  },
  compRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  questionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#171222',
    borderWidth: 1,
    borderColor: '#241D35',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
  },
  questionIndex: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E5C158',
    marginRight: 8,
  },
  questionText: {
    flex: 1,
    fontSize: 13,
    color: '#F7F5FA',
  },
  removeQBtn: {
    padding: 4,
  },
  addQuestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  addQButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#9333EA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonStack: {
    marginTop: 32,
    gap: 12,
  },
  primaryButton: {
    flexDirection: 'row',
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#9333EA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  draftButton: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#241D35',
    backgroundColor: '#110D1D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  draftButtonText: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '600',
  },
});
