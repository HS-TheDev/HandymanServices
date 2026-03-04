import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../../config/apiconfig';
import { useNavigation } from '@react-navigation/native';
import { Animated, Easing } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import LinearGradient from 'react-native-linear-gradient';

export default function CustomerProfile() {
  const navigation = useNavigation();

  // State management
  const [switchToHandyman, setSwitchToHandyman] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [customerId, setCustomerId] = useState(null);

  // Capitalize first letter utility
  const capitalizeFirst = useCallback((text) => {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }, []);

  // Fetch customer profile data
  const fetchCustomerProfile = useCallback(async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        console.error('No userId found');
        return;
      }

      // Get customer ID
      // const res = await axios.get(
      //   `${BASE_URL}/UserApi/GetCustomerIdByUserId`,
      //   { params: { userId } }
      // );

      // const fetchedCustomerId = res.data.customer_id;
      const fetchedCustomerId = await AsyncStorage.getItem('customerId');
      if(!fetchedCustomerId) {
        console.error('No customerId found');
        return;
      }else{
      setCustomerId(fetchedCustomerId);
      console.log('Fetched Customer ID:', fetchedCustomerId);
      }

      // Get customer profile
      const response = await axios.get(
        `${BASE_URL}/Profile/CustomerProfile/customerId?customerid=${fetchedCustomerId}`
      );

      const profile = response.data.CustomerProfile;

      setCustomerEmail(profile.email);
      setCustomerName(
        `${profile.fname} ${capitalizeFirst(profile.lname)}`
      );
      
      // Set profile image
      if (profile.userimage && profile.image_content_type) {
        setProfileImage({
          data: profile.userimage,
          type: profile.image_content_type,
        });
      } else {
        setProfileImage(null);
      }

      console.log('Profile data loaded successfully');
    } catch (error) {
      console.error('Error fetching profile data:', error);
      Alert.alert('Error', 'Failed to load profile data');
    }
  }, [capitalizeFirst]);

  useEffect(() => {
    fetchCustomerProfile();
  }, [fetchCustomerProfile]);

  // Upload profile image
  const updateProfileImage = useCallback(async (imageAsset) => {
    if (!imageAsset) {
      console.log('No image provided');
      return;
    }

    setIsUploading(true);

    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        Alert.alert('Error', 'User ID not found');
        return;
      }

      const formData = new FormData();
      formData.append('user_id', userId);
      formData.append('file', {
        uri: imageAsset.uri,
        type: imageAsset.type || 'image/jpeg',
        name: imageAsset.fileName || `profile_${Date.now()}.jpg`,
      });

      console.log('Uploading image...');

      const res = await axios.post(
        `${BASE_URL}/Profile/UploadProfilePicture`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      console.log('Upload response:', res.data);

      // Refresh profile data to get the new image
      await fetchCustomerProfile();

      Alert.alert('Success', 'Profile image updated successfully!');
    } catch (error) {
      console.error('Error uploading image:', error);
      Alert.alert('Error', 'Failed to upload image. Please try again.');
    } finally {
      setIsUploading(false);
    }
  }, [fetchCustomerProfile]);

  // Pick image from library
  const pickImage = useCallback(() => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1000,
      maxHeight: 1000,
    };

    launchImageLibrary(options, (response) => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
        return;
      }

      if (response.errorMessage) {
        console.log('ImagePicker Error:', response.errorMessage);
        Alert.alert('Error', 'Failed to pick image');
        return;
      }

      const asset = response.assets?.[0];
      if (asset?.uri) {
        console.log('Image selected:', asset.fileName);
        updateProfileImage(asset);
      }
    });
  }, [updateProfileImage]);

  // Handle logout
  const handleLogout = useCallback(async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        onPress: async () => {
          try {
            // Clear all stored data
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
            
            // Navigate back to login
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

  // Handle switch to handyman
  const handleSwitchToHandyman = useCallback((value) => {
    setSwitchToHandyman(value);
    if (value) {
      Alert.alert(
        'Switch to Handyman',
        'Do you want to switch to Handyman mode?',
        [
          {
            text: 'Cancel',
            onPress: () => setSwitchToHandyman(false),
            style: 'cancel',
          },
          {
            text: 'Switch',
            onPress: () => {
              navigation.navigate('HandymanHomeScreen');
            },
          },
        ]
      );
    }
  }, [navigation]);

  return (
    <ScrollView style={styles.container}>
      {/* Header Section */}
      {/* Header Section */}
      <LinearGradient
        colors={['#4ECAEF', '#0096FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <Text style={styles.profileText}>Profile</Text>
        
        {/* Upload indicator overlay */}
        {isUploading && (
          <View style={styles.uploadingOverlay}>
            <ActivityIndicator size="large" color="#4ECAEF" />
          </View>
        )}

        <TouchableOpacity style={styles.avatarContainer} onPress={pickImage}>
          <Image
            source={
              profileImage
                ? {
                    uri: `data:${profileImage.type};base64,${profileImage.data}`,
                  }
                : require('../../../../assets/images/default_avatar.png')
            }
            style={styles.avatar}
          />
          <View style={styles.editIcon}>
            <MaterialCommunityIcons name="camera" size={20} color="#4ECAEF" />
          </View>
        </TouchableOpacity>

        <Text style={styles.name}>{customerName || 'Loading...'}</Text>
        <Text style={styles.email}>{customerEmail}</Text>
      </LinearGradient>
      {/* Menu Section */}
      <View style={styles.menu}>
        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => navigation.navigate('EditProfileScreen')}
        >
          <MaterialCommunityIcons name="account-edit" size={22} color="#444" />
          <Text style={styles.menuText}>Edit Profile</Text>
          <MaterialCommunityIcons name="chevron-right" size={22} color="#777" />
        </TouchableOpacity>

        <View style={styles.switchItem}>
          <View style={styles.switchLeft}>
            <MaterialCommunityIcons name="human-handsup" size={22} color="#444" />
            <Text style={styles.menuText}>Switch to Handyman</Text>
          </View>
          <Switch
            value={switchToHandyman}
            onValueChange={handleSwitchToHandyman}
            thumbColor="#1D9BF0"
            trackColor={{ false: '#ddd', true: '#90d5f7' }}
          />
        </View>

        <TouchableOpacity onPress={handleLogout} style={styles.menuItem}>
          <MaterialCommunityIcons name="logout" size={22} color="#444" />
          <Text style={styles.menuText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F1F8',
  },
  header: {
    backgroundColor: '#4ECAEF',
    paddingTop: 40,
    paddingBottom: 45,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    alignItems: 'center',
  },
  profileText: {
    fontSize: 26,
    color: '#fff',
    fontWeight: '700',
    marginBottom: 20,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 130,
    height: 130,
    borderRadius: 75,
    backgroundColor: '#fff',
  },
  uploadingOverlay: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editIcon: {
    position: 'absolute',
    bottom: 5,
    right: 0,
    backgroundColor: '#E8F1F8',
    padding: 6,
    borderRadius: 20,
    elevation: 3,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginTop: 10,
  },
  email: {
    fontSize: 16,
    color: '#fff',
    marginTop: 4,
  },
  menu: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 10,
    borderRadius: 12,
    elevation: 2,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
    color: '#333',
  },
  switchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 15,
    marginBottom: 10,
    borderRadius: 12,
    elevation: 2,
    justifyContent: 'space-between',
  },
  switchLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
});