import React, { useState, useEffect, useRef } from 'react';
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
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../../config/apiconfig';
import axios from 'axios'
import { useNavigation } from '@react-navigation/native';
import { BackHandler, ToastAndroid } from 'react-native';

// Import Page Components
import ScheduleScreen from './schedulescreen';
import ServicesScreen from './servicesscreen';
import HandymanBookings from './handymanBookings';
import HandymanProfile from './HandymanProfile/handymanProfile';
import { MaterialCommunityIcons } from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';


// SVG Icons
const scheduleIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`;
const ServiceScreenIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 1 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>`;
const handymanBookingsIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`;
const profileIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`;

export default function HandymanNavbar({ navigation, route }) {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState('Loading...');
  const [activeTab, setActiveTab] = useState('ScheduleScreen');
  const [error, setError] = useState(null);
  const [profileImage, setProfileImage] = useState(null);
  

  const [isProfile, setIsProfile] = useState(false);

  //  const backPressCount = useRef(0);
  //  //Double back press to exit app
  //  useEffect(() => {

  //   const backAction = () => {
  //     if (backPressCount.current === 0) {
  //       backPressCount.current += 1;

  //       ToastAndroid.show("Press back again to exit", ToastAndroid.SHORT);

  //       setTimeout(() => {
  //         backPressCount.current = 0; // reset after 2 seconds
  //       }, 2000);
  //       return true; // prevent default back behavior
  //           } 
  //           else {
  //             BackHandler.exitApp(); // EXIT APP
  //             return true;
  //           }
  //       };
  //       const backHandler = BackHandler.addEventListener(
  //         "hardwareBackPress",
  //         backAction
  //       );

  //       return () => backHandler.remove();
  // }, []);

  

  // Handle incoming activeTab parameter from navigation
 useEffect(() => {
  if (route.params?.activeTab) {
    setActiveTab(route.params.activeTab);
  }
}, [route.params?.activeTab]);

  // Fetch handyman profile and address
  useEffect(() => {
    fetchData();
    fetchProfileImage();
  }, [fetchData,fetchProfileImage],);
  
  const fetchProfileImage=async()=>
    {
      try{
       const fetchedHandymanId=await AsyncStorage.getItem('handymanId');
        const fetchedProfileImage=await 
               axios.get(`${BASE_URL}/Profile/HandymanProfile/handymanId?handymanId=${fetchedHandymanId}`
        );
      const profile = fetchedProfileImage.data.HandymanProfile;

        if(profile && profile.userimage){
         setProfileImage({
          data: profile.userimage,
          type: profile.image_content_type,
        });
      } else {
        setProfileImage(null);
      }
    }catch(error){
      console.error('Error fetching profile image:', error);
    }


  };
  const fetchData = async () => {
      try {
        const storedData = await AsyncStorage.getItem('userData');
        const parsedData = storedData ? JSON.parse(storedData) : null;

      
        if (!parsedData?.email) {
          console.warn('No stored handyman data found.');
          setError('User data not found');
          setLoading(false);
          return;
        }

        const email = parsedData.email;
        const response = await axios.get(`${BASE_URL}/UserApi/GetEmail?email=${email}`);

        console.log('Fetched Handyman Data: ', response.data);

        const data = response.data?.data || response.data;
        setUserData(data);

        if (data?.locationlat && data?.locationlong) {
          await getReadableAddress(data.locationlat, data.locationlong);
        } else {
          setAddress('📍Location not found');
        }

        setLoading(false);
      } catch (err) {
        console.error('Error fetching handyman data: ', err);
        setError('Failed to fetch user details');
        setLoading(false);
      }
    };

  const getReadableAddress = async (lat, lng) => {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=en`;

    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'HandymanServices/1.0 (handymanservices@example.com)',
        },
      });

      if (response.status === 200 && response.data?.display_name) {
        const fullAddress = response.data.display_name;
        const shortAddress = shortenAddress(fullAddress);
        setAddress(`📍${shortAddress}`);
      } else {
        setAddress('📍Unknown Location');
      }
    } catch (error) {
      console.error('Error fetching OSM address:', error);
      setAddress('📍Location not available (Network Issue)');
    }
  };

  // Helper to shorten OSM address
  const shortenAddress = (fullAddress) => {
    const parts = fullAddress.split(',').map((p) => p.trim());
    if (parts.length >= 3) {
      return parts.slice(-3).join(', ');
    }
    return fullAddress;
  };

  // const handleLogout = async () => {
  //   Alert.alert('Logout', 'Are you sure you want to logout?', [
  //     { text: 'Cancel', style: 'cancel' },
  //     {
  //       text: 'Logout',
  //       onPress: async () => {
  //         await AsyncStorage.multiRemove([
  //           'isAuthenticated',
  //           'userRole',
  //           'userId',
  //           'userEmail',
  //           'handymanId',
  //           'status',
  //           'authToken',
  //           'userData',
  //         ]);
  //         navigation.navigate('Login');
  //       },
  //     },
  //   ]);
  // };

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
      {/* <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" /> */}

      {/* Header */}
      {isProfile==false && 
      (
        <LinearGradient
        colors={['#4ECAEF', '#0096FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
      {/* <View style={styles.header}> */}
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            {/* <Text style={styles.avatarIcon}>👤</Text> */}
            <Image
                        source={
                          profileImage
                            ? { uri: `data:${profileImage.type};base64,${profileImage.data}` }
                            : require('../../../assets/images/default_avatar.png')
                        }
                        style={styles.avatar}
                      />
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{userData?.FullName || 'User'}</Text>
            <Text style={styles.userLocation}>{address}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={()=> navigation.navigate('HandymanRequest')} style={styles.notificationButton}>
          <Text style={styles.notificationIcon}>🔔</Text>
          {/* <MaterialCommunityIcons name="bell-outline" size={24} color="#fff"  
          style={styles.notificationIcon}/> */}
        </TouchableOpacity>
      {/* </View> */}
      </LinearGradient>
    )}

      {/* Dynamic Content */}
      <View style={styles.contentContainer}>
        {activeTab === 'ScheduleScreen' && <ScheduleScreen userData={userData} address={address} />}
        {activeTab === 'ServiceScreen' && <ServicesScreen userData={userData} address={address} />}
        {activeTab === 'handymanBookings' && <HandymanBookings userData={userData} address={address} />}
        {activeTab === 'handymanProfile' && <HandymanProfile userData={userData} address={address} />}
      </View>

      {/* Bottom Nav */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={[styles.navItem, activeTab === 'ScheduleScreen' && styles.navItemActive]}
          onPress={() => {
            setIsProfile(false);
            setActiveTab('ScheduleScreen')}}
        >
          <SvgXml xml={handymanBookingsIcon} width={24} height={24} color={activeTab === 'ScheduleScreen' ? '#fff' : '#999'} />
          {activeTab === 'ScheduleScreen' && <Text style={styles.navText}>Schedule</Text>}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navItem, activeTab === 'ServiceScreen' && styles.navItemActive]}
          onPress={() => {setIsProfile(false);
            setActiveTab('ServiceScreen')}}
        >
          <SvgXml xml={ServiceScreenIcon} width={24} height={24} color={activeTab === 'ServiceScreen' ? '#fff' : '#999'} />
          {activeTab === 'ServiceScreen' && <Text style={styles.navText}>Services</Text>}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navItem, activeTab === 'handymanBookings' && styles.navItemActive]}
          onPress={() => {
            setIsProfile(false);
            setActiveTab('handymanBookings')}}
        >
          <SvgXml xml={scheduleIcon} width={24} height={24} color={activeTab === 'handymanBookings' ? '#fff' : '#999'} />
          {activeTab === 'handymanBookings' && <Text style={styles.navText}>Bookings</Text>}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navItem, activeTab === 'handymanProfile' && styles.navItemActive]}
          onPress={() => {
          setIsProfile(true);
          setActiveTab('handymanProfile')}}
        >
          <SvgXml xml={profileIcon} width={24} height={24} color={activeTab === 'handymanProfile' ? '#fff' : '#999'} />
          {activeTab === 'handymanProfile' && <Text style={styles.navText}>Profile</Text>}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E8F4F8' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#E8F4F8' },
  loadingText: { marginTop: 12, fontSize: 16, color: '#666' },
  header: {
    backgroundColor: '#4ECAEF',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  profileSection: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarIcon: { fontSize: 28 },
  userInfo: { justifyContent: 'center', flex: 1 },
  userName: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginBottom: 2 },
  userLocation: { fontSize: 12, color: '#fff' },
  notificationButton: { padding: 8 },
  notificationIcon: { fontSize: 24 },
  contentContainer: { flex: 1 },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  navItem: { alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  navItemActive: {
    backgroundColor: '#27B0F7',
    borderRadius: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  navText: { color: '#fff', fontSize: 14, fontWeight: '600', marginLeft: 8 },
});
