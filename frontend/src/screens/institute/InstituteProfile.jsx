import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  StatusBar,
  Animated,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../config/apiconfig';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';

export default function InstituteProfile() {
  const navigation = useNavigation();

  const [instituteName, setInstituteName] = useState('');
  const [instituteEmail, setInstituteEmail] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [instituteId, setInstituteId] = useState(null);

  const fadeAnim = new Animated.Value(0);
  const slideAnim = new Animated.Value(30);

  // FETCH PROFILE
  const fetchInstituteProfile = useCallback(async () => {
    try {
      const fetchedInstituteId = await AsyncStorage.getItem('instituteId');
      console.log("Institute ID:", fetchedInstituteId);

      if (!fetchedInstituteId) return;

      setInstituteId(fetchedInstituteId);

      const response = await axios.get(
        `${BASE_URL}/Profile/InstituteProfile/${fetchedInstituteId}`
      );

      console.log("API PROFILE RESPONSE:", response.data);

      const profile = response.data.InstituteProfile;

      // FIXED — MATCH YOUR API FIELDS
      setInstituteName(`${profile.fname || ''} ${profile.lname || ''}`);
      setInstituteEmail(profile.email || '');

      // Start animations
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]).start();
    } catch (error) {
      console.error('Error fetching institute profile:', error);
      Alert.alert('Error', 'Failed to load institute profile');
    }
  }, []);

  useEffect(() => {
    fetchInstituteProfile();
  }, [fetchInstituteProfile]);

  // LOGOUT HANDLER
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

  return (
    <ScrollView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />

      <LinearGradient
        colors={['#4ECAEF', '#00A3E0']}
        style={styles.header}
      >
        <Text style={styles.profileText}>Institute Profile</Text>

        <Animated.View
          style={[
            styles.avatarContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.avatar}>
            <MaterialCommunityIcons
              name="office-building"
              size={50}
              color="#4ECAEF"
            />
          </View>
        </Animated.View>

        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          <Text style={styles.name}>
            {instituteName || 'Loading...'}
          </Text>

          <Text style={styles.email}>
            {instituteEmail}
          </Text>
        </Animated.View>
      </LinearGradient>

      <Animated.View
        style={[
          styles.menu,
          { opacity: fadeAnim },
        ]}
      >
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('EditInstituteProfile')}
        >
          <MaterialCommunityIcons name="pencil" size={22} color="#444" />
          <Text style={styles.menuText}>Edit Profile</Text>
          <MaterialCommunityIcons name="chevron-right" size={22} color="#777" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('ManageInstructors')}
        >
          <MaterialCommunityIcons name="account-group" size={22} color="#444" />
          <Text style={styles.menuText}>Manage Instructors</Text>
          <MaterialCommunityIcons name="chevron-right" size={22} color="#777" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('ViewCertifications')}
        >
          <MaterialCommunityIcons name="certificate" size={22} color="#444" />
          <Text style={styles.menuText}>Certifications</Text>
          <MaterialCommunityIcons name="chevron-right" size={22} color="#777" />
        </TouchableOpacity>

        <View style={styles.switchItem}>
          <View style={styles.switchLeft}>
            <MaterialCommunityIcons name="bell" size={22} color="#444" />
            <Text style={styles.menuText}>Notifications</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            thumbColor="#4ECAEF"
            trackColor={{ false: '#ddd', true: '#A8E4F7' }}
          />
        </View>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('SettingsScreen')}
        >
          <MaterialCommunityIcons name="cog" size={22} color="#444" />
          <Text style={styles.menuText}>Settings</Text>
          <MaterialCommunityIcons name="chevron-right" size={22} color="#777" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('HelpSupport')}
        >
          <MaterialCommunityIcons name="help-circle" size={22} color="#444" />
          <Text style={styles.menuText}>Help & Support</Text>
          <MaterialCommunityIcons name="chevron-right" size={22} color="#777" />
        </TouchableOpacity>

        <TouchableOpacity onPress={handleLogout} style={styles.logoutItem}>
          <MaterialCommunityIcons name="logout" size={22} color="#E74C3C" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </Animated.View>
    </ScrollView>
  );
}

// =====================
// STYLES
// =====================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FF' },
  header: {
    paddingTop: 40,
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    alignItems: 'center',
  },
  profileText: {
    fontSize: 22,
    color: '#fff',
    fontWeight: '700',
  },
  avatarContainer: { marginTop: 15 },
  avatar: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 60,
  },
  name: {
    marginTop: 12,
    fontSize: 20,
    color: '#fff',
    fontWeight: '700',
    textAlign: 'center',
  },
  email: {
    fontSize: 15,
    color: '#E8F9FF',
    textAlign: 'center',
    marginTop: 4,
  },
  menu: { padding: 20 },
  menuItem: {
    flexDirection: 'row',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    alignItems: 'center',
  },
  menuText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
  },
  switchItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  switchLeft: { flexDirection: 'row', alignItems: 'center' },
  logoutItem: {
    flexDirection: 'row',
    paddingVertical: 16,
    alignItems: 'center',
  },
  logoutText: {
    marginLeft: 10,
    fontSize: 16,
    color: '#E74C3C',
  },
});
