import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
  Alert,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../config/apiconfig';

const { width } = Dimensions.get('window');

export default function InstituteDashboard() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  // Get ranking tier based on ranking value
  const getRankingTier = (ranking) => {
    if (ranking === 1) return '1 Star';
    if (ranking === 2) return '2 Star';
    if (ranking === 3) return '3 Star';
    return 'Unranked';
  };

  // Fetch Dashboard Stats
  const fetchDashboardStats = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }
      
      const instituteId = await AsyncStorage.getItem('instituteId');
      
      if (!instituteId) {
        Alert.alert('Error', 'Institute ID not found');
        return;
      }

      console.log('Fetching dashboard stats for institute:', instituteId);

      const response = await axios.get(
        `${BASE_URL}/InstituteApi/GetInstituteDashboardStats?instituteId=${instituteId}`
      );

      const data = response.data;
      console.log('Dashboard data received:', data);

      if (data) {
        setDashboardData(data);
      } else {
        Alert.alert('Error', 'Failed to fetch dashboard stats');
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      console.error('Error response:', error.response?.data);
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      if (showLoader) {
        setLoading(false);
      }
      setRefreshing(false);
    }
  };

  // Auto-reload when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      console.log('Dashboard focused - Refreshing stats...');
      fetchDashboardStats(true);
      
      return () => {
        console.log('Dashboard unfocused');
      };
    }, [])
  );

  // Pull to refresh handler
  const onRefresh = async () => {
    console.log('Pull to refresh triggered');
    setRefreshing(true);
    await fetchDashboardStats(false);
  };

  // ------------------ LOGOUT FUNCTION --------------------
  const handleLogout = useCallback(async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        onPress: async () => {
          try {
            await AsyncStorage.multiRemove([
              'isAuthenticated',
              'userData',
              'userEmail',
              'userId',
              'userRole',
              'instituteId',
              'status',
              'authToken',
              'userToken',
            ]);

            navigation.reset({
              index: 0,
              routes: [{ name: 'LoginScreen' }],
            });
          } catch (error) {
            console.error('Logout error:', error);
          }
        },
      },
    ]);
  }, [navigation]);
  // -------------------------------------------------------

  // Animations
  const headerAnim = useRef(new Animated.Value(0)).current;
  const stat1Anim = useRef(new Animated.Value(0)).current;
  const stat2Anim = useRef(new Animated.Value(0)).current;
  const stat3Anim = useRef(new Animated.Value(0)).current;
  const card1Anim = useRef(new Animated.Value(0)).current;
  const card2Anim = useRef(new Animated.Value(0)).current;
  const card3Anim = useRef(new Animated.Value(0)).current;
  const insightAnim = useRef(new Animated.Value(0)).current;
  const quickActionsAnim = useRef(new Animated.Value(0)).current;

  // Animate on data load
  useEffect(() => {
    if (dashboardData) {
      // Reset animations
      headerAnim.setValue(0);
      stat1Anim.setValue(0);
      stat2Anim.setValue(0);
      stat3Anim.setValue(0);
      card1Anim.setValue(0);
      card2Anim.setValue(0);
      card3Anim.setValue(0);
      insightAnim.setValue(0);
      quickActionsAnim.setValue(0);

      Animated.stagger(100, [
        Animated.timing(headerAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(stat1Anim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(stat2Anim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(stat3Anim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(card1Anim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(card2Anim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(card3Anim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(insightAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(quickActionsAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [dashboardData]);

  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const StatCard = ({ label, value, animValue, icon }) => (
    <Animated.View
      style={[
        styles.statCard,
        {
          opacity: animValue,
          transform: [
            {
              translateY: animValue.interpolate({
                inputRange: [0, 1],
                outputRange: [30, 0],
              }),
            },
          ],
        },
      ]}
    >
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </Animated.View>
  );

  const QuickActionButton = ({ icon, label, onPress, colors }) => (
    <TouchableOpacity style={styles.quickActionBtn} onPress={onPress} activeOpacity={0.7}>
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.quickActionGradient}
      >
        <Icon name={icon} size={22} color="white" />
      </LinearGradient>
      <Text style={styles.quickActionLabel}>{label}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0096FF" />
        <Text style={styles.loadingText}>Loading Dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#00A3E0" />

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#0096FF']}
            tintColor="#0096FF"
            title="Refreshing stats..."
            titleColor="#6B7280"
          />
        }
      >
        {/* ---------------- HEADER ---------------- */}
        <LinearGradient
          colors={['#4ECAEF', '#0096FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          {/* Refresh Icon */}
          <TouchableOpacity 
            style={styles.refreshBtn} 
            onPress={onRefresh}
            disabled={refreshing}
          >
            <Icon 
              name="refresh-cw" 
              size={22} 
              color="white" 
              style={refreshing && styles.rotating}
            />
          </TouchableOpacity>

          {/* Logout Icon */}
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Icon name="log-out" size={26} color="white" />
          </TouchableOpacity>

          <Animated.View
            style={{
              opacity: headerAnim,
              transform: [
                {
                  translateY: headerAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-20, 0],
                  }),
                },
              ],
            }}
          >
            <Text style={styles.greeting}>{getGreeting()}!</Text>
            <Text style={styles.subtitle}>
              Welcome back to {dashboardData?.instituteName || 'your Institute Dashboard'}
            </Text>
          </Animated.View>
        </LinearGradient>
        {/* ---------------- END HEADER ---------------- */}

        {/* Stats Row */}
        <View style={styles.statsContainer}>
          <StatCard 
            label="Active Students" 
            value={dashboardData?.totalStudents?.toString() || '0'} 
            animValue={stat1Anim} 
            icon="👥" 
          />
          <StatCard 
            label="Courses" 
            value={dashboardData?.totalCourses?.toString() || '0'} 
            animValue={stat2Anim} 
            icon="📚" 
          />
          <StatCard 
            label="Institute Tier" 
            value={getRankingTier(dashboardData?.ranking)} 
            animValue={stat3Anim} 
            icon="⭐" 
          />
        </View>

        {/* Action Cards */}
        <View style={styles.cardsContainer}>
          <Animated.View
            style={{
              opacity: card1Anim,
              transform: [
                {
                  translateX: card1Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-50, 0],
                  }),
                },
              ],
            }}
          >
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => {
                navigation.navigate('CheckDataOptionsScreen');
              }}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={['#3B82F6', '#5B5FEF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.iconContainer}
              >
                <Text style={styles.iconText}>📊</Text>
              </LinearGradient>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Check Data</Text>
                <Text style={styles.cardSubtitle}>
                  View analytics and student progress
                </Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Add Courses Card */}
          <Animated.View
            style={{
              opacity: card2Anim,
              transform: [
                {
                  translateX: card2Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [50, 0],
                  }),
                },
              ],
            }}
          >
            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate('AddCourses')}
            >
              <LinearGradient
                colors={['#A855F7', '#EC4899']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.iconContainer}
              >
                <Text style={styles.iconText}>➕</Text>
              </LinearGradient>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Add Courses</Text>
                <Text style={styles.cardSubtitle}>
                  Create new training programs
                </Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Logout Card */}
          <Animated.View
            style={{
              opacity: card3Anim,
              transform: [
                {
                  translateX: card3Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-50, 0],
                  }),
                },
              ],
            }}
          >
            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={handleLogout}
            >
              <LinearGradient
                colors={['#EF4444', '#DC2626']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.iconContainer}
              >
                <Text style={styles.iconText}>🚪</Text>
              </LinearGradient>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>Logout</Text>
                <Text style={styles.cardSubtitle}>
                  Sign out of your account
                </Text>
              </View>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Insight */}
        {/* <Animated.View
          style={[
            styles.insightContainer,
            {
              opacity: insightAnim,
              transform: [
                {
                  translateY: insightAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [30, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.insightCard}>
            <View style={styles.insightIcon}>
              <Text style={styles.insightIconText}>🏆</Text>
            </View>
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>Institute Status</Text>
              <Text style={styles.insightText}>
                Your institute is ranked as {getRankingTier(dashboardData?.ranking)} tier with {dashboardData?.totalStudents} active students!
              </Text>
            </View>
          </View>
        </Animated.View> */}

        {/* Quick Actions Section */}
        {/* <Animated.View
          style={[
            styles.quickActionsContainer,
            {
              opacity: quickActionsAnim,
              transform: [
                {
                  translateY: quickActionsAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [30, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <QuickActionButton
              icon="users"
              label="Manage Students"
              colors={['#10B981', '#059669']}
              onPress={() => navigation.navigate('RegisteredStudentsScreen')}
            />
            <QuickActionButton
              icon="file-text"
              label="View Courses"
              colors={['#F59E0B', '#D97706']}
              onPress={() => navigation.navigate('CheckDataOptionsScreen')}
            />
            <QuickActionButton
              icon="book-open"
              label="Add Courses"
              colors={['#EF4444', '#DC2626']}
              onPress={() => navigation.navigate('AddCourses')}
            />
            <QuickActionButton
              icon="settings"
              label="Settings"
              colors={['#6366F1', '#4F46E5']}
              onPress={() => {}}
            />
          </View>
        </Animated.View> */}

        {/* Recent Activity */}
        {/* <View style={styles.recentActivityContainer}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <View style={styles.activityCard}>
            <View style={styles.activityItem}>
              <View style={styles.activityIconContainer}>
                <Icon name="user-plus" size={18} color="#3B82F6" />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>New Student Enrolled</Text>
                <Text style={styles.activityTime}>2 hours ago</Text>
              </View>
            </View>

            <View style={styles.activityItem}>
              <View style={styles.activityIconContainer}>
                <Icon name="award" size={18} color="#10B981" />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>Certificate Issued</Text>
                <Text style={styles.activityTime}>5 hours ago</Text>
              </View>
            </View>

            <View style={styles.activityItem}>
              <View style={styles.activityIconContainer}>
                <Icon name="book-open" size={18} color="#A855F7" />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityTitle}>Course Updated</Text>
                <Text style={styles.activityTime}>1 day ago</Text>
              </View>
            </View>
          </View>
        </View> */}

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
}

