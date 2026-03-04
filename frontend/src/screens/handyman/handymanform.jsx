import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';
import axios from 'axios';
import { BASE_URL } from '../../config/apiconfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HandymanForm({ currentLocation }) {
  const navigation = useNavigation();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [locationName, setLocationName] = useState('Your Location');
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    fname: '',
    lname: '',
    email: '',
    password: '',
    confirmPassword: '',
    latitude: null,
    longitude: null,
    contact: '',
    role: 'Handyman',
    userimage: '',
    CNIC: '',
    radius: '5',
  });

  useEffect(() => {
    if (currentLocation) {
      console.log('Current Location in HandymanForm:', currentLocation);
      setLocationName(currentLocation.name);
      
      setFormData(prevData => ({
        ...prevData,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
      }));
      
      console.log('Location name set to:', currentLocation.name);
      console.log('Location Lat set to:', currentLocation.latitude);
      console.log('Location Long set to:', currentLocation.longitude);
    }
  }, [currentLocation]);

  const handleChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async () => {
    console.log('SignUp Pressed with Form Data:', formData);
    
    if (!formData.fname.trim()) {
      Alert.alert('Error', 'First name is required.');
      return;
    }

    if (!formData.lname.trim()) {
      Alert.alert('Error', 'Last name is required.');
      return;
    }

    if (!formData.CNIC.trim()) {
      Alert.alert('Error', 'CNIC is required.');
      return;
    }

    if (formData.CNIC.length !== 13 || !/^\d{13}$/.test(formData.CNIC)) {
      Alert.alert('Error', 'CNIC must be exactly 13 digits.');
      return;
    }

    if (!formData.email.trim()) {
      Alert.alert('Error', 'Email is required.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      Alert.alert('Error', 'Please enter a valid email address.');
      return;
    }

    if (!formData.password.trim()) {
      Alert.alert('Error', 'Password is required.');
      return;
    }

    if (formData.password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long.');
      return;
    }

    if (!formData.confirmPassword.trim()) {
      Alert.alert('Error', 'Confirm Password is required.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert('Error', 'Passwords do not match!');
      return;
    }

    if (!formData.contact.trim()) {
      Alert.alert('Error', 'Contact number is required.');
      return;
    }

    if (!/^\d{11}$/.test(formData.contact)) {
      Alert.alert('Error', 'Contact number must be 11 digits.');
      return;
    }

    if (!formData.latitude || !formData.longitude) {
      Alert.alert('Error', 'Please select a location from the map.');
      return;
    }

    if (!formData.radius.trim() || isNaN(formData.radius) || parseFloat(formData.radius) <= 0) {
      Alert.alert('Error', 'Please enter a valid radius in kilometers.');
      return;
    }

    const payload = {
      fname: formData.fname,
      lname: formData.lname,
      email: formData.email,
      password: formData.password,
      latitude: formData.latitude,
      longitude: formData.longitude,
      contact: formData.contact,
      role: formData.role,
      userimage: formData.userimage,
      CNIC: formData.CNIC,
    };

    setIsLoading(true);

    try {
      console.log('Submitting payload:', payload);
      const response = await axios.post(
        `${BASE_URL}/UserApi/PostUser`,
        payload,
        {
          headers: { 'Content-Type': 'application/json' },
        }
      );

      console.log('Signup success:', response.data);

      if (response.data.status === 'success') {
        const user = response.data.data;

        await AsyncStorage.setItem('userData', user ? JSON.stringify(user) : '');
        await AsyncStorage.setItem('userEmail', user.email);
        await AsyncStorage.setItem('userId', user.user_id.toString());
        await AsyncStorage.setItem('userRole', user.role);
        await AsyncStorage.setItem('handymanId', user.handymanId);

        console.log('User data saved locally:', user);

        Alert.alert('Success', 'Handyman account created successfully!');
        navigation.replace('HandymanNavbar');
      }
    } catch (error) {
      let message = 'Signup failed';

      if (error.response?.data?.errors) {
        message = error.response.data.errors.join('\n');
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (
        error.response?.status === 409 ||
        error.response?.data?.includes('already exists')
      ) {
        message = 'Email already exists. Try another one.';
      } else if (error.message === 'Network Error') {
        message = 'Network error. Check your internet connection.';
      }

      Alert.alert('Error', message);
      console.error('Full error:', error.response || error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.formCard}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.formTitle}>Handyman Registration</Text>
        <Text style={styles.formSubtitle}>Fill in your details to get started</Text>

        {/* Name Row */}
        <View style={styles.rowContainer}>
          <View style={styles.halfInput}>
            <Text style={styles.label}>First Name</Text>
            <View style={styles.inputWrapper}>
              <MaterialIcons name="person-outline" size={20} color="#64B5F6" style={styles.inputIcon} />
              <TextInput
                placeholder="Ali"
                placeholderTextColor="#90A4AE"
                value={formData.fname}
                onChangeText={text => handleChange('fname', text)}
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.halfInput}>
            <Text style={styles.label}>Last Name</Text>
            <View style={styles.inputWrapper}>
              <MaterialIcons name="person-outline" size={20} color="#64B5F6" style={styles.inputIcon} />
              <TextInput
                placeholder="Raza"
                placeholderTextColor="#90A4AE"
                value={formData.lname}
                onChangeText={text => handleChange('lname', text)}
                style={styles.input}
              />
            </View>
          </View>
        </View>

        {/* CNIC */}
        <Text style={styles.label}>CNIC Number</Text>
        <View style={styles.inputWrapper}>
          <MaterialIcons name="badge" size={20} color="#64B5F6" style={styles.inputIcon} />
          <TextInput
            placeholder="3710404694215"
            placeholderTextColor="#90A4AE"
            value={formData.CNIC}
            onChangeText={text => handleChange('CNIC', text)}
            style={styles.input}
            keyboardType="phone-pad"
            maxLength={13}
          />
        </View>

        {/* Email */}
        <Text style={styles.label}>Email Address</Text>
        <View style={styles.inputWrapper}>
          <MaterialIcons name="email" size={20} color="#64B5F6" style={styles.inputIcon} />
          <TextInput
            placeholder="you@example.com"
            placeholderTextColor="#90A4AE"
            value={formData.email}
            onChangeText={text => handleChange('email', text)}
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* Password */}
        <Text style={styles.label}>Password</Text>
        <View style={styles.inputWrapper}>
          <MaterialIcons name="lock-outline" size={20} color="#64B5F6" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Enter password"
            placeholderTextColor="#90A4AE"
            secureTextEntry={!showPassword}
            value={formData.password}
            onChangeText={value => handleChange('password', value)}
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon}
          >
            <MaterialIcons
              name={showPassword ? 'visibility' : 'visibility-off'}
              size={22}
              color="#64B5F6"
            />
          </TouchableOpacity>
        </View>

        {/* Confirm Password */}
        <Text style={styles.label}>Confirm Password</Text>
        <View style={styles.inputWrapper}>
          <MaterialIcons name="lock-outline" size={20} color="#64B5F6" style={styles.inputIcon} />
          <TextInput
            placeholder="Re-enter password"
            placeholderTextColor="#90A4AE"
            value={formData.confirmPassword}
            onChangeText={text => handleChange('confirmPassword', text)}
            style={styles.input}
            secureTextEntry={!showConfirmPassword}
          />
          <TouchableOpacity
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            style={styles.eyeIcon}
          >
            <MaterialIcons
              name={showConfirmPassword ? 'visibility' : 'visibility-off'}
              size={22}
              color="#64B5F6"
            />
          </TouchableOpacity>
        </View>

        {/* Contact */}
        <Text style={styles.label}>Contact Number</Text>
        <View style={styles.inputWrapper}>
          <MaterialIcons name="phone" size={20} color="#64B5F6" style={styles.inputIcon} />
          <TextInput
            placeholder="03001234567"
            placeholderTextColor="#90A4AE"
            value={formData.contact}
            onChangeText={text => handleChange('contact', text)}
            style={styles.input}
            keyboardType="phone-pad"
            maxLength={11}
          />
        </View>

        {/* Location */}
        <Text style={styles.label}>Service Location</Text>
        <TouchableOpacity 
          style={styles.locationButton}
          onPress={() => navigation.navigate('Map', { userRole: formData.role })}
        >
          <MaterialIcons name="location-on" size={20} color="#64B5F6" style={styles.inputIcon} />
          <Text style={[styles.locationText, locationName !== 'Your Location' && styles.locationTextSelected]}>
            {locationName}
          </Text>
          <MaterialIcons name="chevron-right" size={24} color="#90A4AE" />
        </TouchableOpacity>

        {/* Radius */}
        <Text style={styles.label}>Service Radius (Km)</Text>
        <View style={styles.inputWrapper}>
          <MaterialIcons name="radar" size={20} color="#64B5F6" style={styles.inputIcon} />
          <TextInput
            placeholder="Enter radius (e.g., 5)"
            placeholderTextColor="#90A4AE"
            value={formData.radius}
            onChangeText={text => handleChange('radius', text)}
            style={styles.input}
            keyboardType="numeric"
          />
        </View>

        {/* Hidden Role */}
        <TextInput
          value="Handyman"
          onChangeText={text => handleChange('role', text)}
          style={{ display: 'none' }}
        />

        {/* Sign Up Button */}
        <TouchableOpacity
          onPress={handleSubmit}
          style={styles.signUpButton}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#FF9800', '#F57C00']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.signUpGradient}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Text style={styles.signUpButtonText}>Create Account</Text>
                <MaterialIcons name="arrow-forward" size={20} color="#fff" />
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>

        {/* Login Link */}
        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('LoginScreen')}>
            <Text style={styles.loginLink}>Log In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 25,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 10,
  },
  scrollContent: {
    paddingBottom: 10,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#263238',
    textAlign: 'center',
    marginBottom: 5,
  },
  formSubtitle: {
    fontSize: 14,
    color: '#546E7A',
    textAlign: 'center',
    marginBottom: 25,
  },
  rowContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 0,
  },
  halfInput: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#546E7A',
    marginBottom: 8,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F8FA',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E1E8ED',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 15,
    color: '#263238',
  },
  eyeIcon: {
    padding: 5,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F8FA',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E1E8ED',
    minHeight: 48,
  },
  locationText: {
    flex: 1,
    fontSize: 15,
    color: '#90A4AE',
  },
  locationTextSelected: {
    color: '#263238',
    fontWeight: '500',
  },
  signUpButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 10,
    shadowColor: '#FF9800',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  signUpGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    gap: 8,
  },
  signUpButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  loginText: {
    fontSize: 14,
    color: '#546E7A',
  },
  loginLink: {
    fontSize: 14,
    color: '#1E88E5',
    fontWeight: '700',
  },
});