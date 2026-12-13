import React, { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { BottomNavBar } from '../components/BottomNavBar';
import { SideMenuDrawer } from '../components/SideMenuDrawer';

import { useAuth } from '../context/AuthContext';

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Setting Toggles State
  const [pushNotifications, setPushNotifications] = useState(true);
  const [dealAlerts, setDealAlerts] = useState(true);
  const [autoRejectLowBudget, setAutoRejectLowBudget] = useState(false);
  const [twoFactorAuth, setTwoFactorAuth] = useState(true);
  const [hapticFeedback, setHapticFeedback] = useState(true);

  const handleClearCache = () => {
    Alert.alert('Cache Cleared', '124 MB of cached audio files and temporary data cleared.');
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out of POS Marketplace?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/login');
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Account Deletion Request',
      'Under GDPR/CCPA, your deletion request will purge all media assets and anonymize application records after a 14-day grace period. Confirm submission?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Request Deletion',
          style: 'destructive',
          onPress: () => Alert.alert('Request Received', 'Your deletion request has been submitted to POS Data Operations.'),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.7}
            onPress={() => setIsDrawerOpen(true)}
          >
            <Ionicons name="menu-outline" size={28} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Settings & Privacy</Text>

          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.7}
            onPress={() => router.back()}
          >
            <Ionicons name="close-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Account Profile Card */}
          <TouchableOpacity
            style={styles.profileCard}
            activeOpacity={0.8}
            onPress={() => router.push('/profile' as any)}
          >
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
              }}
              style={styles.avatarImage}
            />
            <View style={styles.profileDetails}>
              <View style={styles.nameRow}>
                <Text style={styles.userName}>Anthony Miller Jr.</Text>
                <Ionicons name="checkmark-circle" size={16} color="#E5C158" />
              </View>
              <Text style={styles.userEmail}>anthony@powerscreen.io</Text>
              <View style={styles.proPill}>
                <Ionicons name="sparkles" size={12} color="#E5C158" />
                <Text style={styles.proPillText}>Pro Executive Plan</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#6B7280" />
          </TouchableOpacity>

          {/* SECTION 1: ACCOUNT & IDENTITY */}
          <View style={styles.section}>
            <Text style={styles.sectionHeader}>ACCOUNT & PROFILE</Text>

            <TouchableOpacity
              style={styles.settingItem}
              activeOpacity={0.7}
              onPress={() => router.push('/profile' as any)}
            >
              <View style={styles.settingIconBg}>
                <Ionicons name="person-outline" size={18} color="#A855F7" />
              </View>
              <Text style={styles.settingLabel}>Edit Profile & Portfolio</Text>
              <Ionicons name="chevron-forward" size={18} color="#6B7280" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.settingItem} activeOpacity={0.7}>
              <View style={styles.settingIconBg}>
                <Ionicons name="shield-checkmark-outline" size={18} color="#10B981" />
              </View>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingLabel}>Creator Verification Status</Text>
                <Text style={styles.settingSubtext}>Verified Executive (Level 3)</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* SECTION 2: DEAL & PITCH PREFERENCES */}
          <View style={styles.section}>
            <Text style={styles.sectionHeader}>DEAL & PITCH PREFERENCES</Text>

            <View style={styles.settingItem}>
              <View style={styles.settingIconBg}>
                <Ionicons name="cash-outline" size={18} color="#E5C158" />
              </View>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingLabel}>Auto-Reject Under-Budget Pitches</Text>
                <Text style={styles.settingSubtext}>Decline offers under $5,000</Text>
              </View>
              <Switch
                value={autoRejectLowBudget}
                onValueChange={setAutoRejectLowBudget}
                trackColor={{ false: '#271D3B', true: '#9333EA' }}
                thumbColor={autoRejectLowBudget ? '#FFFFFF' : '#9CA3AF'}
              />
            </View>

            <TouchableOpacity style={styles.settingItem} activeOpacity={0.7}>
              <View style={styles.settingIconBg}>
                <Ionicons name="musical-notes-outline" size={18} color="#38BDF8" />
              </View>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingLabel}>Preferred Music Genres</Text>
                <Text style={styles.settingSubtext}>R&B, Cinematic, Trap, Film Score</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* SECTION 3: NOTIFICATIONS & ALERTS */}
          <View style={styles.section}>
            <Text style={styles.sectionHeader}>NOTIFICATIONS & ALERTS</Text>

            <View style={styles.settingItem}>
              <View style={styles.settingIconBg}>
                <Ionicons name="notifications-outline" size={18} color="#EC4899" />
              </View>
              <Text style={styles.settingLabel}>Push Notifications</Text>
              <Switch
                value={pushNotifications}
                onValueChange={setPushNotifications}
                trackColor={{ false: '#271D3B', true: '#9333EA' }}
                thumbColor={pushNotifications ? '#FFFFFF' : '#9CA3AF'}
              />
            </View>

            <View style={styles.settingItem}>
              <View style={styles.settingIconBg}>
                <Ionicons name="flash-outline" size={18} color="#E5C158" />
              </View>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingLabel}>Instant Deal SMS Alerts</Text>
                <Text style={styles.settingSubtext}>Get SMS when high-budget offers land</Text>
              </View>
              <Switch
                value={dealAlerts}
                onValueChange={setDealAlerts}
                trackColor={{ false: '#271D3B', true: '#9333EA' }}
                thumbColor={dealAlerts ? '#FFFFFF' : '#9CA3AF'}
              />
            </View>
          </View>

          {/* SECTION 4: PRIVACY & SECURITY */}
          <View style={styles.section}>
            <Text style={styles.sectionHeader}>PRIVACY & SECURITY</Text>

            <View style={styles.settingItem}>
              <View style={styles.settingIconBg}>
                <Ionicons name="lock-closed-outline" size={18} color="#10B981" />
              </View>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingLabel}>Two-Factor Authentication (2FA)</Text>
                <Text style={styles.settingSubtext}>Protected via Authenticator App</Text>
              </View>
              <Switch
                value={twoFactorAuth}
                onValueChange={setTwoFactorAuth}
                trackColor={{ false: '#271D3B', true: '#9333EA' }}
                thumbColor={twoFactorAuth ? '#FFFFFF' : '#9CA3AF'}
              />
            </View>
          </View>

          {/* SECTION 5: PAYOUTS & SUBSCRIPTION */}
          <View style={styles.section}>
            <Text style={styles.sectionHeader}>PAYOUTS & MONETIZATION</Text>

            <TouchableOpacity style={styles.settingItem} activeOpacity={0.7}>
              <View style={styles.settingIconBg}>
                <Ionicons name="card-outline" size={18} color="#8B3DFF" />
              </View>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingLabel}>Connected Payout Account</Text>
                <Text style={styles.settingSubtext}>Chase Bank (**** 4821)</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#6B7280" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.settingItem} activeOpacity={0.7}>
              <View style={styles.settingIconBg}>
                <Ionicons name="document-text-outline" size={18} color="#38BDF8" />
              </View>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingLabel}>Tax Documents & W-9</Text>
                <Text style={styles.settingSubtext}>Verified & Current</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>

          {/* SECTION 6: APP PREFERENCES */}
          <View style={styles.section}>
            <Text style={styles.sectionHeader}>APP PREFERENCES</Text>

            <View style={styles.settingItem}>
              <View style={styles.settingIconBg}>
                <Ionicons name="phone-portrait-outline" size={18} color="#A855F7" />
              </View>
              <Text style={styles.settingLabel}>Haptic Feedback</Text>
              <Switch
                value={hapticFeedback}
                onValueChange={setHapticFeedback}
                trackColor={{ false: '#271D3B', true: '#9333EA' }}
                thumbColor={hapticFeedback ? '#FFFFFF' : '#9CA3AF'}
              />
            </View>

            <TouchableOpacity
              style={styles.settingItem}
              activeOpacity={0.7}
              onPress={handleClearCache}
            >
              <View style={styles.settingIconBg}>
                <Ionicons name="trash-bin-outline" size={18} color="#F43F5E" />
              </View>
              <View style={styles.settingTextGroup}>
                <Text style={styles.settingLabel}>Clear Audio & App Cache</Text>
                <Text style={styles.settingSubtext}>124 MB stored</Text>
              </View>
              <Text style={styles.clearActionText}>Clear</Text>
            </TouchableOpacity>
          </View>

          {/* SECTION 7: LOG OUT & ACCOUNT ACTIONS */}
          <View style={[styles.section, { borderBottomWidth: 0 }]}>
            <TouchableOpacity
              style={styles.logoutButton}
              activeOpacity={0.8}
              onPress={handleLogout}
            >
              <Ionicons name="log-out-outline" size={20} color="#EF4444" />
              <Text style={styles.logoutButtonText}>Log Out of Account</Text>
            </TouchableOpacity>

            <Text style={styles.versionText}>Powerscreen Mobile v1.0.4 • Build 2026.10</Text>
          </View>
        </ScrollView>

        <BottomNavBar activeTab="Profile" />
        <SideMenuDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          activeScreen="Settings"
        />
      </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1429',
    backgroundColor: '#07050A',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#130F20',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#241D35',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#120E1E',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#241D35',
    padding: 14,
  },
  avatarImage: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: '#E5C158',
  },
  profileDetails: {
    flex: 1,
    marginLeft: 12,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  userEmail: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  proPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(229, 193, 88, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 6,
    borderWidth: 1,
    borderColor: 'rgba(229, 193, 88, 0.4)',
  },
  proPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#E5C158',
    marginLeft: 4,
  },
  section: {
    marginTop: 18,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#120E1E',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#241D35',
    padding: 12,
    marginBottom: 8,
  },
  settingIconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1A132C',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingTextGroup: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
  },
  settingSubtext: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 2,
  },
  clearActionText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#F43F5E',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
    paddingVertical: 14,
    marginTop: 12,
    gap: 8,
  },
  logoutButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#EF4444',
  },
  versionText: {
    fontSize: 11,
    color: '#4B5563',
    textAlign: 'center',
    marginTop: 16,
  },
});
