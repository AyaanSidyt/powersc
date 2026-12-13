import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';

interface BottomNavBarProps {
  activeTab?: string;
  onTabPress?: (tab: string) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeTab = 'Home',
  onTabPress,
}) => {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const isPublisher = user?.role === 'publisher';

  const handlePress = (tabName: string) => {
    if (onTabPress) {
      onTabPress(tabName);
    }

    if (tabName === 'Home' || tabName === 'Dashboard') {
      router.replace('/');
    } else if (tabName === 'Search' || tabName === 'Opportunities') {
      router.replace('/search');
    } else if (tabName === 'Activity' || tabName === 'Applicants') {
      router.replace('/activity' as any);
    } else if (tabName === 'Profile') {
      router.replace('/profile' as any);
    } else if (tabName === 'Messages') {
      router.replace('/messages' as any);
    } else if (tabName === 'Add') {
      if (isPublisher) {
        router.push('/create-opportunity' as any);
      } else {
        router.push('/search');
      }
    }
  };

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      <View style={styles.navRow}>
        {/* Tab 1: Home / Dashboard */}
        <TouchableOpacity
          style={styles.tabItem}
          activeOpacity={0.7}
          onPress={() => handlePress(isPublisher ? 'Dashboard' : 'Home')}
        >
          <Ionicons
            name="home"
            size={24}
            color={activeTab === 'Home' || activeTab === 'Dashboard' ? '#9333EA' : '#9CA3AF'}
          />
          <Text
            style={[
              styles.tabLabel,
              (activeTab === 'Home' || activeTab === 'Dashboard') && styles.activeTabLabel,
            ]}
          >
            {isPublisher ? 'Dashboard' : 'Home'}
          </Text>
        </TouchableOpacity>

        {/* Tab 2: Search / Opportunities */}
        <TouchableOpacity
          style={styles.tabItem}
          activeOpacity={0.7}
          onPress={() => handlePress('Search')}
        >
          <Ionicons
            name="search-outline"
            size={24}
            color={activeTab === 'Search' || activeTab === 'Opportunities' ? '#9333EA' : '#9CA3AF'}
          />
          <Text
            style={[
              styles.tabLabel,
              (activeTab === 'Search' || activeTab === 'Opportunities') && styles.activeTabLabel,
            ]}
          >
            {isPublisher ? 'Opportunities' : 'Search'}
          </Text>
        </TouchableOpacity>

        {/* Center Elevating Plus Button */}
        <TouchableOpacity
          style={styles.centerButtonContainer}
          activeOpacity={0.8}
          onPress={() => handlePress('Add')}
        >
          <View style={styles.centerButton}>
            <Ionicons name="add" size={28} color="#FFFFFF" />
          </View>
        </TouchableOpacity>

        {/* Tab 3: Activity / Applicants */}
        <TouchableOpacity
          style={styles.tabItem}
          activeOpacity={0.7}
          onPress={() => handlePress('Activity')}
        >
          <Ionicons
            name={isPublisher ? 'people-outline' : 'chatbox-ellipses-outline'}
            size={24}
            color={activeTab === 'Activity' || activeTab === 'Applicants' ? '#9333EA' : '#9CA3AF'}
          />
          <Text
            style={[
              styles.tabLabel,
              (activeTab === 'Activity' || activeTab === 'Applicants') && styles.activeTabLabel,
            ]}
          >
            {isPublisher ? 'Applicants' : 'Activity'}
          </Text>
        </TouchableOpacity>

        {/* Tab 4: Profile / Messages */}
        <TouchableOpacity
          style={styles.tabItem}
          activeOpacity={0.7}
          onPress={() => handlePress(isPublisher ? 'Messages' : 'Profile')}
        >
          <Ionicons
            name={isPublisher ? 'chatbubbles-outline' : 'person-outline'}
            size={24}
            color={
              activeTab === 'Profile' || activeTab === 'Messages' ? '#9333EA' : '#9CA3AF'
            }
          />
          <Text
            style={[
              styles.tabLabel,
              (activeTab === 'Profile' || activeTab === 'Messages') && styles.activeTabLabel,
            ]}
          >
            {isPublisher ? 'Messages' : 'Profile'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#07050A',
    borderTopWidth: 1,
    borderTopColor: '#1A1429',
    paddingTop: 8,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 4,
  },
  tabLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 3,
    fontWeight: '500',
  },
  activeTabLabel: {
    color: '#9333EA',
    fontWeight: '600',
  },
  centerButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -22,
    marginHorizontal: 4,
  },
  centerButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#120E1E',
    borderWidth: 1.5,
    borderColor: '#2D2244',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#9333EA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
});
