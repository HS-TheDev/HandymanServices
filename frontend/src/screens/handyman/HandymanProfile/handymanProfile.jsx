import React, { useEffect, useState, useCallback, useRef } from 'react';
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
  Modal,
  TextInput,
  Animated,
  Dimensions,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../../config/apiconfig';
import { useNavigation, useFocusEffect, useRoute } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import LinearGradient from 'react-native-linear-gradient';
import MasterDashboard from '../../master/MasterDashboard';

const { width } = Dimensions.get('window');

export default function HandymanProfile() {
  const navigation = useNavigation();
  const route = useRoute();
  const { currentLocation, userRole } = route.params || {};

  // State management
  const [switchCustomer, setSwitchCustomer] = useState(false);
  const [switchMaster, setSwitchMaster] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [handymanName, setHandymanName] = useState('');
  const [handymanEmail, setHandymanEmail] = useState('');
  const [handymanRating, setHandymanRating] = useState(0);
  const [handymanRadius, setHandymanRadius] = useState(0);
  const [locationName, setLocationName] = useState('Loading location...');
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [handymanId, setHandymanId] = useState(null);
  const [isUpdatingLocation, setIsUpdatingLocation] = useState(false);
  const [isUpdatingRadius, setIsUpdatingRadius] = useState(false);
  const [isMaster, setIsMaster] = useState(false);
  const [masterId, setMasterId] = useState();

  // Modal states
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [newRadius, setNewRadius] = useState('');

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    // Entrance animation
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
  }, []);

  useEffect(() => {
    if (currentLocation) {
      console.log('Location:', currentLocation.latitude, currentLocation.longitude);
      console.log('Name:', currentLocation.name);
      console.log('User Role:', userRole);
    }
  }, [currentLocation]);

  const capitalizeFirst = useCallback((text) => {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  }, []);

  const reverseGeocode = useCallback(async (lat, lon) => {
    try {
      const res = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1&accept-language=en`,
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
  }, []);

  const fetchHandymanProfileImage = useCallback(async () => {
    try {
      const fetchedHandymanId = await AsyncStorage.getItem('handymanId');
      setHandymanId(fetchedHandymanId);

      const response = await axios.get(
        `${BASE_URL}/Profile/HandymanProfile/handymanId?handymanId=${fetchedHandymanId}`
      );

      console.log('Full API Response:', response.data);

      if (response.data.status.toLowerCase() === 'success') {
        const masterResult = response.data.masterResult;
        console.log("Master Result",masterResult);
        if (masterResult) {
          setMasterId(masterResult.master_id);
          await AsyncStorage.setItem('masterId', masterResult.master_id.toString());
          setIsMaster(true);
          console.log('Master ID found:', masterResult.master_id);
        } else {
          setMasterId(null);
          setIsMaster(false);
          console.log('This handyman is not a master');
        }
      }

      const profile = response.data.HandymanProfile;
      console.log('Profile data:', profile);

      setHandymanEmail(profile.email);
      setHandymanName(`${profile.fname} ${capitalizeFirst(profile.lname)}`);
      setHandymanRating(response.data.Rating || 0);
      setHandymanRadius(profile.radius);

      if (profile.locationlat && profile.locationlong) {
        setLatitude(profile.locationlat);
        setLongitude(profile.locationlong);
        reverseGeocode(profile.locationlat, profile.locationlong);
      } else {
        setLocationName(
          profile.locationlat && profile.locationlong
            ? `${profile.locationlat},${profile.locationlong}`
            : 'No location set'
        );
      }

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
      console.error('Error details:', error.response?.data);
      Alert.alert('Error', 'Failed to load profile data');
    }
  }, [capitalizeFirst, reverseGeocode]);

  useEffect(() => {
    fetchHandymanProfileImage();
  }, [fetchHandymanProfileImage]);

  useFocusEffect(
    useCallback(() => {
      const checkForLocationUpdate = async () => {
        try {
          console.log('Location from Map Screen:', currentLocation);

          if (currentLocation && currentLocation.latitude && currentLocation.longitude) {
            const location = currentLocation;

            setLatitude(location.latitude);
            setLongitude(location.longitude);
            setLocationName(location.name || 'Location updated');

            console.log('Coordinates before sending to API:', location.latitude, location.longitude);
            await updateLocationInBackend(location.latitude, location.longitude);
          }
        } catch (error) {
          console.error('Error checking for location update:', error);
          Alert.alert('Error', 'Failed to process location update');
        }
      };

      checkForLocationUpdate();
    }, [currentLocation])
  );

  const updateLocationInBackend = async (lat, lon) => {
    setIsUpdatingLocation(true);
    try {
      const storedHandymanId = await AsyncStorage.getItem('handymanId');
      if (!storedHandymanId) {
        Alert.alert('Error', 'Handyman ID not found');
        return;
      }

      console.log('Updating location with:', {
        handymanId: storedHandymanId,
        latitude: lat,
        longitude: lon,
      });

      const response = await axios.put(
        `${BASE_URL}/Handymanapi/UpdateHandymanLocation?handymanId=${storedHandymanId}`,
        {
          Latitude: parseFloat(lat),
          Longitude: parseFloat(lon),
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('Location update response:', response.data);
      Alert.alert('Success', 'Location updated successfully!');
    } catch (error) {
      console.error('Error updating location:', error);

      if (error.response) {
        console.error('Error response:', error.response.data);
        console.error('Error status:', error.response.status);
        Alert.alert('Error', error.response.data?.message || 'Failed to update location');
      } else if (error.request) {
        console.error('No response received:', error.request);
        Alert.alert('Error', 'No response from server. Please check your connection.');
      } else {
        console.error('Error message:', error.message);
        Alert.alert('Error', 'Failed to update location. Please try again.');
      }
    } finally {
      setIsUpdatingLocation(false);
    }
  };

  const handleEditLocation = () => {
    navigation.navigate('UpdateLocationMap', {
      userRole: 'handyman',
      currentLatitude: latitude,
      currentLongitude: longitude,
      isEditMode: true,
    });
  };

  const handleRadiusUpdate = () => {
    setNewRadius(handymanRadius.toFixed(2).toString());
    setEditModalVisible(true);
  };

  const handleUpdateRadius = async () => {
    const radiusValue = parseFloat(newRadius);

    if (isNaN(radiusValue)) {
      Alert.alert('Invalid Input', 'Please enter a valid number');
      return;
    }

    const roundedRadius = Math.round(radiusValue * 100) / 100;

    setEditModalVisible(false);
    await updateRadiusInBackend(roundedRadius);
  };

  const updateRadiusInBackend = async (newRadiusValue) => {
    setIsUpdatingRadius(true);
    try {
      if (!handymanId) {
        Alert.alert('Error', 'Handyman information not found');
        return;
      }

      const response = await axios.put(
        `${BASE_URL}/Handymanapi/UpdateHandymanRadius?handymanId=${handymanId}&radius=${newRadiusValue}`
      );

      console.log('Radius updated successfully:', response.data);

      setHandymanRadius(newRadiusValue);

      Alert.alert('Success', `Service radius updated to ${newRadiusValue.toFixed(2)} km`);
    } catch (error) {
      console.error('Error updating radius:', error);
      Alert.alert('Error', 'Failed to update service radius. Please try again.');
    } finally {
      setIsUpdatingRadius(false);
    }
  };

  const updateProfileImage = useCallback(
    async (imageAsset) => {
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

        const res = await axios.post(`${BASE_URL}/Profile/UploadProfilePicture`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        console.log('Upload response:', res.data);

        await fetchHandymanProfileImage();

        Alert.alert('Success', 'Profile image updated successfully!');
      } catch (error) {
        console.error('Error uploading image:', error);
        Alert.alert('Error', 'Failed to upload image. Please try again.');
      } finally {
        setIsUploading(false);
      }
    },
    [fetchHandymanProfileImage]
  );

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

  const renderRatingStars = () => {
    const stars = [];
    const fullStars = Math.floor(handymanRating);
    const hasHalfStar = handymanRating % 1 >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <MaterialCommunityIcons key={i} name="star" size={20} color="#FFD700" />
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <MaterialCommunityIcons key={i} name="star-half-full" size={20} color="#FFD700" />
        );
      } else {
        stars.push(
          <MaterialCommunityIcons key={i} name="star-outline" size={20} color="#FFD700" />
        );
      }
    }

    return stars;
  };

  const handleSwitchMaster = () => {
    setSwitchMaster(true);
  };

  return (
    <View style={styles.container}>
      {/* Header with Gradient */}
      <LinearGradient
        colors={['#4ECAEF', '#1E88E5', '#0D47A1']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        {/* Decorative circles */}
        <View style={styles.circle1} />
        <View style={styles.circle2} />

        <View style={styles.headerContent}>
          {/* Profile Image Section */}
          <View style={styles.profileSection}>
            <View style={styles.avatarWrapper}>
              <Image
                source={
                  profileImage
                    ? { uri: `data:${profileImage.type};base64,${profileImage.data}` }
                    : require('../../../../assets/images/default_avatar.png')
                }
                style={styles.avatar}
              />

              {isUploading && (
                <View style={styles.uploadingOverlay}>
                  <ActivityIndicator size="large" color="#fff" />
                </View>
              )}

              <TouchableOpacity
                onPress={pickImage}
                style={styles.cameraButton}
                disabled={isUploading}
              >
                <LinearGradient
                  colors={['#FF9800', '#F57C00']}
                  style={styles.cameraGradient}
                >
                  <MaterialCommunityIcons name="camera" size={20} color="#fff" />
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <Text style={styles.userName}>{handymanName || 'Loading...'}</Text>
            <Text style={styles.userEmail}>{handymanEmail}</Text>

            {/* Rating Section */}
            <View style={styles.ratingContainer}>
              <View style={styles.starsRow}>{renderRatingStars()}</View>
              <Text style={styles.ratingText}>
                {handymanRating.toFixed(1)} <Text style={styles.ratingMax}>/ 5.0</Text>
              </Text>
            </View>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        <Animated.View
          style={[
            styles.contentContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Stats Cards */}
          <View style={styles.statsRow}>
            {/* Service Radius Card */}
            <TouchableOpacity
              style={styles.statCard}
              onPress={handleRadiusUpdate}
              disabled={isUpdatingRadius}
              activeOpacity={0.7}
            >
              <View style={styles.statIconContainer}>
                <LinearGradient colors={['#4ECAEF', '#1E88E5']} style={styles.statIconGradient}>
                  <MaterialCommunityIcons name="map-marker-radius" size={24} color="#fff" />
                </LinearGradient>
              </View>
              <Text style={styles.statLabel}>Service Radius</Text>
              {isUpdatingRadius ? (
                <ActivityIndicator size="small" color="#1E88E5" />
              ) : (
                <Text style={styles.statValue}>{handymanRadius.toFixed(2)} km</Text>
              )}
              <MaterialCommunityIcons name="pencil" size={16} color="#64B5F6" style={styles.editIcon} />
            </TouchableOpacity>

            {/* Location Card */}
            <TouchableOpacity
              style={styles.statCard}
              onPress={handleEditLocation}
              disabled={isUpdatingLocation}
              activeOpacity={0.7}
            >
              <View style={styles.statIconContainer}>
                <LinearGradient colors={['#FF9800', '#F57C00']} style={styles.statIconGradient}>
                  <MaterialCommunityIcons name="map-marker" size={24} color="#fff" />
                </LinearGradient>
              </View>
              <Text style={styles.statLabel}>Location</Text>
              <Text style={styles.statValueSmall} numberOfLines={2}>
                {isUpdatingLocation ? 'Updating...' : locationName}
              </Text>
              <MaterialCommunityIcons name="pencil" size={16} color="#FF9800" style={styles.editIcon} />
            </TouchableOpacity>
          </View>

          {/* Menu Section */}
          <View style={styles.menuSection}>
            <Text style={styles.sectionTitle}>Settings</Text>

            {/* Certification */}
            <TouchableOpacity
              style={styles.menuCard}
              onPress={() => navigation.navigate('HandymanCertificateOptions')}
              activeOpacity={0.7}
            >
              <View style={styles.menuLeft}>
                <View style={[styles.menuIconContainer, { backgroundColor: '#E3F2FD' }]}>
                  <MaterialCommunityIcons name="certificate" size={22} color="#1E88E5" />
                </View>
                <Text style={styles.menuText}>Certification</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#90A4AE" />
            </TouchableOpacity>
<TouchableOpacity
  style={styles.statsButtonCard}
  onPress={() => navigation.navigate('HandymanStatsScreen')}
  activeOpacity={0.7}
>
  <LinearGradient
    colors={['#4ECAEF', '#1E88E5']}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    style={styles.statsGradient}
  >
    <View style={styles.statsLeft}>
      <View style={styles.statsIconContainer}>
        <MaterialCommunityIcons name="chart-line" size={28} color="#fff" />
      </View>
      <View style={styles.statsTextContainer}>
        <Text style={styles.statsTitle}>View Statistics</Text>
        <Text style={styles.statsSubtitle}>Track your work & earnings</Text>
      </View>
    </View>
    <MaterialCommunityIcons name="chevron-right" size={28} color="#fff" />
  </LinearGradient>
</TouchableOpacity>

            {/* Switch to Customer */}
            <View style={styles.menuCard}>
              <View style={styles.menuLeft}>
                <View style={[styles.menuIconContainer, { backgroundColor: '#FFF3E0' }]}>
                  <MaterialCommunityIcons name="account-switch" size={22} color="#FF9800" />
                </View>
                <Text style={styles.menuText}>Switch to Customer</Text>
              </View>
              <Switch
                value={switchCustomer}
                onValueChange={setSwitchCustomer}
                thumbColor={switchCustomer ? '#4ECAEF' : '#f4f3f4'}
                trackColor={{ false: '#E0E0E0', true: '#B3E5FC' }}
              />
            </View>

            {/* Switch to Master (Conditional) */}
            {isMaster && (
              <TouchableOpacity
                style={styles.menuCard}
                onPress={() => {
                  navigation.navigate(MasterDashboard, { masterId: masterId });
                }}
                activeOpacity={0.7}
              >
                <View style={styles.menuLeft}>
                  <View style={[styles.menuIconContainer, { backgroundColor: '#E8F5E9' }]}>
                    <MaterialCommunityIcons name="account-tie" size={22} color="#4CAF50" />
                  </View>
                  <Text style={styles.menuText}>Switch to Master Trainer</Text>
                </View>
                <Switch
                  value={switchMaster}
                  onValueChange={handleSwitchMaster}
                  thumbColor={switchMaster ? '#4CAF50' : '#f4f3f4'}
                  trackColor={{ false: '#E0E0E0', true: '#C8E6C9' }}
                />
              </TouchableOpacity>
            )}

            {/* Logout */}
            <TouchableOpacity
              style={[styles.menuCard, styles.logoutCard]}
              onPress={handleLogout}
              activeOpacity={0.7}
            >
              <View style={styles.menuLeft}>
                <View style={[styles.menuIconContainer, { backgroundColor: '#FFEBEE' }]}>
                  <MaterialCommunityIcons name="logout" size={22} color="#E53935" />
                </View>
                <Text style={[styles.menuText, { color: '#E53935' }]}>Logout</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#E53935" />
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Edit Radius Modal */}
      <Modal
        animationType="fade"
        transparent
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <MaterialCommunityIcons name="map-marker-radius" size={28} color="#1E88E5" />
              <Text style={styles.modalTitle}>Edit Service Radius</Text>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.modalLabel}>Enter new radius (kilometers)</Text>
              <View style={styles.inputContainer}>
                <MaterialCommunityIcons name="ruler" size={20} color="#64B5F6" />
                <TextInput
                  placeholder="e.g., 15.50"
                  keyboardType="numeric"
                  style={styles.modalInput}
                  value={newRadius}
                  onChangeText={setNewRadius}
                  placeholderTextColor="#B0BEC5"
                />
                <Text style={styles.inputUnit}>km</Text>
              </View>
            </View>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setEditModalVisible(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleUpdateRadius}
                activeOpacity={0.8}
              >
                <LinearGradient colors={['#4ECAEF', '#1E88E5']} style={styles.saveGradient}>
                  <MaterialCommunityIcons name="check" size={20} color="#fff" />
                  <Text style={styles.saveButtonText}>Save</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  headerGradient: {
    paddingTop: 20,
    paddingBottom: 60,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
  },
  circle1: {
    position: 'absolute',
    width: width * 0.5,
    height: width * 0.5,
    borderRadius: width * 0.25,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    top: -width * 0.15,
    right: -width * 0.15,
  },
  circle2: {
    position: 'absolute',
    width: width * 0.3,
    height: width * 0.3,
    borderRadius: width * 0.15,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    bottom: -width * 0.1,
    left: -width * 0.1,
  },
  headerContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  profileSection: {
    alignItems: 'center',
  },
  avatarWrapper: {
    position: 'relative',
    marginTop: 16,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  uploadingOverlay: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  cameraGradient: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  userEmail: {
    fontSize: 14,
    color: '#E3F2FD',
    marginBottom: 12,
  },
  ratingContainer: {
    alignItems: 'center',
  },
  starsRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  ratingMax: {
    fontSize: 14,
    fontWeight: '500',
    color: '#E3F2FD',
  },
  scrollContent: {
    flex: 1,
  },
  scrollContainer: {
    paddingBottom: 30,
  },
  contentContainer: {
    marginTop: -30,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 20,
    marginTop: 45,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    position: 'relative',
  },
  statIconContainer: {
    marginBottom: 12,
  },
  statIconGradient: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#78909C',
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#263238',
  },
  statValueSmall: {
    fontSize: 12,
    fontWeight: '600',
    color: '#263238',
    textAlign: 'center',
    lineHeight: 16,
  },
  editIcon: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  menuSection: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#263238',
    marginBottom: 16,
    marginLeft: 4,
  },
menuCard: {
flexDirection: 'row',
alignItems: 'center',
justifyContent: 'space-between',
backgroundColor: '#fff',
borderRadius: 16,
padding: 16,
marginBottom: 12,
shadowColor: '#000',
shadowOffset: { width: 0, height: 2 },
shadowOpacity: 0.08,
shadowRadius: 8,
elevation: 2,
},
menuLeft: {
flexDirection: 'row',
alignItems: 'center',
flex: 1,
},
menuIconContainer: {
width: 44,
height: 44,
borderRadius: 12,
justifyContent: 'center',
alignItems: 'center',
marginRight: 14,
},
menuText: {
fontSize: 16,
fontWeight: '600',
color: '#263238',
},
logoutCard: {
marginTop: 8,
borderWidth: 1,
borderColor: '#FFCDD2',
},
// Modal Styles
modalBackdrop: {
flex: 1,
backgroundColor: 'rgba(0, 0, 0, 0.6)',
justifyContent: 'center',
alignItems: 'center',
padding: 20,
},
modalContainer: {
backgroundColor: '#fff',
borderRadius: 24,
width: '100%',
maxWidth: 400,
overflow: 'hidden',
shadowColor: '#000',
shadowOffset: { width: 0, height: 10 },
shadowOpacity: 0.3,
shadowRadius: 20,
elevation: 10,
},
modalHeader: {
flexDirection: 'row',
alignItems: 'center',
justifyContent: 'center',
paddingVertical: 24,
paddingHorizontal: 20,
backgroundColor: '#E3F2FD',
gap: 12,
},
modalTitle: {
fontSize: 20,
fontWeight: '700',
color: '#1E88E5',
},
modalBody: {
padding: 24,
},
modalLabel: {
fontSize: 14,
color: '#546E7A',
fontWeight: '600',
marginBottom: 12,
},
inputContainer: {
flexDirection: 'row',
alignItems: 'center',
backgroundColor: '#F5F8FA',
borderRadius: 12,
paddingHorizontal: 16,
borderWidth: 2,
borderColor: '#E1E8ED',
},
modalInput: {
flex: 1,
height: 50,
fontSize: 16,
color: '#263238',
marginLeft: 10,
fontWeight: '600',
},
inputUnit: {
fontSize: 16,
color: '#78909C',
fontWeight: '600',
},
modalFooter: {
flexDirection: 'row',
padding: 20,
gap: 12,
backgroundColor: '#F5F7FA',
},
modalButton: {
flex: 1,
borderRadius: 12,
overflow: 'hidden',
},
cancelButton: {
backgroundColor: '#F5F5F5',
paddingVertical: 14,
alignItems: 'center',
justifyContent: 'center',
borderWidth: 1,
borderColor: '#E0E0E0',
},
cancelButtonText: {
fontSize: 16,
fontWeight: '700',
color: '#546E7A',
},
saveButton: {
flex: 1,
},
saveGradient: {
flexDirection: 'row',
alignItems: 'center',
justifyContent: 'center',
paddingVertical: 14,
gap: 8,
},
saveButtonText: {
fontSize: 16,
fontWeight: '700',
color: '#fff',
},
  statsButtonCard: {
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#1E88E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  statsGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
  },
  statsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statsIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  statsTextContainer: {
    flex: 1,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  statsSubtitle: {
    fontSize: 13,
    color: '#E3F2FD',
    fontWeight: '500',
  }
});