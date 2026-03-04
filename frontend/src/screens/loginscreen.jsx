import React, { useState, useEffect, useRef } from 'react';
import {
  Text,
  View,
  TextInput,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Animated,
  Dimensions,
  BackHandler,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { BASE_URL } from '../config/apiconfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

// Constants for animation timing
const ANIMATION_DURATION = 800;
const SPRING_CONFIG = { friction: 8, tension: 40, useNativeDriver: true };

export default function LoginScreen() {
  // Form state
  const [email, setEmail] = useState('haris.khan@gmail.com');
  const [password, setPassword] = useState('pass123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  // Loading states
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  const navigation = useNavigation();

  // Animation refs - initialized once for performance
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;

  // Check for existing login on mount
  useEffect(() => {
    checkExistingLogin();
    
    // Prevent back button on Android (since this is login screen)
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => backHandler.remove();
  }, []);

  // Run entrance animations after auth check completes
  useEffect(() => {
    if (!isCheckingAuth) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: ANIMATION_DURATION,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, { toValue: 0, ...SPRING_CONFIG }),
        Animated.spring(logoScale, { toValue: 1, ...SPRING_CONFIG }),
      ]).start();
    }
  }, [isCheckingAuth]);

  /**
   * Check if user is already logged in via AsyncStorage
   * If credentials exist, navigate directly to appropriate dashboard
   */
  const checkExistingLogin = async () => {
    try {
      const [userData, userRole] = await Promise.all([
        AsyncStorage.getItem('userData'),
        AsyncStorage.getItem('userRole'),
      ]);

      if (userData && userRole) {
        console.log('User already authenticated, navigating to dashboard...');
        navigateBasedOnRole(userRole);
      } else {
        setIsCheckingAuth(false);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setIsCheckingAuth(false);
    }
  };

  /**
   * Navigate user to appropriate screen based on their role
   * @param {string} userRole - The role of the authenticated user
   */
  const navigateBasedOnRole = (userRole) => {
    const roleRouteMap = {
      handyman: 'HandymanNavbar',
      admin: 'AdminDashboard',
      customer: 'CustomerNavbar',
      institute: 'InstituteDashboard',
    };

    const route = roleRouteMap[userRole.toLowerCase()];
    if (route) {
      navigation.replace(route);
    } else {
      console.error('Unknown user role:', userRole);
      Alert.alert('Error', 'Invalid user role');
    }
  };

  /**
   * Save user data to AsyncStorage after successful login
   * @param {Object} user - User data from API response
   */
  const saveUserData = async (user) => {
    const storageOperations = [
      ['userData', JSON.stringify(user)],
      ['userEmail', user.email],
      ['userId', user.user_id.toString()],
      ['userRole', user.role],
    ];

    // Add role-specific IDs
    const roleKey = `${user.role.toLowerCase()}Id`;
    if (user[roleKey]) {
      storageOperations.push([roleKey, user[roleKey].toString()]);
    }

    await Promise.all(
      storageOperations.map(([key, value]) => AsyncStorage.setItem(key, value))
    );
  };

  /**
   * Handle login form submission
   * Validates input, calls API, saves data, and navigates on success
   */
  const handleLogin = async () => {
    // Validate input
    if (!email.trim() || !password.trim()) {
      Alert.alert('Validation Error', 'Please enter both email and password');
      return;
    }

    setIsLoggingIn(true);

    try {
      // Call login API
      const response = await axios.post(
        `${BASE_URL}/UserApi/LoginAuthentication`,
        { email: email.trim(), password }
      );

      console.log('Login API response:', response.data);

      // Handle successful login
      if (response.data.status === 'success') {
        const user = response.data.data;

        // Save user data to local storage
        await saveUserData(user);
        console.log('User data saved successfully');

        // Navigate to appropriate screen
        navigateBasedOnRole(user.role);
      } 
      // Handle failed login
      else {
        Alert.alert(
          'Login Failed',
          response.data.message || 'Invalid email or password'
        );
      }
    } catch (error) {
      console.error('Login error:', error);
      
      // Provide user-friendly error messages
      if (error.response) {
        // Server responded with error
        Alert.alert(
          'Login Failed',
          error.response.data?.message || 'Invalid credentials'
        );
      } else if (error.request) {
        // No response received
        Alert.alert(
          'Connection Error',
          'Could not connect to the server. Please check your internet connection.'
        );
      } else {
        // Other errors
        Alert.alert('Error', 'An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Show loading screen while checking authentication
  if (isCheckingAuth) {
    return (
      <LinearGradient
        colors={['#4ECAEF', '#1E88E5', '#0D47A1']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.loadingContainer}
      >
        <ActivityIndicator size="large" color="#fff" />
        <Text style={styles.loadingText}>Checking authentication...</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={['#4ECAEF', '#1E88E5', '#0D47A1']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.fullScreen}
    >
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContent}
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Decorative background circles */}
          <View style={styles.circle1} />
          <View style={styles.circle2} />

          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {/* Logo and welcome section */}
            <Animated.View
              style={[
                styles.logoSection,
                { transform: [{ scale: logoScale }] },
              ]}
            >
              <Image
                source={require('../../assets/images/handymanlogo.png')}
                style={styles.logo}
                resizeMode="contain"
              />
              <Text style={styles.welcomeText}>Welcome Back!</Text>
              <Text style={styles.subtitleText}>Sign in to continue</Text>
            </Animated.View>

            {/* Login form card */}
            <View style={styles.formCard}>
              {/* Email input field */}
              <View style={styles.inputContainer}>
                <View style={styles.inputIconContainer}>
                  <Icon name="email-outline" size={20} color="#64B5F6" />
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    placeholder="Email address"
                    placeholderTextColor="#90A4AE"
                    autoCapitalize="none"
                    editable={!isLoggingIn}
                  />
                </View>
              </View>

              {/* Password input field */}
              <View style={styles.inputContainer}>
                <View style={styles.inputIconContainer}>
                  <Icon name="lock-outline" size={20} color="#64B5F6" />
                  <TextInput
                    style={styles.input}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    placeholder="Password"
                    placeholderTextColor="#90A4AE"
                    editable={!isLoggingIn}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeIcon}
                    disabled={isLoggingIn}
                  >
                    <Icon
                      name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                      size={22}
                      color="#64B5F6"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Remember me checkbox and forgot password link */}
              <View style={styles.optionsRow}>
                <TouchableOpacity
                  style={styles.rememberMeContainer}
                  onPress={() => setRememberMe(!rememberMe)}
                  activeOpacity={0.7}
                  disabled={isLoggingIn}
                >
                  <View
                    style={[
                      styles.checkbox,
                      rememberMe && styles.checkboxChecked,
                    ]}
                  >
                    {rememberMe && <Icon name="check" size={16} color="#fff" />}
                  </View>
                  <Text style={styles.rememberText}>Remember me</Text>
                </TouchableOpacity>

                <TouchableOpacity disabled={isLoggingIn}>
                  <Text style={styles.forgotText}>Forgot Password?</Text>
                </TouchableOpacity>
              </View>

              {/* Login button with gradient */}
              <TouchableOpacity
                style={styles.loginBtn}
                onPress={handleLogin}
                disabled={isLoggingIn}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#FF9800', '#F57C00']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.loginGradient}
                >
                  {isLoggingIn ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Text style={styles.loginText}>Login</Text>
                      <Icon name="arrow-right" size={20} color="#fff" />
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Social login buttons */}
              <View style={styles.socialContainer}>
                <TouchableOpacity
                  style={styles.socialBtn}
                  activeOpacity={0.7}
                  disabled={isLoggingIn}
                >
                  <Icon name="google" size={24} color="#DB4437" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.socialBtn}
                  activeOpacity={0.7}
                  disabled={isLoggingIn}
                >
                  <Icon name="facebook" size={24} color="#4267B2" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.socialBtn}
                  activeOpacity={0.7}
                  disabled={isLoggingIn}
                >
                  <Icon name="apple" size={24} color="#000" />
                </TouchableOpacity>
              </View>

              {/* Sign up link */}
              <View style={styles.signupContainer}>
                <Text style={styles.signupText}>Don't have an account? </Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('SignupScreen')}
                  disabled={isLoggingIn}
                >
                  <Text style={styles.signupLink}>Sign Up</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        </View>
      </KeyboardAwareScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  // Layout containers
  fullScreen: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  content: {
    flex: 1,
  },

  // Decorative background elements
  circle1: {
    position: 'absolute',
    width: width * 0.6,
    height: width * 0.6,
    borderRadius: width * 0.3,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    top: -width * 0.2,
    right: -width * 0.2,
  },
  circle2: {
    position: 'absolute',
    width: width * 0.4,
    height: width * 0.4,
    borderRadius: width * 0.2,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    bottom: -width * 0.1,
    left: -width * 0.15,
  },

  // Logo section styles
  logoSection: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  logo: {
    width: 220,
    height: 220,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 5,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitleText: {
    fontSize: 16,
    color: '#E3F2FD',
    fontWeight: '500',
  },

  // Form card styles
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 30,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },

  // Input field styles
  inputContainer: {
    marginBottom: 18,
  },
  inputIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F8FA',
    borderRadius: 15,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#E1E8ED',
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 15,
    color: '#263238',
    marginLeft: 10,
  },
  eyeIcon: {
    padding: 5,
  },

  // Options row (remember me + forgot password)
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  rememberMeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#64B5F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  checkboxChecked: {
    backgroundColor: '#64B5F6',
  },
  rememberText: {
    fontSize: 14,
    color: '#546E7A',
    fontWeight: '500',
  },
  forgotText: {
    fontSize: 14,
    color: '#1E88E5',
    fontWeight: '600',
  },

  // Login button styles
  loginBtn: {
    borderRadius: 15,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#FF9800',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  loginGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  loginText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  // Divider styles
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E1E8ED',
  },
  dividerText: {
    marginHorizontal: 15,
    fontSize: 14,
    color: '#90A4AE',
    fontWeight: '600',
  },

  // Social login styles
  socialContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 15,
    marginBottom: 25,
  },
  socialBtn: {
    width: 55,
    height: 55,
    borderRadius: 15,
    backgroundColor: '#F5F8FA',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E1E8ED',
  },

  // Sign up link styles
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    fontSize: 15,
    color: '#546E7A',
    fontWeight: '500',
  },
  signupLink: {
    fontSize: 15,
    color: '#1E88E5',
    fontWeight: '700',
  },

  // Loading state styles
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 15,
    fontWeight: '500',
  },
});