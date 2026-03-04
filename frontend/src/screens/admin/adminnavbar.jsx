import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../config/apiconfig';
import AdminDashboard from './admindashboard';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';

const homeIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 9.5L12 4l9 5.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>`;
const profileIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;

export default function AdminNavbar({ navigation, route }) {
  const [activeTab, setActiveTab] = useState('Home');
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const storedData = await AsyncStorage.getItem('userData');
        const parsed = storedData ? JSON.parse(storedData) : null;

        if (!parsed?.email) {
          setError('User data not found');
          setLoading(false);
          return;
        }

        const res = await axios.get(`${BASE_URL}/UserApi/GetEmail?email=${parsed.email}`);
        setUserData(res.data?.data || res.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch data');
        setLoading(false);
      }
    };
    fetchData();
  }, []);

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

  if (loading)
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4ECAEF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );

  if (error)
    return (
      <View style={styles.loadingContainer}>
        <Text style={{ color: 'red' }}>{error}</Text>
      </View>
    );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />
      
      {/* Header with Gradient */}
      <LinearGradient
        colors={['#4ECAEF', '#0096FF']}
        // start={{ x: 0, y: 0 }}
        // end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.adminSection}>
            <View style={styles.iconContainer}>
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

      {/* Content */}
      <View style={styles.contentContainer}>
        {activeTab === 'Home' && <AdminDashboard />}
        {activeTab === 'Profile' && (
          <View style={styles.centered}>
            <Text style={{ fontSize: 18, color: '#333' }}>Admin Profile</Text>
          </View>
        )}
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        {/* <TouchableOpacity
          style={[styles.navItem, activeTab === 'Home' && styles.navItemActive]}
          onPress={() => setActiveTab('Home')}
        >
          <SvgXml xml={homeIcon} width={24} height={24} color={activeTab === 'Home' ? '#fff' : '#999'} />
          {activeTab === 'Home' && <Text style={styles.navText}>Home</Text>}
        </TouchableOpacity> */}

        {/* <TouchableOpacity
          style={[styles.navItem, activeTab === 'Profile' && styles.navItemActive]}
          onPress={() => setActiveTab('Profile')}
        >
          <SvgXml xml={profileIcon} width={24} height={24} color={activeTab === 'Profile' ? '#fff' : '#999'} />
          {activeTab === 'Profile' && <Text style={styles.navText}>Profile</Text>}
        </TouchableOpacity> */}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#E8F4F8' 
  },
  loadingContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    backgroundColor: '#E8F4F8' 
  },
  loadingText: { 
    marginTop: 12, 
    fontSize: 16, 
    color: '#666' 
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  adminSection: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    flex: 1 
  },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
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
    fontSize: 18, 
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
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  contentContainer: { 
    flex: 1 
  },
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
  navItem: { 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 12 
  },
  navItemActive: {
    backgroundColor: '#27B0F7',
    borderRadius: 20,
    paddingHorizontal: 120,
    flexDirection: 'row',
    alignItems: 'center',
  },
  navText: { 
    color: '#fff', 
    fontSize: 14, 
    fontWeight: '600', 
    marginLeft: 8 
  },
  centered: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
});