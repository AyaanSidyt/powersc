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

export default function ProfileScreen() {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState('Overview');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [playingTrackId, setPlayingTrackId] = useState<string | null>('track-1');

  const displayName = profile?.displayName || profile?.businessName || 'Anthony Miller Jr.';
  const userHandle = `@${profile?.username || 'anthonymiller'} • ${user?.role === 'publisher' ? 'Verified Publisher' : 'Verified Producer'}`;
  const userBio = profile?.bio || profile?.description || 'Executive Sound Designer & Platinum Music Producer. Crafting sonic landscapes for film, brands & top charting artists.';
  const avatarUrl = profile?.avatarUrl || profile?.logoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500';
  const location = `${profile?.city || 'Los Angeles'}, ${profile?.country || 'CA'}`;

  const tabs = ['Overview', 'Portfolio & Audio', 'Activity Feed', 'Reviews'];

  const stats = [
    { label: 'Rating', value: '4.9 ★', sub: '128 reviews' },
    { label: 'Deals Done', value: '24', sub: '$140k+ total' },
    { label: 'Followers', value: '18.4K', sub: 'Industry pros' },
    { label: 'Pitches', value: '1,240', sub: '92% approval' },
  ];

  const audioTracks = [
    {
      id: 'track-1',
      title: 'Midnight Velvet - Cinematic R&B Stems',
      genre: 'R&B / Soul',
      duration: '3:42',
      plays: '14.2K',
      bpm: '94 BPM',
      key: 'C Minor',
    },
    {
      id: 'track-2',
      title: 'Hyperdrive Urban Beat - Commercial Cut',
      genre: 'Hip Hop / Trap',
      duration: '2:15',
      plays: '9.8K',
      bpm: '130 BPM',
      key: 'F# Minor',
    },
    {
      id: 'track-3',
      title: 'Atmospheric Film Score Main Theme',
      genre: 'Orchestral / Film',
      duration: '4:10',
      plays: '22.1K',
      bpm: '78 BPM',
      key: 'A Major',
    },
  ];

  const badges = [
    { name: 'Grammy Nominated', icon: 'trophy', color: '#E5C158' },
    { name: 'Verified Executive', icon: 'checkmark-circle', color: '#A855F7' },
    { name: 'Top 1% Creator', icon: 'star', color: '#38BDF8' },
    { name: 'Def Jam Partner', icon: 'briefcase', color: '#F43F5E' },
  ];

  const reviews = [
    {
      id: 'r1',
      author: 'Marcus Vance',
      role: 'Senior A&R at Def Jam',
      rating: 5,
      comment:
        'Anthony delivers flawless mixes on record speed. The stems for our summer campaign were industry-grade and exceeded expectations.',
      date: '2 weeks ago',
    },
    {
      id: 'r2',
      author: 'Elena Rostova',
      role: 'Music Supervisor, Netflix',
      rating: 5,
      comment:
        'Outstanding composition work on our dramatic series soundtrack. Professional, communicative, and extremely talented.',
      date: '1 month ago',
    },
  ];

  const activityItems = [
    {
      id: 'a1',
      type: 'deal',
      title: 'Signed $12,500 Licensing Deal with Def Jam Recordings',
      time: '3 days ago',
      icon: 'document-text',
      color: '#10B981',
    },
    {
      id: 'a2',
      type: 'pitch',
      title: 'Submitted 3 Track Stems to Sprite Summer Campaign',
      time: '1 week ago',
      icon: 'send',
      color: '#A855F7',
    },
    {
      id: 'a3',
      type: 'badge',
      title: 'Earned "Top Verified Producer" Badge on Powerscreen',
      time: '2 weeks ago',
      icon: 'award',
      color: '#E5C158',
    },
  ];

  const togglePlayTrack = (trackId: string) => {
    if (playingTrackId === trackId) {
      setPlayingTrackId(null);
    } else {
      setPlayingTrackId(trackId);
    }
  };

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

          <Text style={styles.headerTitle}>Creator Profile</Text>

          <View style={styles.headerRightActions}>
            <TouchableOpacity
              style={styles.iconButton}
              activeOpacity={0.7}
              onPress={() => router.push('/settings' as any)}
            >
              <Ionicons name="settings-outline" size={22} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconButton, { marginLeft: 8 }]}
              activeOpacity={0.7}
              onPress={() => router.push('/notifications' as any)}
            >
              <Ionicons name="notifications-outline" size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Banner & Cover Photo */}
          <View style={styles.coverContainer}>
            <Image
              source={require('../../assets/images/streaming_bg.png')}
              style={styles.coverImage}
            />
            <LinearGradient
              colors={['transparent', '#07050A']}
              style={styles.coverGradient}
            />
            <View style={styles.bannerBadge}>
              <Ionicons name="sparkles" size={14} color="#E5C158" />
              <Text style={styles.bannerBadgeText}>Pro Executive Pass</Text>
            </View>
          </View>

          {/* Profile Card Header */}
          <View style={styles.profileHeaderSection}>
            <View style={styles.avatarWrapper}>
              <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
              <View style={styles.verifiedBadgeContainer}>
                <Ionicons name="checkmark-circle" size={22} color="#E5C158" />
              </View>
            </View>

            <View style={styles.userInfoContainer}>
              <View style={styles.nameRow}>
                <Text style={styles.userName}>{displayName}</Text>
              </View>
              <Text style={styles.userHandle}>{userHandle}</Text>
              <Text style={styles.userBio}>{userBio}</Text>

              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={14} color="#9CA3AF" />
                <Text style={styles.locationText}>{location}</Text>
                <View style={styles.dotSeparator} />
                <Ionicons name="link-outline" size={14} color="#9CA3AF" />
                <Text style={styles.linkText}>pos.direct/talent</Text>
              </View>
            </View>

            {/* Quick Action Buttons */}
            <View style={styles.actionButtonsRow}>
              <TouchableOpacity
                style={styles.primaryActionButton}
                activeOpacity={0.8}
                onPress={() => router.push('/chat' as any)}
              >
                <LinearGradient
                  colors={['#8B3DFF', '#6D28D9']}
                  style={styles.gradientButtonFill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Ionicons name="chatbubbles-outline" size={18} color="#FFFFFF" />
                  <Text style={styles.primaryButtonText}>Message / Pitch</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryActionButton}
                activeOpacity={0.8}
                onPress={() => router.push('/settings' as any)}
              >
                <Ionicons name="create-outline" size={18} color="#FFFFFF" />
                <Text style={styles.secondaryButtonText}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.iconActionButton} activeOpacity={0.8}>
                <Ionicons name="share-outline" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Key Performance Stats Grid */}
            <View style={styles.statsContainer}>
              {stats.map((item, idx) => (
                <View key={idx} style={styles.statBox}>
                  <Text style={styles.statValue}>{item.value}</Text>
                  <Text style={styles.statLabel}>{item.label}</Text>
                  <Text style={styles.statSub}>{item.sub}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Navigation Category Tabs */}
          <View style={styles.tabsContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {tabs.map((tab) => {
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
                    {isActive && <View style={styles.activeTabIndicator} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Tab Content Sections */}
          {activeTab === 'Overview' && (
            <View style={styles.tabSectionContainer}>
              {/* Badges & Certifications */}
              <Text style={styles.sectionTitle}>Verified Industry Credentials</Text>
              <View style={styles.badgesGrid}>
                {badges.map((b, i) => (
                  <View key={i} style={styles.badgeItem}>
                    <View style={[styles.badgeIconBg, { backgroundColor: `${b.color}20` }]}>
                      <Ionicons name={b.icon as any} size={20} color={b.color} />
                    </View>
                    <Text style={styles.badgeName}>{b.name}</Text>
                  </View>
                ))}
              </View>

              {/* Skills & Expertise */}
              <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Core Expertise</Text>
              <View style={styles.skillsWrap}>
                {[
                  'Audio Mixing',
                  'Sound Design',
                  'Film Score Composition',
                  'Vocal Production',
                  'Dolby Atmos',
                  'Sync Licensing',
                  'Mastering',
                ].map((skill, idx) => (
                  <View key={idx} style={styles.skillTag}>
                    <Text style={styles.skillTagText}>{skill}</Text>
                  </View>
                ))}
              </View>

              {/* Top Studio Partners */}
              <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Key Brand & Label Partners</Text>
              <View style={styles.partnersRow}>
                <Image
                  source={require('../../assets/images/defjam_logo.png')}
                  style={styles.partnerLogo}
                  resizeMode="contain"
                />
                <Image
                  source={require('../../assets/images/atlantic_logo.png')}
                  style={styles.partnerLogo}
                  resizeMode="contain"
                />
                <Image
                  source={require('../../assets/images/netflix_logo.png')}
                  style={styles.partnerLogo}
                  resizeMode="contain"
                />
                <Image
                  source={require('../../assets/images/sprite_logo.png')}
                  style={styles.partnerLogo}
                  resizeMode="contain"
                />
              </View>
            </View>
          )}

          {activeTab === 'Portfolio & Audio' && (
            <View style={styles.tabSectionContainer}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Featured Audio Demos</Text>
                <TouchableOpacity style={styles.uploadLink}>
                  <Ionicons name="cloud-upload-outline" size={16} color="#A855F7" />
                  <Text style={styles.uploadLinkText}>Upload New Track</Text>
                </TouchableOpacity>
              </View>

              {audioTracks.map((track) => {
                const isPlaying = playingTrackId === track.id;
                return (
                  <View key={track.id} style={styles.trackCard}>
                    <View style={styles.trackTopRow}>
                      <TouchableOpacity
                        style={[styles.playCircle, isPlaying && styles.playCircleActive]}
                        activeOpacity={0.8}
                        onPress={() => togglePlayTrack(track.id)}
                      >
                        <Ionicons
                          name={isPlaying ? 'pause' : 'play'}
                          size={22}
                          color="#FFFFFF"
                        />
                      </TouchableOpacity>

                      <View style={styles.trackInfo}>
                        <Text style={styles.trackTitle}>{track.title}</Text>
                        <View style={styles.trackMetaRow}>
                          <Text style={styles.trackGenre}>{track.genre}</Text>
                          <Text style={styles.trackDot}>•</Text>
                          <Text style={styles.trackSub}>{track.bpm}</Text>
                          <Text style={styles.trackDot}>•</Text>
                          <Text style={styles.trackSub}>{track.key}</Text>
                        </View>
                      </View>

                      <TouchableOpacity style={styles.trackPitchBtn} activeOpacity={0.7}>
                        <Text style={styles.trackPitchBtnText}>Pitch</Text>
                      </TouchableOpacity>
                    </View>

                    {/* Waveform graphic visualization */}
                    <View style={styles.waveformContainer}>
                      {[30, 45, 80, 60, 40, 95, 100, 70, 50, 85, 60, 40, 75, 90, 65, 45, 80, 55, 35, 60, 85, 95, 70, 40, 60, 75, 50].map((h, i) => (
                        <View
                          key={i}
                          style={[
                            styles.waveBar,
                            {
                              height: `${h}%`,
                              backgroundColor: isPlaying && i < 12 ? '#A855F7' : '#2A203C',
                            },
                          ]}
                        />
                      ))}
                    </View>

                    <View style={styles.trackFooter}>
                      <Text style={styles.trackTime}>{isPlaying ? '1:12 / ' + track.duration : track.duration}</Text>
                      <View style={styles.playsCountRow}>
                        <Ionicons name="play-outline" size={14} color="#9CA3AF" />
                        <Text style={styles.playsCountText}>{track.plays} Listens</Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {activeTab === 'Activity Feed' && (
            <View style={styles.tabSectionContainer}>
              <Text style={styles.sectionTitle}>Recent Profile Activity</Text>
              {activityItems.map((act) => (
                <View key={act.id} style={styles.activityItemCard}>
                  <View style={[styles.actIconContainer, { backgroundColor: `${act.color}1E` }]}>
                    <Ionicons name={act.icon as any} size={20} color={act.color} />
                  </View>
                  <View style={styles.actDetails}>
                    <Text style={styles.actTitle}>{act.title}</Text>
                    <Text style={styles.actTime}>{act.time}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {activeTab === 'Reviews' && (
            <View style={styles.tabSectionContainer}>
              <Text style={styles.sectionTitle}>Executive Endorsements</Text>
              {reviews.map((r) => (
                <View key={r.id} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <View>
                      <Text style={styles.reviewerName}>{r.author}</Text>
                      <Text style={styles.reviewerRole}>{r.role}</Text>
                    </View>
                    <View style={styles.starsRow}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Ionicons key={s} name="star" size={14} color="#E5C158" />
                      ))}
                    </View>
                  </View>
                  <Text style={styles.reviewComment}>{r.comment}</Text>
                  <Text style={styles.reviewDate}>{r.date}</Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        <BottomNavBar activeTab={activeTab === 'Overview' ? 'Profile' : 'Profile'} />
        <SideMenuDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          activeScreen="Profile"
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
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  coverContainer: {
    height: 140,
    width: '100%',
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  coverGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 90,
  },
  bannerBadge: {
    position: 'absolute',
    top: 12,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 10, 30, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5C15860',
  },
  bannerBadgeText: {
    color: '#E5C158',
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
  },
  profileHeaderSection: {
    paddingHorizontal: 16,
    marginTop: -45,
  },
  avatarWrapper: {
    position: 'relative',
    width: 86,
    height: 86,
  },
  avatarImage: {
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 3,
    borderColor: '#9333EA',
  },
  verifiedBadgeContainer: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: '#07050A',
    borderRadius: 12,
  },
  userInfoContainer: {
    marginTop: 12,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  userHandle: {
    fontSize: 14,
    color: '#A855F7',
    fontWeight: '600',
    marginTop: 2,
  },
  userBio: {
    fontSize: 13,
    color: '#D1D5DB',
    lineHeight: 19,
    marginTop: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  locationText: {
    fontSize: 12,
    color: '#9CA3AF',
    marginLeft: 4,
  },
  dotSeparator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#4B5563',
    marginHorizontal: 8,
  },
  linkText: {
    fontSize: 12,
    color: '#8B3DFF',
    marginLeft: 4,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  primaryActionButton: {
    flex: 2,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 8,
  },
  gradientButtonFill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
    marginLeft: 6,
  },
  secondaryActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#181226',
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#2D2244',
    marginRight: 8,
  },
  secondaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 4,
  },
  iconActionButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#181226',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2D2244',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#120E1E',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#241D35',
    padding: 12,
    marginTop: 18,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 2,
  },
  statSub: {
    fontSize: 9,
    color: '#8B3DFF',
    marginTop: 1,
  },
  tabsContainer: {
    marginTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1429',
    paddingHorizontal: 16,
  },
  tabChip: {
    paddingVertical: 10,
    marginRight: 20,
    position: 'relative',
  },
  activeTabChip: {},
  tabChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  activeTabChipText: {
    color: '#FFFFFF',
  },
  activeTabIndicator: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#9333EA',
    borderRadius: 2,
  },
  tabSectionContainer: {
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  uploadLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  uploadLinkText: {
    fontSize: 12,
    color: '#A855F7',
    fontWeight: '600',
    marginLeft: 4,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  badgeItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#120E1E',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#241D35',
    padding: 10,
  },
  badgeIconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  badgeName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
  },
  skillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillTag: {
    backgroundColor: '#1A132C',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2D2244',
  },
  skillTagText: {
    fontSize: 12,
    color: '#D1D5DB',
    fontWeight: '500',
  },
  partnersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#120E1E',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#241D35',
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  partnerLogo: {
    width: 60,
    height: 30,
    opacity: 0.85,
  },
  trackCard: {
    backgroundColor: '#120E1E',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#241D35',
    padding: 14,
    marginBottom: 12,
  },
  trackTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#9333EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playCircleActive: {
    backgroundColor: '#EC4899',
  },
  trackInfo: {
    flex: 1,
    marginLeft: 12,
  },
  trackTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  trackMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  trackGenre: {
    fontSize: 11,
    color: '#A855F7',
    fontWeight: '600',
  },
  trackDot: {
    fontSize: 11,
    color: '#4B5563',
    marginHorizontal: 4,
  },
  trackSub: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  trackPitchBtn: {
    backgroundColor: '#1F1735',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#3D2C60',
  },
  trackPitchBtnText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  waveformContainer: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 12,
    paddingHorizontal: 4,
  },
  waveBar: {
    width: 3,
    borderRadius: 2,
  },
  trackFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trackTime: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  playsCountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playsCountText: {
    fontSize: 11,
    color: '#9CA3AF',
    marginLeft: 4,
  },
  activityItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#120E1E',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#241D35',
    padding: 12,
    marginBottom: 10,
  },
  actIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  actDetails: {
    flex: 1,
  },
  actTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
    lineHeight: 18,
  },
  actTime: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 2,
  },
  reviewCard: {
    backgroundColor: '#120E1E',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#241D35',
    padding: 14,
    marginBottom: 12,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  reviewerRole: {
    fontSize: 11,
    color: '#A855F7',
    marginTop: 2,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewComment: {
    fontSize: 13,
    color: '#D1D5DB',
    lineHeight: 18,
    marginTop: 10,
  },
  reviewDate: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 8,
  },
});
