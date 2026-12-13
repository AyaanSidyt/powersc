import React, { useState, useEffect } from 'react';
import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { BottomNavBar } from '../components/BottomNavBar';
import { SideMenuDrawer } from '../components/SideMenuDrawer';
import { apiRequest } from '../services/apiClient';

export default function NotificationsScreen() {
  const [activeTab, setActiveTab] = useState('All');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [liveNotifs, setLiveNotifs] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = async () => {
    try {
      const data = await apiRequest('/notifications');
      if (Array.isArray(data)) {
        setLiveNotifs(data);
      }
    } catch {
      // Fallback to static items
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchNotifications();
  };

  const handleMarkAllRead = async () => {
    try {
      await apiRequest('/notifications/read-all', { method: 'POST' });
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
      setLiveNotifs((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {}
  };

  const [notifications, setNotifications] = useState([
    {
      id: 'n1',
      category: 'Deals',
      unread: true,
      title: 'New Contract Offer Received',
      body: 'Def Jam Recordings issued a $12,500 synchronization offer for "Midnight Velvet".',
      time: '10m ago',
      icon: 'document-text',
      iconColor: '#10B981',
      logo: require('../../assets/images/defjam_logo.png'),
      actionText: 'Review Contract',
      route: '/chat',
    },
    {
      id: 'n2',
      category: 'Messages',
      unread: true,
      title: 'Message from Marcus Vance',
      body: '"Loved the stems! Let\'s schedule a call tomorrow morning to finalize contract details."',
      time: '1h ago',
      icon: 'chatbubbles',
      iconColor: '#A855F7',
      logo: require('../../assets/images/defjam_logo.png'),
      actionText: 'Reply in Chat',
      route: '/chat',
    },
    {
      id: 'n3',
      category: 'Deals',
      unread: true,
      title: 'New Opportunity Call Posted',
      body: 'Netflix Original Series is seeking short film soundtracks with budgets up to $18,000.',
      time: '3h ago',
      icon: 'flash',
      iconColor: '#E5C158',
      logo: require('../../assets/images/netflix_logo.png'),
      actionText: 'Pitch Track',
      route: '/search',
    },
    {
      id: 'n4',
      category: 'System',
      unread: false,
      title: 'Verified Creator Badge Status',
      body: 'Your Pro Executive Creator status has been verified for the current calendar quarter.',
      time: '1d ago',
      icon: 'checkmark-circle',
      iconColor: '#38BDF8',
      logo: null,
      actionText: 'View Badge',
      route: '/profile',
    },
  ]);

  const displayedNotifs = liveNotifs.length > 0
    ? liveNotifs.map((n) => ({
        id: n.id,
        category: n.category === 'messages' ? 'Messages' : 'Deals',
        unread: !n.isRead,
        title: n.title,
        body: n.body,
        time: n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent',
        icon: n.category === 'messages' ? 'chatbubbles' : 'document-text',
        iconColor: n.category === 'messages' ? '#A855F7' : '#10B981',
        logo: require('../../assets/images/netflix_logo.png'),
        actionText: n.category === 'messages' ? 'Reply in Chat' : 'View Details',
        route: n.category === 'messages' ? '/chat' : '/activity',
      }))
    : [];

  const markAllAsRead = () => {
    handleMarkAllRead();
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
    setLiveNotifs((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const filtered =
    activeTab === 'All'
      ? displayedNotifs
      : displayedNotifs.filter((n) => n.category === activeTab);

  const unreadCount = displayedNotifs.filter((n) => n.unread).length;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        {/* Header Bar */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.7}
            onPress={() => setIsDrawerOpen(true)}
          >
            <Ionicons name="menu-outline" size={28} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Notifications</Text>

          {unreadCount > 0 ? (
            <TouchableOpacity activeOpacity={0.7} onPress={markAllAsRead}>
              <Text style={styles.markReadText}>Mark read</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ width: 40 }} />
          )}
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Unread Notice Banner */}
          {unreadCount > 0 && (
            <View style={styles.unreadBanner}>
              <Ionicons name="notifications-circle" size={22} color="#A855F7" />
              <Text style={styles.unreadBannerText}>
                You have {unreadCount} unread notification{unreadCount > 1 ? 's' : ''}
              </Text>
            </View>
          )}

          {/* Filter Tabs */}
          <View style={styles.tabBar}>
            {['All', 'Deals', 'Messages', 'System'].map((tab) => {
              const isActive = activeTab === tab;
              return (
                <TouchableOpacity
                  key={tab}
                  style={[styles.tabChip, isActive && styles.activeTabChip]}
                  activeOpacity={0.7}
                  onPress={() => setActiveTab(tab)}
                >
                  <Text style={[styles.tabChipText, isActive && styles.activeTabChipText]}>
                    {tab}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Notification Cards */}
          <View style={styles.listContainer}>
            {filtered.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="notifications-off-outline" size={42} color="#4B5563" />
                <Text style={styles.emptyText}>No notifications in {activeTab}</Text>
              </View>
            ) : (
              filtered.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.notifCard, item.unread && styles.unreadNotifCard]}
                  activeOpacity={0.85}
                  onPress={() => {
                    markAsRead(item.id);
                    if (item.route) router.push(item.route as any);
                  }}
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.iconLogoWrapper}>
                      {item.logo ? (
                        <Image source={item.logo} style={styles.cardLogo} resizeMode="contain" />
                      ) : (
                        <View
                          style={[
                            styles.cardIconBg,
                            { backgroundColor: `${item.iconColor}20` },
                          ]}
                        >
                          <Ionicons name={item.icon as any} size={18} color={item.iconColor} />
                        </View>
                      )}
                    </View>

                    <View style={styles.notifTitleBox}>
                      <View style={styles.titleRow}>
                        <Text style={styles.notifTitle}>{item.title}</Text>
                        {item.unread && <View style={styles.unreadDot} />}
                      </View>
                      <Text style={styles.notifTime}>{item.time}</Text>
                    </View>
                  </View>

                  <Text style={styles.notifBody}>{item.body}</Text>

                  {item.actionText && (
                    <View style={styles.actionRow}>
                      <TouchableOpacity
                        style={styles.cardActionBtn}
                        activeOpacity={0.7}
                        onPress={() => {
                          markAsRead(item.id);
                          if (item.route) router.push(item.route as any);
                        }}
                      >
                        <Text style={styles.cardActionText}>{item.actionText}</Text>
                        <Ionicons name="chevron-forward" size={14} color="#A855F7" />
                      </TouchableOpacity>
                    </View>
                  )}
                </TouchableOpacity>
              ))
            )}
          </View>
        </ScrollView>

        <BottomNavBar activeTab="Profile" />
        <SideMenuDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          activeScreen="Notifications"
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
  markReadText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#A855F7',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  unreadBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A112C',
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#3B2666',
    gap: 8,
  },
  unreadBannerText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#E9D5FF',
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 14,
    gap: 8,
  },
  tabChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#130F20',
    borderWidth: 1,
    borderColor: '#241D35',
  },
  activeTabChip: {
    backgroundColor: '#8B3DFF',
    borderColor: '#A855F7',
  },
  tabChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  activeTabChipText: {
    color: '#FFFFFF',
  },
  listContainer: {
    paddingHorizontal: 16,
    marginTop: 14,
  },
  notifCard: {
    backgroundColor: '#120E1E',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#241D35',
    padding: 14,
    marginBottom: 10,
  },
  unreadNotifCard: {
    backgroundColor: '#171128',
    borderColor: '#3B2960',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconLogoWrapper: {
    marginRight: 10,
  },
  cardLogo: {
    width: 34,
    height: 34,
    borderRadius: 8,
  },
  cardIconBg: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifTitleBox: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EC4899',
    marginLeft: 6,
  },
  notifTime: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  notifBody: {
    fontSize: 13,
    color: '#D1D5DB',
    lineHeight: 18,
    marginTop: 8,
  },
  actionRow: {
    marginTop: 10,
    alignItems: 'flex-start',
  },
  cardActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1F1735',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#3B2960',
    gap: 4,
  },
  cardActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#A855F7',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 10,
  },
});
