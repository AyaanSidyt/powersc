import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = SCREEN_WIDTH * 0.82;

interface SideMenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeScreen?: string;
}

export const SideMenuDrawer: React.FC<SideMenuDrawerProps> = ({
  isOpen,
  onClose,
  activeScreen = 'Home',
}) => {
  const insets = useSafeAreaInsets();

  // eslint-disable-next-line react-hooks/refs
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  // eslint-disable-next-line react-hooks/refs
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isOpen) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -DRAWER_WIDTH,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const navigateTo = (path: string) => {
    onClose();
    if (path === '/') {
      router.replace('/');
    } else if (path === '/search') {
      router.replace('/search');
    } else if (path === '/profile') {
      router.push('/profile' as any);
    } else if (path === '/activity') {
      router.push('/activity' as any);
    } else if (path === '/messages') {
      router.push('/messages' as any);
    } else if (path === '/notifications') {
      router.push('/notifications' as any);
    } else if (path === '/settings') {
      router.push('/settings' as any);
    } else if (path === '/login') {
      router.push('/login');
    } else { router.push(path as any); }
  };

  const menuItems = [
    { id: 'home', label: 'Home', icon: 'home-outline', route: '/' },
    { id: 'search', label: 'Search & Explore', icon: 'search-outline', route: '/search' },
    { id: 'profile', label: 'My Profile', icon: 'person-outline', route: '/profile' },
    { id: 'activity', label: 'Activity Hub', icon: 'pulse-outline', route: '/activity' },
    { id: 'messages', label: 'Messages', icon: 'chatbubbles-outline', route: '/messages', badge: '5' },
    { id: 'notifications', label: 'Notifications', icon: 'notifications-outline', route: '/notifications', badge: '3' },
    { id: 'settings', label: 'Settings & Privacy', icon: 'settings-outline', route: '/settings' },
    { id: 'opportunities', label: 'Opportunities', icon: 'flash-outline', route: '/search' },
    { id: 'dealroom', label: 'Deal Room', icon: 'briefcase-outline', route: '/mvp' },
    { id: 'feed', label: 'Public Feed', icon: 'heart-outline', route: '/mvp?section=feed' },
    { id: 'distribution', label: 'Distribution', icon: 'cloud-upload-outline', route: '/mvp?section=distribution' },
    { id: 'verify', label: 'Verification', icon: 'shield-checkmark-outline', route: '/publisher-verification' },
    { id: 'login', label: 'Login / Sign Up', icon: 'person-circle-outline', route: '/login' },
    { id: 'help', label: 'Help & Support', icon: 'help-circle-outline', route: '/settings' },
  ];

  return (
    <Modal
      transparent
      visible={isOpen}
      onRequestClose={onClose}
      animationType="none"
    >
      <View style={styles.modalOverlay}>
        {/* Backdrop */}
        <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
          <Pressable style={styles.backdropPressable} onPress={onClose} />
        </Animated.View>

        {/* Sliding Panel */}
        <Animated.View
          style={[
            styles.drawerPanel,
            {
              paddingTop: Math.max(insets.top, 16),
              paddingBottom: Math.max(insets.bottom, 16),
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          {/* Drawer Header */}
          <View style={styles.drawerHeader}>
            <Image
              source={require('../../assets/images/logostraight.png')}
              style={styles.drawerLogo}
              resizeMode="contain"
            />
            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* User Profile Summary Card inside Drawer */}
          <View style={styles.profileCard}>
            <View style={styles.avatarContainer}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
                }}
                style={styles.avatarImage}
              />
            </View>
            <View style={styles.profileDetails}>
              <View style={styles.nameRow}>
                <Text style={styles.userName}>Anthony Miller Jr.</Text>
                <Ionicons name="checkmark-circle" size={15} color="#E5C158" />
              </View>
              <Text style={styles.userTitle}>Verified Creator</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Menu Items List */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.menuScroll}
          >
            {menuItems.map((item) => {
              const isActive =
                (item.route === '/' && activeScreen === 'Home') ||
                (item.route === '/search' && activeScreen === 'Search') ||
                (item.route === '/profile' && activeScreen === 'Profile') ||
                (item.route === '/activity' && activeScreen === 'Activity') ||
                (item.route === '/messages' && activeScreen === 'Messages') ||
                (item.route === '/notifications' && activeScreen === 'Notifications') ||
                (item.route === '/settings' && activeScreen === 'Settings');

              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.menuItem, isActive && styles.activeMenuItem]}
                  activeOpacity={0.7}
                  onPress={() => item.route && navigateTo(item.route)}
                >
                  <Ionicons
                    name={item.icon as any}
                    size={22}
                    color={isActive ? '#A855F7' : '#9CA3AF'}
                  />
                  <Text
                    style={[
                      styles.menuText,
                      isActive && styles.activeMenuText,
                    ]}
                  >
                    {item.label}
                  </Text>
                  {item.badge && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{item.badge}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity style={styles.logoutButton} activeOpacity={0.7}>
              <Ionicons name="log-out-outline" size={22} color="#EF4444" />
              <Text style={styles.logoutText}>Log Out</Text>
            </TouchableOpacity>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },
  backdropPressable: {
    flex: 1,
  },
  drawerPanel: {
    width: DRAWER_WIDTH,
    height: '100%',
    backgroundColor: '#0A0713',
    borderRightWidth: 1,
    borderRightColor: '#241D35',
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  drawerLogo: {
    width: 170,
    height: 42,
  },
  closeButton: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: '#181226',
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#130F20',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#241D35',
    padding: 12,
    marginVertical: 12,
  },
  avatarContainer: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    borderColor: '#E5C158',
    padding: 2,
  },
  avatarImage: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  profileDetails: {
    marginLeft: 12,
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginRight: 4,
  },
  userTitle: {
    fontSize: 12,
    color: '#A855F7',
    fontWeight: '600',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#1F182E',
    marginVertical: 4,
  },
  menuScroll: {
    paddingVertical: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 4,
  },
  activeMenuItem: {
    backgroundColor: '#1A112C',
  },
  menuText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#9CA3AF',
    marginLeft: 14,
    flex: 1,
  },
  activeMenuText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  badge: {
    backgroundColor: '#8B3DFF',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#1F182E',
  },
  logoutText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EF4444',
    marginLeft: 14,
  },
});
