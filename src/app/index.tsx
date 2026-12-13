import React, { useState } from 'react';
import {
  Image,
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
import { useAuth } from '../context/AuthContext';

export default function HomeScreen() {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState('Home');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Dynamic user details with elegant defaults
  const displayName = profile?.displayName || profile?.businessName || 'Anthony Miller Jr.';
  const subtitle =
    user?.role === 'publisher'
      ? `${profile?.industry || 'Publisher'} • Verified Partner`
      : profile?.categories?.length
      ? profile.categories.join(' | ')
      : 'Creator | Writer | Artist';
  const avatarUrl =
    profile?.avatarUrl ||
    profile?.logoUrl ||
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400';

  const stats = profile?.stats || {
    opportunitiesApplied: 37,
    inProgress: 12,
    completed: 8,
  };

  // Grid item data using exact icon paths from assets/images/icons
  const gridItems = [
    {
      id: 'opportunities',
      title: 'Opportunities',
      icon: require('../../assets/images/icons/opportunities.png'),
      route: '/search',
    },
    {
      id: 'dealroom',
      title: 'Deal Room',
      icon: require('../../assets/images/icons/dealroom.png'),
      route: '/activity',
    },
    {
      id: 'powertime',
      title: 'POWERTIME',
      icon: require('../../assets/images/icons/powertime.png'),
      route: '/search',
    },
    {
      id: 'connections',
      title: 'Connections',
      icon: require('../../assets/images/icons/connections.png'),
      route: '/search',
    },
    {
      id: 'messages',
      title: 'Messages',
      icon: require('../../assets/images/icons/messeges.png'),
      badge: '2',
      route: '/messages',
    },
    {
      id: 'notifications',
      title: 'Notifications',
      icon: require('../../assets/images/icons/notifications.png'),
      badge: '3',
      route: '/notifications',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        {/* Top Header Bar */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.7}
            onPress={() => setIsDrawerOpen(true)}
          >
            <Ionicons name="menu-outline" size={28} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Increased Logo Size in Top Bar */}
          <View style={styles.logoContainer}>
            <Image
              source={require('../../assets/images/logostraight.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          {/* Notification Bell with Badge */}
          <TouchableOpacity
            style={styles.iconButton}
            activeOpacity={0.7}
            onPress={() => router.push('/notifications')}
          >
            <Ionicons name="notifications-outline" size={24} color="#FFFFFF" />
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>3</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Scrollable Main Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Subtitle / Tagline Banner */}
          <Text style={styles.tagline}>
            FINALLY A PLACE WHERE YOUR TALENT IS TAKEN SERIOUSLY AND CONNECTED TO THE SOURCE.
          </Text>

          {/* Creator Profile Card */}
          <TouchableOpacity
            style={styles.profileRow}
            activeOpacity={0.85}
            onPress={() => router.push('/profile')}
          >
            <View style={styles.avatarBorder}>
              <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
            </View>

            <View style={styles.profileInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.profileName}>{displayName}</Text>
                <Ionicons
                  name="checkmark-circle"
                  size={16}
                  color="#E5C158"
                  style={styles.verifiedCheck}
                />
              </View>
              <Text style={styles.verifiedTitle}>
                {user?.role === 'publisher' ? 'Verified Publisher' : 'Verified Creator'}
              </Text>
              <Text style={styles.creatorSubtitle}>{subtitle}</Text>
            </View>

            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </TouchableOpacity>

          {/* Profile Strength Card */}
          <View style={styles.strengthCard}>
            <View style={styles.strengthHeaderRow}>
              <View style={styles.strengthTextCol}>
                <Text style={styles.strengthLabel}>PROFILE STRENGTH</Text>
                <Text style={styles.strengthPercentage}>100%</Text>
                {/* Progress Bar */}
                <View style={styles.progressBarTrack}>
                  <View style={styles.progressBarFill} />
                </View>
              </View>

              {/* Shield Icon Asset */}
              <Image
                source={require('../../assets/images/shield.png')}
                style={styles.shieldImage}
                resizeMode="contain"
              />
            </View>

            {/* Subtle Divider */}
            <View style={styles.cardDivider} />

            {/* Stats Row */}
            <View style={styles.statsRow}>
              <View style={styles.statCol}>
                <Text style={styles.statNumber}>{stats.opportunitiesApplied}</Text>
                <Text style={styles.statLabel}>Opportunities</Text>
              </View>

              <View style={[styles.statCol, styles.statColBorder]}>
                <Text style={styles.statNumber}>{stats.inProgress}</Text>
                <Text style={styles.statLabel}>In Progress</Text>
              </View>

              <View style={styles.statCol}>
                <Text style={styles.statNumber}>{stats.completed}</Text>
                <Text style={styles.statLabel}>Completed</Text>
              </View>
            </View>
          </View>

          {/* Explore Powerseen Section */}
          <View style={styles.exploreSection}>
            <Text style={styles.sectionTitle}>EXPLORE POWERSEEN</Text>

            <View style={styles.gridContainer}>
              {gridItems.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.gridCard}
                  activeOpacity={0.8}
                  onPress={() => item.route && router.push(item.route as any)}
                >
                  <Image
                    source={item.icon}
                    style={styles.gridIcon}
                    resizeMode="contain"
                  />
                  <Text style={styles.gridTitle}>{item.title}</Text>

                  {item.badge && (
                    <View style={styles.gridBadge}>
                      <Text style={styles.gridBadgeText}>{item.badge}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Upgrade Banner */}
          <TouchableOpacity activeOpacity={0.9} onPress={() => router.push('/settings')}>
            <LinearGradient
              colors={['#24123E', '#0E0919']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.upgradeBanner}
            >
              <View style={styles.upgradeContent}>
                <View style={styles.upgradeTitleRow}>
                  <Image
                    source={require('../../assets/images/crown.png')}
                    style={styles.crownImage}
                    resizeMode="contain"
                  />
                  <Text style={styles.upgradeTitle}>
                    Upgrade to Power Creator Elite
                  </Text>
                </View>
                <Text style={styles.upgradeSubtitle}>
                  Unlock advanced tools, priority visibility, and more exclusive opportunities.
                </Text>
              </View>

              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>

        {/* Separated Bottom NavBar Component */}
        <BottomNavBar activeTab={activeTab} onTabPress={setActiveTab} />

        {/* Slide-out Left Drawer */}
        <SideMenuDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          activeScreen="Home"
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
    paddingVertical: 10,
    backgroundColor: '#07050A',
  },
  iconButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  logoContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 210,
    height: 46,
  },
  headerBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#8B3DFF',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#07050A',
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
    paddingBottom: 20,
  },
  tagline: {
    color: '#E5C158',
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.6,
    lineHeight: 14,
    marginVertical: 10,
    paddingHorizontal: 24,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginVertical: 12,
  },
  avatarBorder: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1.5,
    borderColor: '#E5C158',
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#1E172B',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 14,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  verifiedCheck: {
    marginLeft: 6,
  },
  verifiedTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#A855F7',
    marginTop: 2,
  },
  creatorSubtitle: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  strengthCard: {
    backgroundColor: '#110D1D',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#231C33',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 10,
  },
  strengthHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  strengthTextCol: {
    flex: 1,
    marginRight: 12,
  },
  strengthLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8E8C9A',
    letterSpacing: 0.8,
  },
  strengthPercentage: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginVertical: 4,
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: '#221B31',
    borderRadius: 3,
    width: '100%',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#9333EA',
    borderRadius: 3,
    width: '100%',
  },
  shieldImage: {
    width: 54,
    height: 54,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#1F182E',
    marginVertical: 14,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
  },
  statColBorder: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#1F182E',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 11,
    color: '#8E8C9A',
    marginTop: 2,
  },
  exploreSection: {
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8E8C9A',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridCard: {
    width: '31.5%',
    height: 96,
    backgroundColor: '#130F20',
    borderWidth: 1,
    borderColor: '#241D35',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    padding: 6,
    position: 'relative',
  },
  gridIcon: {
    width: 44,
    height: 44,
  },
  gridTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 6,
    textAlign: 'center',
  },
  gridBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#8B3DFF',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  gridBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  upgradeBanner: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#3B2562',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  upgradeContent: {
    flex: 1,
    marginRight: 10,
  },
  upgradeTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  crownImage: {
    width: 24,
    height: 24,
    marginRight: 8,
  },
  upgradeTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#E5C158',
  },
  upgradeSubtitle: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 6,
    lineHeight: 17,
  },
});
