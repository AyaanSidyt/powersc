import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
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
import { apiRequest } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';

export default function ActivityScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('All');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const filterTabs = ['All', 'Deals & Pitches', 'Payments', 'System'];

  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      const endpoint = user?.role === 'publisher' ? '/applications/publisher' : '/applications/mine';
      const data = await apiRequest(endpoint);
      if (Array.isArray(data)) {
        setApplications(data);
      }
    } catch {
      // Keep initial demo fallback if offline
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [user]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchApplications();
  };

  const handleUpdateStatus = async (appId: string, status: string) => {
    try {
      await apiRequest(`/applications/${appId}/status`, {
        method: 'PATCH',
        body: { status },
      });
      Alert.alert('Status Updated', `Application moved to ${status.toUpperCase()}`);
      fetchApplications();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to update status');
    }
  };

  const handleStartConversation = async (appId: string) => {
    try {
      const conv = await apiRequest('/conversations', {
        method: 'POST',
        body: { applicationId: appId, initialMessageText: 'Hello! We reviewed your submission.' },
      });
      router.push({ pathname: '/chat' as any, params: { conversationId: conv._id || conv.id } });
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to open conversation');
    }
  };

  const defaultFeed = [
    {
      id: 'act-1',
      category: 'Deals & Pitches',
      type: 'contract_offer',
      company: 'Def Jam Recordings',
      title: 'Contract Offer Issued: R&B Vocal Sync Track',
      amount: '$12,500.00',
      time: '10 mins ago',
      logo: require('../../assets/images/defjam_logo.png'),
      badgeText: 'ACTION REQUIRED',
      badgeColor: '#EF4444',
      description: 'Marcus Vance sent a formal synchronization license agreement for review.',
      actions: [
        { label: 'Review Contract', route: '/chat', primary: true },
      ],
    },
    {
      id: 'act-2',
      category: 'Deals & Pitches',
      type: 'pitch_shortlist',
      company: 'Netflix Original Series',
      title: 'Shortlisted for Dramatic Series Trailer Score',
      amount: '$18,000.00',
      time: '2 hours ago',
      logo: require('../../assets/images/netflix_logo.png'),
      badgeText: 'SHORTLISTED',
      badgeColor: '#10B981',
      description: 'Elena Rostova added "Atmospheric Score" to final director review playlist.',
      actions: [{ label: 'View Submission', route: '/search', primary: true }],
    },
  ];

  // Convert real applications into activity feed cards
  const dynamicFeed = applications.length > 0
    ? applications.map((app) => {
        let badgeColor = '#8B3DFF';
        let badgeText = app.status.toUpperCase();
        if (app.status === 'shortlisted') {
          badgeColor = '#10B981';
        } else if (app.status === 'selected') {
          badgeColor = '#E5C158';
        } else if (app.status === 'not_selected') {
          badgeColor = '#EF4444';
        }

        return {
          id: app.id,
          category: 'Deals & Pitches',
          type: 'submission',
          company: app.publisherName || app.creatorDisplayName || 'Opportunity Placement',
          title: app.opportunityTitle,
          amount: app.opportunityCompensation || 'Direct Contract',
          time: app.submittedAt ? new Date(app.submittedAt).toLocaleDateString() : 'Recent',
          logo: require('../../assets/images/netflix_logo.png'),
          badgeText,
          badgeColor,
          description: app.pitch || 'Pitch under review by publisher.',
          conversationId: app.conversationId,
          status: app.status,
          rawApp: app,
        };
      })
    : [];

  const filteredFeed =
    activeTab === 'All'
      ? dynamicFeed
      : dynamicFeed.filter((item: any) => item.category === activeTab);

  const activePitchesCount = applications.length > 0 ? applications.length : 14;
  const shortlistedCount = applications.filter((a) => a.status === 'shortlisted').length;
  const selectedCount = applications.filter((a) => a.status === 'selected').length;

  const metrics = [
    { label: 'Active Pitches', value: String(activePitchesCount), color: '#8B3DFF' },
    { label: 'Shortlisted', value: String(shortlistedCount), color: '#10B981', sub: 'Priority' },
    { label: 'Deals Closed', value: String(selectedCount), color: '#38BDF8' },
    { label: 'Total Pipeline', value: '$86.4K', color: '#E5C158' },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        {/* Top Navigation Bar */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.7}
            onPress={() => setIsDrawerOpen(true)}
          >
            <Ionicons name="menu-outline" size={28} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Activity & Pitches</Text>

          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.7}
            onPress={() => router.push('/notifications' as any)}
          >
            <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>3</Text>
            </View>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Performance Summary Banner */}
          <View style={styles.summaryContainer}>
            <View style={styles.summaryHeader}>
              <Ionicons name="stats-chart" size={16} color="#A855F7" />
              <Text style={styles.summaryHeaderText}>30-Day Activity Overview</Text>
            </View>

            <View style={styles.metricsGrid}>
              {metrics.map((m, idx) => (
                <View key={idx} style={styles.metricCard}>
                  <Text style={[styles.metricValue, { color: m.color }]}>{m.value}</Text>
                  <Text style={styles.metricLabel}>{m.label}</Text>
                  {m.sub && <Text style={styles.metricSub}>{m.sub}</Text>}
                </View>
              ))}
            </View>
          </View>

          {/* Filter Chips Horizontal Scroll */}
          <View style={styles.filterSection}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {filterTabs.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <TouchableOpacity
                    key={tab}
                    style={[styles.filterChip, isActive && styles.activeFilterChip]}
                    activeOpacity={0.75}
                    onPress={() => setActiveTab(tab)}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        isActive && styles.activeFilterChipText,
                      ]}
                    >
                      {tab}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Timeline Feed List */}
          <View style={styles.feedContainer}>
            {filteredFeed.length === 0 ? (
              <View style={styles.emptyStateContainer}>
                <Ionicons name="analytics-outline" size={48} color="#4B5563" />
                <Text style={styles.emptyStateTitle}>No activities found</Text>
                <Text style={styles.emptyStateSub}>
                  There are no recent updates for the "{activeTab}" filter right now.
                </Text>
              </View>
            ) : (
              filteredFeed.map((item) => (
                <View key={item.id} style={styles.card}>
                  {/* Card Top Row */}
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.companyInfoRow}>
                      <Image source={item.logo} style={styles.companyLogo} resizeMode="contain" />
                      <View style={styles.companyMeta}>
                        <Text style={styles.companyName}>{item.company}</Text>
                        <Text style={styles.timeAgo}>{item.time}</Text>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.badgePill,
                        { backgroundColor: `${item.badgeColor}20`, borderColor: item.badgeColor },
                      ]}
                    >
                      <Text style={[styles.badgePillText, { color: item.badgeColor }]}>
                        {item.badgeText}
                      </Text>
                    </View>
                  </View>

                  {/* Title & Description */}
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardDescription}>{item.description}</Text>

                  {item.amount && (
                    <View style={styles.amountBox}>
                      <Text style={styles.amountLabel}>Deal Value / Payout:</Text>
                      <Text style={styles.amountValue}>{item.amount}</Text>
                    </View>
                  )}

                  {/* Interactive Action Buttons */}
                  <View style={styles.cardActionsRow}>
                    {user?.role === 'publisher' ? (
                      <>
                        <TouchableOpacity
                          style={styles.primaryActionBtn}
                          activeOpacity={0.8}
                          onPress={() => handleStartConversation(item.id)}
                        >
                          <LinearGradient
                            colors={['#8B3DFF', '#6D28D9']}
                            style={styles.btnGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                          >
                            <Text style={styles.primaryBtnText}>Message Talent</Text>
                            <Ionicons name="chatbubbles" size={14} color="#FFFFFF" />
                          </LinearGradient>
                        </TouchableOpacity>

                        {item.status !== 'shortlisted' && (
                          <TouchableOpacity
                            style={styles.secondaryActionBtn}
                            activeOpacity={0.7}
                            onPress={() => handleUpdateStatus(item.id, 'shortlisted')}
                          >
                            <Text style={[styles.secondaryBtnText, { color: '#10B981' }]}>
                              Shortlist
                            </Text>
                          </TouchableOpacity>
                        )}

                        {item.status !== 'selected' && (
                          <TouchableOpacity
                            style={styles.secondaryActionBtn}
                            activeOpacity={0.7}
                            onPress={() => handleUpdateStatus(item.id, 'selected')}
                          >
                            <Text style={[styles.secondaryBtnText, { color: '#E5C158' }]}>
                              Select
                            </Text>
                          </TouchableOpacity>
                        )}
                      </>
                    ) : (
                      <>
                        <TouchableOpacity
                          style={styles.primaryActionBtn}
                          activeOpacity={0.8}
                          onPress={() =>
                            item.conversationId
                              ? router.push({
                                  pathname: '/chat' as any,
                                  params: { conversationId: item.conversationId },
                                })
                              : router.push('/chat' as any)
                          }
                        >
                          <LinearGradient
                            colors={['#8B3DFF', '#6D28D9']}
                            style={styles.btnGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                          >
                            <Text style={styles.primaryBtnText}>Open Chat Room</Text>
                            <Ionicons name="arrow-forward" size={14} color="#FFFFFF" />
                          </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.secondaryActionBtn}
                          activeOpacity={0.7}
                          onPress={() => router.push('/search')}
                        >
                          <Text style={styles.secondaryBtnText}>View Opportunity</Text>
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>

        <BottomNavBar activeTab="Activity" />
        <SideMenuDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          activeScreen="Activity"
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
    position: 'relative',
  },
  headerBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  headerBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  summaryContainer: {
    margin: 16,
    padding: 16,
    backgroundColor: '#120E1E',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#241D35',
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryHeaderText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#A855F7',
    marginLeft: 6,
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricCard: {
    flex: 1,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  metricLabel: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 2,
    textAlign: 'center',
  },
  metricSub: {
    fontSize: 9,
    color: '#10B981',
    marginTop: 1,
  },
  filterSection: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#130F20',
    borderWidth: 1,
    borderColor: '#241D35',
    marginRight: 8,
  },
  activeFilterChip: {
    backgroundColor: '#8B3DFF',
    borderColor: '#A855F7',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  activeFilterChipText: {
    color: '#FFFFFF',
  },
  feedContainer: {
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: '#120E1E',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#241D35',
    padding: 16,
    marginBottom: 14,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  companyInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  companyLogo: {
    width: 36,
    height: 36,
    borderRadius: 8,
  },
  companyMeta: {
    marginLeft: 10,
    flex: 1,
  },
  companyName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  timeAgo: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 1,
  },
  badgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },
  badgePillText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 4,
  },
  cardDescription: {
    fontSize: 13,
    color: '#D1D5DB',
    lineHeight: 18,
    marginTop: 6,
  },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1A132C',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#2D2244',
  },
  amountLabel: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  amountValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#E5C158',
  },
  cardActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    gap: 10,
  },
  primaryActionBtn: {
    flex: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  btnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 6,
  },
  primaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  secondaryActionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#181226',
    borderWidth: 1,
    borderColor: '#2D2244',
  },
  secondaryBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 12,
  },
  emptyStateSub: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 4,
    maxWidth: 240,
  },
});
