import React, { useState, useEffect, useCallback } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  RefreshControl,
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
import { BottomNavBar } from '../components/BottomNavBar';
import { SideMenuDrawer } from '../components/SideMenuDrawer';
import { apiRequest } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';

export default function SearchScreen() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('Search');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const categories = ['All', 'For You', 'Music', 'Filmmaking', 'Brand Deals', 'Acting', 'Modeling'];

  const fetchOpportunities = useCallback(async () => {
    try {
      setIsLoading(true);
      const categoryParam = selectedCategory === 'All' || selectedCategory === 'For You' ? undefined : selectedCategory;
      const sortByParam = selectedCategory === 'For You' ? 'recommended' : 'newest';

      const data = await apiRequest('/opportunities', {
        method: 'GET',
        headers: {},
      });

      if (Array.isArray(data)) {
        setOpportunities(data);
      } else if (data?.items) {
        setOpportunities(data.items);
      }
    } catch {
      // Fallback to initial demo items if offline
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOpportunities();
  };

  const handleToggleSave = async (id: string, isSaved: boolean) => {
    try {
      if (isSaved) {
        await apiRequest(`/opportunities/${id}/save`, { method: 'DELETE' });
      } else {
        await apiRequest(`/opportunities/${id}/save`, { method: 'POST' });
      }
      setOpportunities((prev) =>
        prev.map((o) => (o.id === id ? { ...o, isSaved: !isSaved } : o))
      );
    } catch {}
  };

  const defaultRecommendedItems = [
    {
      id: '1',
      company: 'Netflix',
      verified: true,
      time: '2h ago',
      title: 'Seeking Short Film Submissions',
      budget: '$10,000',
      badge: 'OPEN CALL',
      logo: require('../../assets/images/netflix_logo.png'),
    },
    {
      id: '2',
      company: 'Sprite',
      verified: true,
      time: '1d ago',
      title: 'Brand Partnership Campaign',
      budget: '$15,000+',
      badge: 'INVITE ONLY',
      logo: require('../../assets/images/sprite_logo.png'),
    },
    {
      id: '3',
      company: 'Atlantic Records',
      verified: true,
      time: '2d ago',
      title: 'Looking for R&B Vocalists',
      budget: '$5,000+',
      badge: 'OPEN CALL',
      logo: require('../../assets/images/atlantic_logo.png'),
    },
  ];

  const displayedItems = opportunities.length > 0
    ? opportunities.filter((item) =>
        searchQuery
          ? item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.publisherName?.toLowerCase().includes(searchQuery.toLowerCase())
          : true
      )
    : defaultRecommendedItems;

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

          {/* Filter / Sliders Icon */}
          <TouchableOpacity style={styles.iconButton} activeOpacity={0.7}>
            <Ionicons name="options-outline" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Main Scroll Content */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Search Input Box */}
          <View style={styles.searchBarContainer}>
            <Ionicons name="search-outline" size={20} color="#9CA3AF" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search opportunities, people, or brands..."
              placeholderTextColor="#6B7280"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Horizontal Categories Filter Bar */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          >
            {categories.map((cat) => {
              const isSelected = cat === selectedCategory;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryChip,
                    isSelected && styles.activeCategoryChip,
                  ]}
                  activeOpacity={0.75}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      isSelected && styles.activeCategoryText,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {user?.role === 'publisher' && (
            <View style={{ paddingHorizontal: 16, marginBottom: 16, flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                onPress={() => router.push('/create-opportunity' as any)}
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#9333EA',
                  paddingVertical: 12,
                  borderRadius: 12,
                  gap: 8,
                }}
              >
                <Ionicons name="add-circle" size={20} color="#FFFFFF" />
                <Text style={{ color: '#FFFFFF', fontWeight: '700', fontSize: 13 }}>Post Opportunity</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => router.push('/publisher-verification' as any)}
                style={{
                  backgroundColor: '#1E162A',
                  borderWidth: 1,
                  borderColor: '#E5C158',
                  paddingHorizontal: 14,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRadius: 12,
                }}
              >
                <Ionicons name="shield-checkmark" size={18} color="#E5C158" />
              </TouchableOpacity>
            </View>
          )}

          {/* Featured Opportunities Section */}
          <View style={styles.featuredSection}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Featured Opportunities</Text>
              <TouchableOpacity activeOpacity={0.7}>
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            </View>

            {/* Featured Hero Card with Image */}
            <View style={styles.featuredCardContainer}>
              <ImageBackground
                source={require('../../assets/images/music_studio.png')}
                style={styles.featuredCardBg}
                imageStyle={styles.featuredCardImageStyle}
              >
                <LinearGradient
                  colors={['rgba(26, 12, 53, 0.95)', 'rgba(13, 8, 25, 0.6)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.featuredGradient}
                >
                  <View style={styles.featuredBadge}>
                    <Text style={styles.featuredStar}>★</Text>
                    <Text style={styles.featuredBadgeText}>FEATURED</Text>
                  </View>

                  <Text style={styles.featuredCardTitle}>
                    Recording Collaboration with Major Label
                  </Text>

                  <View style={styles.featuredFooterRow}>
                    <View style={styles.hostInfoRow}>
                      <Image
                        source={require('../../assets/images/defjam_logo.png')}
                        style={styles.hostLogo}
                      />
                      <View style={styles.hostTextCol}>
                        <View style={styles.hostNameRow}>
                          <Text style={styles.hostName}>Def Jam Recordings</Text>
                          <Ionicons
                            name="checkmark-circle"
                            size={14}
                            color="#A855F7"
                            style={{ marginLeft: 4 }}
                          />
                        </View>
                        <Text style={styles.hostBudget}>Budget: $25,000+</Text>
                      </View>
                    </View>

                    <View style={styles.inviteBadge}>
                      <Text style={styles.inviteBadgeText}>INVITE ONLY</Text>
                    </View>
                  </View>
                </LinearGradient>
              </ImageBackground>
            </View>

            {/* Carousel Pagination Dots */}
            <View style={styles.paginationRow}>
              <View style={[styles.dot, styles.activeDot]} />
              <View style={styles.dot} />
              <View style={styles.dot} />
              <View style={styles.dot} />
            </View>
          </View>

          {/* Recommended For You Section */}
          <View style={styles.recommendedSection}>
            <Text style={styles.sectionTitle}>Recommended For You</Text>

            <View style={styles.recommendedCard}>
              {displayedItems.map((item, index) => {
                const companyName = item.publisherName || item.company || 'Verified Publisher';
                const budgetText = item.compensationAmount
                  ? `$${item.compensationAmount.toLocaleString()}`
                  : item.budget || item.compensationType || 'Negotiable';
                const badgeLabel = item.lifecycle === 'open' ? 'OPEN CALL' : (item.badge || 'ACTIVE');
                const logoSource = item.publisherLogo
                  ? { uri: item.publisherLogo }
                  : item.logo || require('../../assets/images/netflix_logo.png');

                return (
                  <View key={item.id}>
                    <TouchableOpacity
                      style={styles.recommendedItem}
                      activeOpacity={0.7}
                      onPress={() => router.push({ pathname: '/opportunity-detail' as any, params: { id: item.id } })}
                    >
                      <Image source={logoSource} style={styles.companyLogo} />

                      <View style={styles.itemContent}>
                        <View style={styles.itemTopRow}>
                          <Text style={styles.companyName}>{companyName}</Text>
                          <Ionicons
                            name="checkmark-circle"
                            size={14}
                            color="#E5C158"
                            style={{ marginLeft: 4 }}
                          />
                          <Text style={styles.timeAgo}>
                            {item.time || (item.deadline ? 'Closing Soon' : 'Active')}
                          </Text>
                        </View>

                        <Text style={styles.itemTitle}>{item.title}</Text>

                        {/* Match explanation badge if calculated */}
                        {item.matchExplanation ? (
                          <View style={styles.matchReasonRow}>
                            <Ionicons name="sparkles" size={12} color="#E5C158" />
                            <Text style={styles.matchReasonText}>{item.matchExplanation}</Text>
                          </View>
                        ) : null}

                        <View style={styles.itemBottomRow}>
                          <Text style={styles.budgetText}>
                            Budget: <Text style={styles.budgetAmount}>{budgetText}</Text>
                          </Text>
                          <View style={styles.badgePill}>
                            <Text style={styles.badgePillText}>{badgeLabel}</Text>
                          </View>
                        </View>
                      </View>

                      <TouchableOpacity
                        style={styles.bookmarkButton}
                        activeOpacity={0.7}
                        onPress={() => handleToggleSave(item.id, !!item.isSaved)}
                      >
                        <Ionicons
                          name={item.isSaved ? 'bookmark' : 'bookmark-outline'}
                          size={20}
                          color={item.isSaved ? '#E5C158' : '#9CA3AF'}
                        />
                      </TouchableOpacity>
                    </TouchableOpacity>

                    {index < displayedItems.length - 1 && (
                      <View style={styles.itemDivider} />
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        </ScrollView>

        {/* Separated Bottom NavBar Component */}
        <BottomNavBar activeTab={activeTab} onTabPress={setActiveTab} />

        {/* Slide-out Left Drawer */}
        <SideMenuDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          activeScreen="Search"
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#110D1D',
    borderWidth: 1,
    borderColor: '#241C33',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginVertical: 10,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    marginLeft: 10,
    padding: 0,
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  categoryChip: {
    backgroundColor: '#130F20',
    borderWidth: 1,
    borderColor: '#241D35',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
    marginRight: 8,
  },
  activeCategoryChip: {
    backgroundColor: '#8B3DFF',
    borderColor: '#8B3DFF',
  },
  categoryText: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '500',
  },
  activeCategoryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  featuredSection: {
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#A855F7',
  },
  featuredCardContainer: {
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
    height: 180,
    borderWidth: 1,
    borderColor: '#2B1E45',
  },
  featuredCardBg: {
    width: '100%',
    height: '100%',
  },
  featuredCardImageStyle: {
    borderRadius: 16,
  },
  featuredGradient: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  featuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B1B6A',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  featuredStar: {
    color: '#E5C158',
    fontSize: 11,
    marginRight: 4,
  },
  featuredBadgeText: {
    color: '#C084FC',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  featuredCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    lineHeight: 23,
    marginTop: 4,
  },
  featuredFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  hostInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  hostLogo: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: '#3B2B59',
  },
  hostTextCol: {
    marginLeft: 10,
  },
  hostNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  hostName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  hostBudget: {
    fontSize: 11,
    color: '#D1D5DB',
    marginTop: 2,
  },
  inviteBadge: {
    backgroundColor: '#3B1B6A',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  inviteBadgeText: {
    color: '#C084FC',
    fontSize: 10,
    fontWeight: 'bold',
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4B5563',
    marginHorizontal: 3,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  recommendedSection: {
    marginHorizontal: 16,
    marginTop: 8,
  },
  recommendedCard: {
    backgroundColor: '#110D1D',
    borderWidth: 1,
    borderColor: '#231C33',
    borderRadius: 16,
    padding: 14,
    marginTop: 10,
  },
  recommendedItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 6,
  },
  companyLogo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1E172B',
  },
  itemContent: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  itemTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  companyName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  timeAgo: {
    fontSize: 11,
    color: '#6B7280',
    marginLeft: 'auto',
  },
  itemTitle: {
    fontSize: 13,
    color: '#D1D5DB',
    marginTop: 3,
    fontWeight: '500',
  },
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  budgetText: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  budgetAmount: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  badgePill: {
    backgroundColor: '#271746',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginLeft: 10,
  },
  badgePillText: {
    color: '#C084FC',
    fontSize: 9,
    fontWeight: 'bold',
  },
  bookmarkButton: {
    padding: 4,
  },
  itemDivider: {
    height: 1,
    backgroundColor: '#1F182E',
    marginVertical: 12,
  },
  matchReasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  matchReasonText: {
    color: '#E5C158',
    fontSize: 10,
    fontWeight: '600',
  },
});
