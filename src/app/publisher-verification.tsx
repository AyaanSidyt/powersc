import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { router } from 'expo-router';
import { pickUpload } from '../services/uploads';
import { Button } from 'react-native';
import { apiRequest } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';

export default function PublisherVerificationScreen() {
  const { user } = useAuth();
  const [docType, setDocType] = useState<string>('business_registration');
  const [fileKey, setFileKey] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [status, setStatus] = useState<string>('not_submitted');
  const [latestRequest, setLatestRequest] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStatus = async () => {
    try {
      setIsLoading(true);
      const data = await apiRequest('/verification/status');
      setStatus(data.verificationStatus || 'not_submitted');
      setLatestRequest(data.latestRequest);
    } catch {
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleSubmit = async () => {
    if (!fileKey.trim()) {
      Alert.alert('Required', 'Please enter your document storage key or certificate reference.');
      return;
    }

    try {
      setIsSubmitting(true);
      await apiRequest('/verification/submit', {
        method: 'POST',
        body: {
          evidence: [
            {
              documentType: docType,
              fileKey: fileKey.trim(),
              notes: notes.trim() || undefined,
            },
          ],
        },
      });

      Alert.alert(
        'Verification Submitted',
        'Your credentials have been submitted to POS administrators. You will be notified once reviewed.'
      );
      fetchStatus();
    } catch (err: any) {
      Alert.alert('Submission Error', err.message || 'Failed to submit verification');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Verification</Text>
        <Button title="Upload" onPress={async()=>{try{const p=await pickUpload();if(p)setFileKey(p)}catch(e:any){Alert.alert("Upload failed",e.message)}}}/>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Status Badge Card */}
        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Ionicons
              name={
                status === 'approved'
                  ? 'checkmark-circle'
                  : status === 'pending'
                  ? 'time-outline'
                  : status === 'changes_requested'
                  ? 'alert-circle-outline'
                  : 'shield-outline'
              }
              size={28}
              color={
                status === 'approved'
                  ? '#10B981'
                  : status === 'pending'
                  ? '#E5C158'
                  : status === 'changes_requested'
                  ? '#F59E0B'
                  : '#8E8C9A'
              }
            />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={styles.statusLabel}>CURRENT STATUS</Text>
              <Text style={styles.statusValue}>{status.replace('_', ' ').toUpperCase()}</Text>
            </View>
          </View>

          <Text style={styles.statusDescription}>
            {status === 'approved'
              ? 'Your organization is officially verified. You can publish opportunities and review creators.'
              : status === 'pending'
              ? 'Your evidence is currently queued with our compliance review team. Review typically completes within 24 hours.'
              : status === 'changes_requested'
              ? `Reviewer requested updates: ${latestRequest?.rejectionReason || 'Please resubmit valid incorporation papers.'}`
              : 'Submit your business registration or incorporation documents to unlock opportunity publishing.'}
          </Text>
        </View>

        {status !== 'approved' && (
          <View style={styles.formCard}>
            <Text style={styles.formTitle}>Submit Organization Evidence</Text>
            <Text style={styles.formSub}>
              Upload evidence from your corporate registry, tax ID, or official certificate.
            </Text>

            <Text style={styles.inputLabel}>Document Type</Text>
            <View style={styles.docTypeRow}>
              {[
                { id: 'business_registration', label: 'Corp Filing' },
                { id: 'tax_id', label: 'Tax ID' },
                { id: 'letter_of_incorporation', label: 'Incorporation' },
              ].map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.docTypeBtn, docType === item.id && styles.docTypeBtnActive]}
                  onPress={() => setDocType(item.id)}
                >
                  <Text
                    style={[
                      styles.docTypeBtnText,
                      docType === item.id && styles.docTypeBtnTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Document Key / Reference</Text>
            <TextInput
              style={styles.inputField}
              placeholder="verification/docs/delaware_filing.pdf"
              placeholderTextColor="#6B7280"
              value={fileKey}
              onChangeText={setFileKey}
            />

            <Text style={[styles.inputLabel, { marginTop: 14 }]}>Notes for Reviewer</Text>
            <TextInput
              style={[styles.inputField, styles.textArea]}
              placeholder="State registry reference number or verification context..."
              placeholderTextColor="#6B7280"
              multiline
              numberOfLines={3}
              value={notes}
              onChangeText={setNotes}
            />

            <TouchableOpacity
              style={styles.submitBtn}
              activeOpacity={0.85}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              <LinearGradient colors={['#9333EA', '#8B3DFF']} style={styles.submitGradient}>
                {isSubmitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitBtnText}>Submit For Verification</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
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
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  statusCard: {
    backgroundColor: '#110D1D',
    borderWidth: 1,
    borderColor: '#231C33',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#8E8C9A',
    letterSpacing: 0.6,
  },
  statusValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 2,
  },
  statusDescription: {
    color: '#9CA3AF',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 12,
  },
  formCard: {
    backgroundColor: '#130F20',
    borderWidth: 1,
    borderColor: '#241D35',
    borderRadius: 16,
    padding: 16,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  formSub: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
    marginBottom: 16,
  },
  inputLabel: {
    color: '#8E8C9A',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  docTypeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  docTypeBtn: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#1C1330',
    borderWidth: 1,
    borderColor: '#2E2050',
    alignItems: 'center',
    justifyContent: 'center',
  },
  docTypeBtnActive: {
    backgroundColor: '#271746',
    borderColor: '#9333EA',
  },
  docTypeBtnText: {
    color: '#8E8C9A',
    fontSize: 12,
    fontWeight: '600',
  },
  docTypeBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: 'bold',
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
  textArea: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  submitBtn: {
    marginTop: 20,
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitGradient: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