// --------------------- STYLES -----------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FF',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  scrollContent: {
    paddingBottom: 30,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 32,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    position: 'relative',
  },
  refreshBtn: {
    position: 'absolute',
    right: 70,
    top: 50,
    zIndex: 10,
    padding: 6,
  },
  logoutBtn: {
    position: 'absolute',
    right: 20,
    top: 50,
    zIndex: 10,
    padding: 6,
  },
  rotating: {
    transform: [{ rotate: '360deg' }],
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#E0E7FF',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginTop: -24,
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    elevation: 5,
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 10,
    color: '#6B7280',
    textAlign: 'center',
  },
  cardsContainer: {
    paddingHorizontal: 24,
    gap: 16,
  },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 3,
    marginBottom: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  iconText: {
    fontSize: 24,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#6B7280',
  },
  arrow: {
    fontSize: 20,
    color: '#5B5FEF',
    fontWeight: 'bold',
  },
  insightContainer: {
    paddingHorizontal: 24,
    marginTop: 8,
    marginBottom: 24,
  },
  insightCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  insightIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#F59E0B',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  insightIconText: {
    fontSize: 20,
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  insightText: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  quickActionsContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickActionBtn: {
    width: (width - 72) / 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
  },
  quickActionGradient: {
    width: 50,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  quickActionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
  },
  recentActivityContainer: {
    paddingHorizontal: 24,
  },
  activityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    elevation: 2,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  activityIconContainer: {
    width: 40,
    height: 40,
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 12,
    color: '#6B7280',
  },
  bottomSpacing: {
    height: 20,
  },
});