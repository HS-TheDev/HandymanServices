// CustomerNavbar.jsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
  Animated,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../../config/apiconfig';
import { BackHandler, ToastAndroid } from 'react-native';
import { useRef, useCallback } from 'react';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';

// Import Page Components
import CustomerHome from './customerHome';
import CustomerBookings from './customerBookings';
import CustomerProfile from './customerProfile';

// SVG Icons
const homeIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9.5L12 4l9 5.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>`;
const bookingsIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`;
const profileIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;

export default function CustomerNavbar({ navigation, route }) {
  const [userData, setUserData] = useState(null);
  const [address, setAddress] = useState('Loading...');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(route.params?.activeTab || 'Home');
  const [profileImage, setProfileImage] = useState(null);
  const [isProfile, setIsProfile] = useState(false);

  //const backPressCount = useRef(0);
  
  // Animation values
  const headerAnim = useRef(new Animated.Value(1)).current;
  const avatarScale = useRef(new Animated.Value(1)).current;
  const navItemAnims = useRef({
    Home: new Animated.Value(1),
    Bookings: new Animated.Value(1),
    Profile: new Animated.Value(1),
  }).current;

  // Double back press to exit app
  // useEffect(() => {
  //   const backAction = () => {
  //     if (backPressCount.current === 0) {
  //       backPressCount.current += 1;
  //       ToastAndroid.show("Press back again to exit", ToastAndroid.SHORT);
  //       setTimeout(() => {
  //         backPressCount.current = 0;
  //       }, 2000);
  //       return true;
  //     } else {
  //       BackHandler.exitApp();
  //       return true;
  //     }
  //   };
  //   const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);
  //   return () => backHandler.remove();
  // }, []);

  useEffect(() => {
    if (route.params?.activeTab) setActiveTab(route.params.activeTab);
  }, [route.params?.activeTab]);

  useEffect(() => {
    fetchProfile();
    fetchProfileImage();
    // Initial entrance animation
    Animated.spring(avatarScale, {
      toValue: 1,
      friction: 8,
      tension: 40,
      useNativeDriver: true,
    }).start();
  }, []);

  // Animate tab transitions
  const animateTabSwitch = useCallback((newTab) => {
    // Immediately switch tab for instant response
    setActiveTab(newTab);

    // Only animate the nav item press
    Animated.sequence([
      Animated.timing(navItemAnims[newTab], {
        toValue: 0.9,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(navItemAnims[newTab], {
        toValue: 1,
        friction: 4,
        tension: 50,
        useNativeDriver: true,
      }),
    ]).start();
  }, [navItemAnims]);

  // Animate header hide/show
  useEffect(() => {
    Animated.spring(headerAnim, {
      toValue: isProfile ? 0 : 1,
      friction: 8,
      tension: 40,
      useNativeDriver: true,
    }).start();
  }, [isProfile]);

  // Fetch customer profile image
  const fetchProfileImage = async () => {
    try {
      const fetchedCustomerId = await AsyncStorage.getItem('customerId');
      
      if (!fetchedCustomerId) {
        console.warn('No customer ID found');
        return;
      }

      const response = await axios.get(
        `${BASE_URL}/Profile/CustomerProfile/customerId?customerid=${fetchedCustomerId}`
      );

      const profile = response.data.CustomerProfile;

      if (profile && profile.userimage) {
        setProfileImage({
          data: profile.userimage,
          type: profile.image_content_type,
        });
      } else {
        setProfileImage(null);
      }
    } catch (error) {
      console.error('Error fetching customer profile image:', error);
      setProfileImage(null);
    }
  };

  const fetchProfile = async () => {
    try {
      const stored = await AsyncStorage.getItem('userData');
      const parsed = stored ? JSON.parse(stored) : null;
      const email = await AsyncStorage.getItem('userEmail');

      if (!parsed?.email) {
        setError('User data not found');
        setLoading(false);
        return;
      }

      const res = await axios.get(`${BASE_URL}/UserApi/GetEmail?email=${email}`);
      const data = res.data?.data || res.data;
      console.log('Fetched customer data from API:', data);

      setUserData(data);

      if (data?.locationlat && data?.locationlong) {
        await getReadableAddress(data.locationlat, data.locationlong);
      } else {
        setAddress('📍Location not found');
      }

      setLoading(false);
    } catch (err) {
      console.error('Error fetching customer data:', err);
      setError('Failed to fetch user details');
      setLoading(false);
    }
  };

  const getReadableAddress = async (lat, lng) => {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=en`;

    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'HandymanApp/1.0 (support@handymanapp.com)',
          Accept: 'application/json',
        },
        timeout: 10000,
      });

      if (response.status === 200 && response.data?.display_name) {
        const fullAddress = response.data.display_name;
        const shortAddress = shortenAddress(fullAddress);
        setAddress(`📍${shortAddress}`);
      } else {
        setAddress('📍Unknown Location');
      }
    } catch (error) {
      console.log('OSM reverse geocoding error:', error.message);
      setAddress('📍Location not available');
    }
  };

  const shortenAddress = (fullAddress) => {
    const parts = fullAddress.split(',').map((p) => p.trim());
    if (parts.length >= 3) return parts.slice(-3).join(', ');
    return fullAddress;
  };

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
              'handymanId',
              'customerId',
              'adminId',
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4ECAEF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ color: 'red' }}>{error}</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      {/* Header with Gradient */}
      {isProfile === false && (
        <Animated.View
          style={{
            opacity: headerAnim,
            transform: [
              {
                translateY: headerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-100, 0],
                }),
              },
            ],
          }}
        >
          <LinearGradient
            colors={['#4ECAEF', '#0096FF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.header}
          >
            <View style={styles.profileSection}>
              <Animated.View
                style={[
                  styles.avatarContainer,
                  {
                    transform: [{ scale: avatarScale }],
                  },
                ]}
              >
                <Image
                  source={
                    profileImage
                      ? { uri: `data:${profileImage.type};base64,${profileImage.data}` }
                      : require('../../../../assets/images/default_avatar.png')
                  }
                  style={styles.avatar}
                />
                <View style={styles.avatarBorder} />
              </Animated.View>

              <View style={styles.userInfo}>
                <Text style={styles.userName}>{userData?.FullName || 'Customer'}</Text>
                <Text style={styles.userLocation}>{address}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.notificationButton}
              onPress={handleLogout}
              activeOpacity={0.7}
            >
              <View style={styles.logoutIconContainer}>
                <Icon name="log-out" size={22} color="white" />
              </View>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>
      )}

      {/* Dynamic Content */}
      <View style={styles.contentContainer}>
        {activeTab === 'Home' && <CustomerHome userData={userData} address={address} />}
        {activeTab === 'Bookings' && <CustomerBookings userData={userData} address={address} />}
        {activeTab === 'Profile' && <CustomerProfile userData={userData} address={address} />}
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={[styles.navItem, activeTab === 'Home' && styles.navItemActive]}
          onPress={() => {
            setIsProfile(false);
            animateTabSwitch('Home');
          }}
          activeOpacity={0.7}
        >
          <Animated.View
            style={{
              transform: [{ scale: navItemAnims.Home }],
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <SvgXml xml={homeIcon} width={24} height={24} color={activeTab === 'Home' ? '#27B0F7' : 'rgba(255, 255, 255, 0.6)'} />
            {activeTab === 'Home' && <Text style={styles.navText}>Home</Text>}
          </Animated.View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navItem, activeTab === 'Bookings' && styles.navItemActive]}
          onPress={() => {
            setIsProfile(false);
            animateTabSwitch('Bookings');
          }}
          activeOpacity={0.7}
        >
          <Animated.View
            style={{
              transform: [{ scale: navItemAnims.Bookings }],
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <SvgXml xml={bookingsIcon} width={24} height={24} color={activeTab === 'Bookings' ? '#27B0F7' : 'rgba(255, 255, 255, 0.6)'} />
            {activeTab === 'Bookings' && <Text style={styles.navText}>Bookings</Text>}
          </Animated.View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navItem, activeTab === 'Profile' && styles.navItemActive]}
          onPress={() => {
            setIsProfile(true);
            animateTabSwitch('Profile');
          }}
          activeOpacity={0.7}
        >
          <Animated.View
            style={{
              transform: [{ scale: navItemAnims.Profile }],
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <SvgXml xml={profileIcon} width={24} height={24} color={activeTab === 'Profile' ? '#27B0F7' : 'rgba(255, 255, 255, 0.6)'} />
            {activeTab === 'Profile' && <Text style={styles.navText}>Profile</Text>}
          </Animated.View>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E8F4F8' },
  loadingContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#E8F4F8' 
  },
  loadingText: { marginTop: 12, fontSize: 16, color: '#666', fontWeight: '500' },

  header: {
    backgroundColor: '#27B0F7',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#27B0F7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  profileSection: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  avatarBorder: {
    position: 'absolute',
    top: -3,
    left: -3,
    right: -3,
    bottom: -3,
    borderRadius: 38,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  userInfo: { justifyContent: 'center', flex: 1 },
  userName: { 
    fontSize: 19, 
    fontWeight: 'bold', 
    color: '#fff', 
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  userLocation: { 
    fontSize: 13, 
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },
  notificationButton: { 
    padding: 8,
  },
  logoutIconContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: 8,
  },

  contentContainer: { flex: 1 },

  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#27B0F7',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: '#27B0F7',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 16,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  navItem: { 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  navItemActive: {
    backgroundColor: '#fff',
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  navText: { 
    color: '#27B0F7', 
    fontSize: 14, 
    fontWeight: '700', 
    marginLeft: 8,
    letterSpacing: 0.5,
  },
});