import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import HandymanForm from './handyman/handymanform';
import CustomerForm from './customer/customerform';
import { useNavigation, useRoute } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export default function SignupScreen() {
  const [selectedRole, setSelectedRole] = useState('customer');
  const navigation = useNavigation();
  const route = useRoute();
  const { currentLocation, userRole } = route.params || {};

  console.log('Current Location in SignupScreen:', currentLocation, userRole);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <LinearGradient
        colors={['#4ECAEF', '#1E88E5', '#0D47A1']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          {/* Back Button */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <View style={styles.backButtonCircle}>
              <MaterialIcons name="arrow-back" size={24} color="#1E88E5" />
            </View>
          </TouchableOpacity>

          {/* Logo Section */}
          <View style={styles.logoSection}>
            <View style={styles.logoContainer}>
              <Image
                source={
                  selectedRole === 'customer'
                    ? require('../../assets/images/customerlogo.png')
                    : require('../../assets/images/handymanlogo.png')
                }
                style={styles.image}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.welcomeText}>Create Account</Text>
            <Text style={styles.subtitleText}>Join us today!</Text>
          </View>

          {/* Role Selection Card */}
          <View style={styles.roleCard}>
            <Text style={styles.roleLabel}>I am a</Text>
            <View style={styles.radioRow}>
              {/* Customer Button */}
              <Pressable
                style={[
                  styles.roleButton,
                  selectedRole === 'customer' && styles.roleButtonSelected,
                ]}
                onPress={() => setSelectedRole('customer')}
              >
                <LinearGradient
                  colors={
                    selectedRole === 'customer'
                      ? ['#FF9800', '#F57C00']
                      : ['#fff', '#fff']
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.roleButtonGradient}
                >
                  <View style={styles.roleButtonContent}>
                    <MaterialIcons
                      name="account"
                      size={24}
                      color={selectedRole === 'customer' ? '#fff' : '#64B5F6'}
                    />
                    <Text
                      style={[
                        styles.roleText,
                        selectedRole === 'customer' && styles.roleTextSelected,
                      ]}
                    >
                      Customer
                    </Text>
                  </View>
                </LinearGradient>
              </Pressable>

              {/* Handyman Button */}
              <Pressable
                style={[
                  styles.roleButton,
                  selectedRole === 'handyman' && styles.roleButtonSelected,
                ]}
                onPress={() => setSelectedRole('handyman')}
              >
                <LinearGradient
                  colors={
                    selectedRole === 'handyman'
                      ? ['#FF9800', '#F57C00']
                      : ['#fff', '#fff']
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.roleButtonGradient}
                >
                  <View style={styles.roleButtonContent}>
                    <MaterialIcons
                      name="hammer-wrench"
                      size={24}
                      color={selectedRole === 'handyman' ? '#fff' : '#64B5F6'}
                    />
                    <Text
                      style={[
                        styles.roleText,
                        selectedRole === 'handyman' && styles.roleTextSelected,
                      ]}
                    >
                      Handyman
                    </Text>
                  </View>
                </LinearGradient>
              </Pressable>
            </View>
          </View>

          {/* Form Container */}
          <View style={styles.formContainer}>
            {selectedRole === 'customer' ? (
              <CustomerForm currentLocation={currentLocation} userRole={userRole} />
            ) : (
              <HandymanForm currentLocation={currentLocation} />
            )}
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 10,
  },
  backButtonCircle: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 25,
  },
  logoContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  image: {
    width: 120,
    height: 120,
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
  roleCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  roleLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#263238',
    marginBottom: 15,
    textAlign: 'center',
  },
  radioRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  roleButton: {
    flex: 1,
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  roleButtonSelected: {
    shadowColor: '#FF9800',
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  roleButtonGradient: {
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 15,
  },
  roleButtonContent: {
    alignItems: 'center',
    gap: 8,
  },
  roleText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#546E7A',
  },
  roleTextSelected: {
    color: '#fff',
  },
  formContainer: {
    flex: 1,
  },
});