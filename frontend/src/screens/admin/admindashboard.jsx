import React, { useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Image, 
  StatusBar,
  Animated,
  Alert,
  SafeAreaView,
  Dimensions
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import promoteIcon from '../../../assets/images/promte.png';
import reviewIcon from '../../../assets/images/reviews.png';
import serviceIcon from '../../../assets/images/add_service.png';
import guideIcon from '../../../assets/images/master.png';
import addIcon from '../../../assets/images/institute.png';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 54) / 2; // 20px padding on each side + 14px gap

// Animated Card Component
const DashboardCard = ({ item, onPress, index }) => {
  const [scaleValue] = useState(new Animated.Value(1));

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View 
      style={[
        styles.cardWrapper,
        { transform: [{ scale: scaleValue }] }
      ]}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
      >
        <LinearGradient
          colors={item.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          {/* Icon Container */}
          <View style={styles.iconContainer}>
            <View style={styles.iconCircle}>
              {item.icon ? (
                <Image source={item.icon} style={styles.icon} resizeMode="contain" />
              ) : (
                <MaterialCommunityIcons name={item.iconName} size={28} color="#FFFFFF" />
              )}
            </View>
          </View>

          {/* Card Content */}
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardSubtitle}>{item.subtitle}</Text>
          </View>

          {/* Arrow Icon */}
          <View style={styles.arrowContainer}>
            <MaterialCommunityIcons 
              name="arrow-right" 
              size={20} 
              color="rgba(255, 255, 255, 0.9)" 
            />
          </View>

          {/* Decorative Circle */}
          <View style={styles.decorativeCircle} />
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function AdminDashboard() {
  const navigation = useNavigation();

  const tiles = [
    { 
      title: 'Promote', 
      subtitle: 'Boost visibility',
      icon: promoteIcon,
      gradient: ['#F59E0B', '#F97316'],
      screen: 'PromoteScreen'
    },
    { 
      title: 'Reports', 
      subtitle: 'View complaints',
      iconName: 'alert-circle-outline',
      gradient: ['#DC2626', '#EF4444'],
      screen: 'CheckReports'
    },
    { 
      title: 'Handyman Review', 
      subtitle: 'Service providers',
      icon: reviewIcon,
      gradient: ['#8B5CF6', '#A855F7'],
      screen: 'HandymanReview'
    },
    { 
      title: 'Customer Review', 
      subtitle: 'Client feedback',
      icon: reviewIcon,
      gradient: ['#06B6D4', '#0EA5E9'],
      screen: 'CustomerReview'
    },
    { 
      title: 'Manage Services', 
      subtitle: 'Add & edit services',
      icon: serviceIcon,
      gradient: ['#10B981', '#14B8A6'],
      screen: 'ServicesDashboard'
    },
    { 
      title: 'Add Institute', 
      subtitle: 'Education centers',
      icon: addIcon,
      gradient: ['#3B82F6', '#2563EB'],
      screen: 'AllInstitutes'
    },
    { 
      title: 'Training', 
      subtitle: 'Courses & programs',
      icon: guideIcon,
      gradient: ['#EF4444', '#DC2626'],
      screen: 'TrainingDashboard'
    },
  ];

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

  const handleClick = (item) => {
    if (item.screen) {
      navigation.navigate(item.screen);
    }
    console.log('Clicked:', item.title);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />
      
      {/* Header with Gradient */}
      <LinearGradient
        colors={['#4ECAEF', '#0096FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.headerGradient}
      >
        <View style={styles.headerContent}>
          <View style={styles.adminSection}>
            <View style={styles.adminIconContainer}>
              <MaterialCommunityIcons name="account-wrench" size={40} color="#fff" />
            </View>
            <View style={styles.adminInfo}>
              <Text style={styles.adminTitle}>Admin Dashboard</Text>
              <Text style={styles.adminSubtitle}>System Management</Text>
            </View>
          </View>
          
          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <MaterialCommunityIcons name="logout" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Stats Overview */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <MaterialCommunityIcons name="account-group" size={24} color="#27B0F7" />
          </View>
          <Text style={styles.statNumber}>1,234</Text>
          <Text style={styles.statLabel}>Users</Text>
        </View>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <MaterialCommunityIcons name="wrench" size={24} color="#10B981" />
          </View>
          <Text style={styles.statNumber}>456</Text>
          <Text style={styles.statLabel}>Services</Text>
        </View>
        <View style={styles.statCard}>
          <View style={styles.statIconContainer}>
            <MaterialCommunityIcons name="star" size={24} color="#F59E0B" />
          </View>
          <Text style={styles.statNumber}>4.8</Text>
          <Text style={styles.statLabel}>Rating</Text>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Section Title */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <Text style={styles.sectionSubtitle}>Manage your platform efficiently</Text>
        </View>
        
        {/* Dashboard Cards Grid */}
        <View style={styles.cardsGrid}>
          {tiles.map((item, index) => (
            <DashboardCard
              key={index}
              item={item}
              index={index}
              onPress={() => handleClick(item)}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F4F8',
  },
  headerGradient: {
    paddingTop: 20,
    paddingBottom:20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    marginTop: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  adminSection: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    flex: 1 
  },
  adminIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  adminInfo: { 
    justifyContent: 'center', 
    flex: 1 
  },
  adminTitle: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    color: '#fff', 
    marginBottom: 2 
  },
  adminSubtitle: { 
    fontSize: 12, 
    color: '#fff',
    opacity: 0.9
  },
  logoutButton: { 
    padding: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 30,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F0F9FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
    fontWeight: '600',
  },
  sectionHeader: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardWrapper: {
    width: CARD_WIDTH,
    marginBottom: 14,
  },
  card: {
    borderRadius: 16,
    padding: 18,
    minHeight: 140,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  iconContainer: {
    marginBottom: 12,
  },
  iconCircle: {
    width: 50,
    height: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: 28,
    height: 28,
    tintColor: '#FFFFFF',
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.85)',
    fontWeight: '500',
  },
  arrowContainer: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    width: 28,
    height: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  decorativeCircle: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    top: -30,
    right: -30,
  },
});