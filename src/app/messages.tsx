import React, { useState, useEffect } from 'react';
import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { BottomNavBar } from '../components/BottomNavBar';
import { SideMenuDrawer } from '../components/SideMenuDrawer';
import { apiRequest } from '../services/apiClient';

export default function MessagesScreen() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [liveConversations, setLiveConversations] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchConversations = async () => {
    try {
      const data = await apiRequest('/conversations');
      if (Array.isArray(data)) {
        setLiveConversations(data);
      }
    } catch {
      // Fallback to static mock items
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchConversations();
  };

  const onlineUsers = [
    {
      id: 'u1',
      name: 'Marcus V.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300',
    },
    {
      id: 'u2',
      name: 'Elena R.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300',
    },
    {
      id: 'u3',
      name: 'Damon T.',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300',
    },
    {
      id: 'u4',
      name: 'Chloe B.',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300',
    },
  ];

  const defaultConversations = [
    {
      id: 'c1',
      name: 'Marcus Vance',
      role: 'Senior A&R • Def Jam',
      verified: true,
      lastMessage: "We loved the demo! Let's talk licensing details for the $12.5k track contract...",
      time: '10m ago',
      unread: 2,
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300',
      dealBadge: '$12.5k Contract',
    },
    {
      id: 'c2',
      name: 'Elena Rostova',
      role: 'Music Supervisor • Netflix',
      verified: true,
      lastMessage: 'Contracts have been signed for Season 2 dramatic score. Great work!',
      time: '2h ago',
      unread: 0,
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300',
      dealBadge: '$18k License',
    },
  ];

  const activeConversations =
    liveConversations.length > 0
      ? liveConversations.map((c) => ({
          id: c.id,
          name: c.recipient?.displayName || 'Industry Partner',
          role: `${c.opportunityTitle || 'Opportunity Partner'}`,
          verified: true,
          lastMessage: c.lastMessage?.text || 'Conversation opened',
          time: c.lastMessage?.sentAt ? new Date(c.lastMessage.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent',
          unread: c.unreadCount || 0,
          avatar: c.recipient?.avatarUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300',
          dealBadge: 'Active Pitch',
        }))
      : [];

  const filtered = activeConversations.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.7}
            onPress={() => setIsDrawerOpen(true)}
          >
            <Ionicons name="menu-outline" size={28} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Messages</Text>

          <TouchableOpacity style={styles.iconButton} activeOpacity={0.7}>
            <Ionicons name="create-outline" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Search Bar */}
          <View style={styles.searchBarContainer}>
            <Ionicons name="search-outline" size={20} color="#9CA3AF" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search messages or contacts..."
              placeholderTextColor="#6B7280"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color="#6B7280" />
              </TouchableOpacity>
            )}
          </View>

          {/* Active Online Strip */}
          <View style={styles.onlineSection}>
            <Text style={styles.sectionHeader}>ONLINE EXECUTIVE NETWORK</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.onlineScroll}>
              {onlineUsers.map((user) => (
                <TouchableOpacity
                  key={user.id}
                  style={styles.onlineUserItem}
                  activeOpacity={0.7}
                  onPress={() => router.push('/chat' as any)}
                >
                  <View style={styles.onlineAvatarWrapper}>
                    <Image source={{ uri: user.avatar }} style={styles.onlineAvatar} />
                    <View style={styles.onlineIndicator} />
                  </View>
                  <Text style={styles.onlineUserName} numberOfLines={1}>
                    {user.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Conversations List */}
          <View style={styles.conversationsList}>
            <Text style={styles.sectionHeader}>CONVERSATIONS</Text>

            {filtered.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="chatbubbles-outline" size={42} color="#4B5563" />
                <Text style={styles.emptyText}>No messages found</Text>
              </View>
            ) : (
              filtered.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.conversationCard}
                  activeOpacity={0.8}
                  onPress={() =>
                    router.push({
                      pathname: '/chat' as any,
                      params: { conversationId: item.id },
                    })
                  }
                >
                  <View style={styles.avatarWrapper}>
                    <Image source={{ uri: item.avatar }} style={styles.avatar} />
                    {item.verified && (
                      <View style={styles.verifiedBadge}>
                        <Ionicons name="checkmark-circle" size={14} color="#E5C158" />
                      </View>
                    )}
                  </View>

                  <View style={styles.contentContainer}>
                    <View style={styles.topRow}>
                      <Text style={styles.contactName}>{item.name}</Text>
                      <Text style={styles.timeText}>{item.time}</Text>
                    </View>

                    <Text style={styles.roleText}>{item.role}</Text>

                    <Text style={styles.lastMessage} numberOfLines={1}>
                      {item.lastMessage}
                    </Text>

                    {item.dealBadge && (
                      <View style={styles.dealBadgePill}>
                        <Ionicons name="briefcase-outline" size={11} color="#10B981" />
                        <Text style={styles.dealBadgeText}>{item.dealBadge}</Text>
                      </View>
                    )}
                  </View>

                  {item.unread > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadText}>{item.unread}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))
            )}
          </View>
        </ScrollView>

        <BottomNavBar activeTab="Activity" />
        <SideMenuDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          activeScreen="Messages"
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
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#120E1E',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#241D35',
    marginHorizontal: 16,
    marginTop: 14,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    marginLeft: 8,
  },
  onlineSection: {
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
  onlineScroll: {
    flexDirection: 'row',
  },
  onlineUserItem: {
    alignItems: 'center',
    marginRight: 16,
  },
  onlineAvatarWrapper: {
    position: 'relative',
  },
  onlineAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#8B3DFF',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#07050A',
  },
  onlineUserName: {
    fontSize: 11,
    color: '#D1D5DB',
    marginTop: 4,
    fontWeight: '500',
  },
  conversationsList: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  conversationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#120E1E',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#241D35',
    padding: 12,
    marginBottom: 10,
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: '#07050A',
    borderRadius: 8,
  },
  contentContainer: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  contactName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  timeText: {
    fontSize: 11,
    color: '#6B7280',
  },
  roleText: {
    fontSize: 11,
    color: '#A855F7',
    fontWeight: '600',
    marginTop: 1,
  },
  lastMessage: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 4,
  },
  dealBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginTop: 6,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.4)',
    gap: 4,
  },
  dealBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#10B981',
  },
  unreadBadge: {
    backgroundColor: '#8B3DFF',
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
    paddingHorizontal: 6,
  },
  unreadText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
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
