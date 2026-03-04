import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import axios from 'axios';
import { BASE_URL } from '../../../config/apiconfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LinearGradient from 'react-native-linear-gradient';

export default function HandymanEditProfile() {
  const navigation = useNavigation();
  const route = useRoute();
  const { currentLocation,userRole } = route.params|| {};
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [locationName, setLocationName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [handymanId, setHandymanId] = useState(null);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  const [formData, setFormData] = useState({
    fname: '',
    lname: '',
    password: '',
    confirmPassword: '',
    latitude: null,
    longitude: null,
    contact_no: '',
    userId: '',
    handymanId: '',
  });

  // Capitalize first letter utility
  const capitalizeFirst = useCallback((text) => {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }, []);

  // Load user data on mount
  useEffect(() => {
    loadUserData();
    startAnimations();
  }, []);

  // Handle location from Map screen
  useEffect(() => {
    if (route.params?.currentLocation) {
      const { currentLocation } = route.params;
      console.log('Received location from Map:', currentLocation);
      
      setLocationName(currentLocation.name);
      setFormData(prevData => ({
        ...prevData,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
      }));
    }
  }, [route.params?.currentLocation]);

  const startAnimations = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const loadUserData = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      const storedHandymanId = await AsyncStorage.getItem('handymanId');
      
      if (!userId) {
        console.error('No userId found');
        setIsLoading(false);
        return;
      }

      setHandymanId(storedHandymanId);

      // Get handyman profile with image
      const response = await axios.get(
        `${BASE_URL}/Profile/HandymanProfile/handymanId?handymanId=${storedHandymanId}`
      );

      const profile = response.data.HandymanProfile;

      setFormData({
        fname: profile.fname || '',
        lname: profile.lname || '',
        password: '',
        confirmPassword: '',
        latitude: profile.latitude || null,
        longitude: profile.longitude || null,
        contact_no: profile.contact || '',
        userId: userId || '',
        handymanId: storedHandymanId || '',
      });

      // Set profile image
      if (profile.userimage && profile.image_content_type) {
        setProfileImage({
          data: profile.userimage,
          type: profile.image_content_type,
        });
      } else {
        setProfileImage(null);
      }

      // Set location name if coordinates exist
      if (profile.latitude && profile.longitude) {
        reverseGeocode(profile.latitude, profile.longitude);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setIsLoading(false);
    }
  };

  const reverseGeocode = async (latitude, longitude) => {
    try {
      const res = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1&accept-language=en`,
        {
          headers: {
            'User-Agent': 'HandymanApp/1.0',
          },
        }
      );
      
      const addr = res.data?.address || {};
      const shortAddress = [
        addr.tourism,
        addr.name,
        addr.park,
        addr.building,
        addr.amenity,
        addr.house_number,
        addr.highway,
        addr.road,
        addr.suburb,
        addr.city,
      ]
        .filter(Boolean)
        .join(', ');

      setLocationName(shortAddress || 'Location not found');
    } catch (err) {
      console.log('Reverse geocoding error:', err.message);
      setLocationName('Location not available');
    }
  };

  const handleChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSaveDetails = async () => {
    // Validation
    if (!formData.fname.trim()) {
      Alert.alert('Error', 'First name is required.');
      return;
    }

    if (!formData.lname.trim()) {
      Alert.alert('Error', 'Last name is required.');
      return;
    }

    if (!formData.contact_no.trim()) {
      Alert.alert('Error', 'Contact number is required.');
      return;
    }

    if (!/^\d{11}$/.test(formData.contact_no)) {
      Alert.alert('Error', 'Contact number must be 11 digits.');
      return;
    }

    // Password validation (only if user wants to change password)
    if (formData.password.trim()) {
      if (formData.password.length < 6) {
        Alert.alert('Error', 'Password must be at least 6 characters long.');
        return;
      }

      if (!formData.confirmPassword.trim()) {
        Alert.alert('Error', 'Please confirm your password.');
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        Alert.alert('Error', 'Passwords do not match!');
        return;
      }
    }

    if (!formData.latitude || !formData.longitude) {
      Alert.alert('Error', 'Please select a location from the map.');
      return;
    }

    setIsSaving(true);

    // Build payload
    const payload = {
      userId: formData.userId,
      fname: formData.fname,
      lname: formData.lname,
      contact: formData.contact_no,
      latitude: formData.latitude,
      longitude: formData.longitude,
    };

    // Only include password if it's being changed
    if (formData.password.trim()) {
      payload.password = formData.password;
    }

    try {
      console.log('Updating profile with payload:', payload);
      
      // Replace with your actual API endpoint for updating profile
      const response = await axios.put(
        `${BASE_URL}/UserApi/UpdateUser/${formData.userId}`,
        payload,
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );

      console.log('Update success:', response.data);

      if (response.data.status === 'success') {
        // Update AsyncStorage
        const updatedUser = {
          ...JSON.parse(await AsyncStorage.getItem('userData')),
          fname: formData.fname,
          lname: formData.lname,
          contact: formData.contact_no,
          latitude: formData.latitude,
          longitude: formData.longitude,
        };
        
        await AsyncStorage.setItem('userData', JSON.stringify(updatedUser));

        Alert.alert('Success', 'Profile updated successfully!', [
          {
            text: 'OK',
            onPress: () => {
              // Clear password fields
              setFormData(prev => ({
                ...prev,
                password: '',
                confirmPassword: '',
              }));
              navigation.goBack();
            },
          },
        ]);
      }
    } catch (error) {
      let message = 'Failed to update profile';

      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message === 'Network Error') {
        message = 'Network error. Check your internet connection.';
      }

      Alert.alert('Error', message);
      console.error('Update error:', error.response || error);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4ECAEF" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      {/* Header */}
      <Animated.View
        style={[
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }
        ]}
      >
        <LinearGradient
          colors={['#4ECAEF', '#0096FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <MaterialIcons name="arrow-back" size={28} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Edit Profile</Text>

          <View style={styles.placeholder} />
        </LinearGradient>
      </Animated.View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [
              { translateY: slideAnim },
              { scale: scaleAnim },
            ],
          }}
        >
          {/* Profile Image */}
          <View style={styles.profileIconContainer}>
            <View style={styles.avatarContainer}>
              <Image
                source={
                  profileImage
                    ? { uri: `data:${profileImage.type};base64,${profileImage.data}` }
                    : require('../../../../assets/images/default_avatar.png')
                }
                style={styles.avatar}
              />
            </View>
          </View>

          {/* First Name */}
          <Text style={styles.label}>First Name</Text>
          <View style={styles.inputContainer}>
            <MaterialIcons name="person-outline" size={20} color="#0096FF" style={styles.inputIcon} />
            <TextInput
              placeholder="Enter first name"
              placeholderTextColor={'#aaa'}
              value={formData.fname}
              onChangeText={text => handleChange('fname', text)}
              style={styles.input}
            />
          </View>

          {/* Last Name */}
          <Text style={styles.label}>Last Name</Text>
          <View style={styles.inputContainer}>
            <MaterialIcons name="person-outline" size={20} color="#0096FF" style={styles.inputIcon} />
            <TextInput
              placeholder="Enter last name"
              placeholderTextColor={'#aaa'}
              value={formData.lname}
              onChangeText={text => handleChange('lname', text)}
              style={styles.input}
            />
          </View>

          {/* Contact No */}
          <Text style={styles.label}>Contact Number</Text>
          <View style={styles.inputContainer}>
            <MaterialIcons name="phone" size={20} color="#0096FF" style={styles.inputIcon} />
            <TextInput
              placeholder="+92 300 0000000"
              placeholderTextColor={'#aaa'}
              value={formData.contact_no}
              onChangeText={text => handleChange('contact_no', text)}
              style={styles.input}
              keyboardType="phone-pad"
              maxLength={11}
            />
          </View>

          {/* Location */}
          <Text style={styles.label}>Location</Text>
          <View style={styles.locationContainer}>
            <MaterialIcons name="location-on" size={20} color="#0096FF" style={styles.inputIcon} />
            <TextInput
              style={styles.inputLocation}
              placeholder="Tap map icon to select location"
              placeholderTextColor="#aaa"
              value={locationName}
              editable={false}
            />
            <TouchableOpacity 
              onPress={() => navigation.navigate('EditLocationMap', { userRole: 'Handyman' })}
              style={styles.mapButton}
            >
              <Image
                source={require('../../../../assets/images/maps1.png')}
                style={styles.mapIcon}
              />
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Change Password (Optional)</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* New Password */}
          <Text style={styles.label}>New Password</Text>
          <View style={styles.passwordContainer}>
            <MaterialIcons name="lock-outline" size={20} color="#0096FF" style={styles.inputIcon} />
            <TextInput
              style={styles.inputPassword}
              placeholder="Enter new password"
              placeholderTextColor={'#aaa'}
              secureTextEntry={!showPassword}
              textContentType="password"
              autoComplete="off"
              value={formData.password}
              onChangeText={value => handleChange('password', value)}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.iconContainer}
            >
              <MaterialIcons
                name={showPassword ? 'visibility' : 'visibility-off'}
                size={24}
                color="#666"
              />
            </TouchableOpacity>
          </View>

          {/* Confirm Password */}
          <Text style={styles.label}>Confirm New Password</Text>
          <View style={styles.passwordContainer}>
            <MaterialIcons name="lock-outline" size={20} color="#0096FF" style={styles.inputIcon} />
            <TextInput
              placeholder="Re-enter new password"
              placeholderTextColor={'#aaa'}
              value={formData.confirmPassword}
              onChangeText={text => handleChange('confirmPassword', text)}
              style={styles.inputPassword}
              secureTextEntry={!showConfirmPassword}
            />
            <TouchableOpacity
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              style={styles.iconContainer}
            >
              <MaterialIcons
                name={showConfirmPassword ? 'visibility' : 'visibility-off'}
                size={24}
                color="#666"
              />
            </TouchableOpacity>
          </View>
          
          {/* Info Text */}
          <Text style={styles.infoText}>
            Leave password fields empty if you don't want to change your password
          </Text>

          {/* Save Button */}
          <TouchableOpacity 
            onPress={handleSaveDetails} 
            style={styles.saveButton}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <MaterialIcons name="save" size={24} color="#fff" style={styles.saveIcon} />
                <Text style={styles.saveButtonText}>Save Details</Text>
              </>
            )}
          </TouchableOpacity>

        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#E8F1F8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  placeholder: {
    width: 38,
  },
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#E8F1F8',
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E8F1F8',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#4ECAEF',
    fontWeight: '600',
  },
  profileIconContainer: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 10,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#fff',
    //borderWidth: ,
    borderColor: '#4ECAEF',
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 18,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    height: 54,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#e0f2fe',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 54,
    fontSize: 15,
    color: '#000',
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 18,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    height: 54,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#e0f2fe',
  },
  inputLocation: {
    flex: 1,
    height: 54,
    fontSize: 15,
    color: '#000',
  },
  mapButton: {
    padding: 5,
  },
  mapIcon: {
    width: 28,
    height: 28,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 18,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    paddingLeft: 15,
    borderWidth: 1,
    borderColor: '#e0f2fe',
  },
  inputPassword: {
    flex: 1,
    height: 54,
    fontSize: 15,
    color: '#000',
  },
  iconContainer: {
    paddingHorizontal: 15,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 25,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#bae6fd',
  },
  dividerText: {
    marginHorizontal: 15,
    fontSize: 14,
    color: '#0096FF',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#0096FF',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 10,
    shadowColor: '#0096FF',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveIcon: {
    marginRight: 8,
  },
  saveButtonText: {
    textAlign: 'center',
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
  },
  infoText: {
    textAlign: 'center',
    color: '#64748b',
    fontSize: 13,
    marginTop: 15,
    fontStyle: 'italic',
  },
});