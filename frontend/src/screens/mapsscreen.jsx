import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Pressable,
  PermissionsAndroid,
  Platform,
  TextInput,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import Icon from 'react-native-vector-icons/MaterialIcons';
import axios from 'axios';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import GetLocation from 'react-native-get-location';
import debounce from 'lodash.debounce';
import LinearGradient from 'react-native-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function MapScreen() {
  const navigation = useNavigation();
  const mapRef = useRef(null);
  const route = useRoute();
  const { userRole, currentLatitude, currentLongitude, isEditMode } = route.params || {};

  const [region, setRegion] = useState({
    latitude: currentLatitude || 33.647065,
    longitude: currentLongitude || 73.055373,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });

  const [marker, setMarker] = useState({
    latitude: currentLatitude || 33.647065,
    longitude: currentLongitude || 73.055373,
  });

  const [permissionGranted, setPermissionGranted] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);

  // Helper to shorten OSM address
  const shortenAddress = (fullAddress) => {
    const parts = fullAddress.split(',').map((p) => p.trim());
    // Take first 4 parts (e.g., Tourism Building, Street 5, Sector F-6, Islamabad)
    if (parts.length > 4) {
      return parts.slice(0, 4).join(', ');
    }
    return fullAddress;
  };

  // Request location permission and get current location on mount
  useEffect(() => {
    getLocationPermission();
  }, []);

  // If in edit mode and coordinates are provided, get address for them
  useEffect(() => {
    if (isEditMode && currentLatitude && currentLongitude) {
      reverseGeocode(currentLatitude, currentLongitude);
    }
  }, [isEditMode, currentLatitude, currentLongitude]);

  async function getLocationPermission() {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Location Permission',
            message: 'This app needs access to your location',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          setPermissionGranted(true);
          // Only get current location if not in edit mode
          if (!isEditMode) {
            getCurrentLocation();
          }
        } else {
          console.log('Location permission denied');
          setPermissionGranted(false);
        }
      } catch (err) {
        console.warn(err);
        setPermissionGranted(false);
      }
    } else {
      // For iOS, just try to get location
      if (!isEditMode) {
        getCurrentLocation();
      }
    }
  }

  function getCurrentLocation() {
    GetLocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 60000,
    })
      .then(location => {
        console.log('Current location:', location);
        const newRegion = {
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };
        setRegion(newRegion);
        setMarker({
          latitude: location.latitude,
          longitude: location.longitude,
        });
        // Get address for current location
        reverseGeocode(location.latitude, location.longitude);
      })
      .catch(error => {
        const { code, message } = error;
        console.warn(code, message);
      });
  }

  // Reverse geocoding to get address from coordinates
  const reverseGeocode = async (latitude, longitude) => {
    setIsLoadingAddress(true);
    try {
      const res = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1&accept-language=en`,
        {
          headers: {
            'User-Agent': 'HandymanApp/1.0',
          },
        },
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

      setSelectedLocation({
        latitude,
        longitude,
        name: shortenAddress(shortAddress) || 'Unknown location',
      });
    } catch (err) {
      console.log('Reverse geocoding error:', err.message);
      setSelectedLocation({
        latitude,
        longitude,
        name: 'Unknown location',
      });
    } finally {
      setIsLoadingAddress(false);
    }
  };

  // Search places with Nominatim (limited to Rawalpindi & Islamabad, Pakistan)
  const searchPlaces = debounce(async (query) => {
    if (query.length < 3) {
      setSuggestions([]);
      return;
    }

    try {
      // Add location restriction to twin cities (Rawalpindi & Islamabad)
      // Using countrycodes for Pakistan and viewbox for twin cities area
      const res = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1&accept-language=en&countrycodes=pk&viewbox=72.7,33.8,73.3,33.4&bounded=1`,
        {
          headers: {
            'User-Agent': 'HandymanApp/1.0',
          },
        },
      );
      
      setSuggestions(res.data || []);
    } catch (err) {
      console.log('Search error:', err.message);
      setSuggestions([]);
    }
  }, 500);

  // Handle search input change
  const handleSearchChange = (text) => {
    setSearchQuery(text);
    setShowSuggestions(true);
    searchPlaces(text);
  };

  // Handle suggestion selection
  const handleSuggestionPress = (item) => {
    const lat = parseFloat(item.lat);
    const lon = parseFloat(item.lon);
    
    const newRegion = {
      latitude: lat,
      longitude: lon,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
    
    setRegion(newRegion);
    setMarker({ latitude: lat, longitude: lon });
    setSearchQuery(item.display_name);
    setShowSuggestions(false);
    setSuggestions([]);
    
    // Animate to the selected location
    mapRef.current?.animateToRegion(newRegion, 1000);
    
    // Set the location
    setSelectedLocation({
      latitude: lat,
      longitude: lon,
      name: shortenAddress(item.display_name),
    });
  };

  // Handle map press
  const handleMapPress = (e) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setMarker({ latitude, longitude });
    setRegion({
      latitude,
      longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
    reverseGeocode(latitude, longitude);
  };

  // Handle marker drag
  const handleMarkerDragEnd = (e) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setMarker({ latitude, longitude });
    reverseGeocode(latitude, longitude);
  };

  // Handle confirm button
  const handleConfirm = async () => {
    if (selectedLocation) {
      if (isEditMode) {
        // For edit mode, save to AsyncStorage and go back
        try {
          await AsyncStorage.setItem(
            'updatedLocation',
            JSON.stringify(selectedLocation)
          );
          navigation.goBack();
        } catch (error) {
          console.error('Error saving location:', error);
        }
      } else {
        // For signup mode, navigate to SignupScreen
        navigation.navigate('SignupScreen', { 
          currentLocation: {
            latitude: selectedLocation.latitude,
            longitude: selectedLocation.longitude,
            name: selectedLocation.name,
          },
          userRole: userRole
        });
      }
    }
  };

  // Handle current location button
  const handleCurrentLocationPress = () => {
    getCurrentLocation();
  };

  if (permissionGranted === null) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1D9BF0" />
        <Text style={styles.loadingText}>Checking permissions...</Text>
      </SafeAreaView>
    );
  }

  if (permissionGranted === false) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Icon name="location-off" size={60} color="#0096FF" />
        <Text style={styles.loadingText}>
          Location permission denied. Please enable location in settings.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <MapView
        ref={mapRef}
        style={styles.map}
        region={region}
        onPress={handleMapPress}
        showsUserLocation={true}
        showsMyLocationButton={false}
      >
        {marker && (
          <Marker
            coordinate={marker}
            title="Selected Location"
            draggable
            onDragEnd={handleMarkerDragEnd}
          />
        )}
      </MapView>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={24} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search for a place..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={handleSearchChange}
          onFocus={() => setShowSuggestions(true)}
        />
        {searchQuery.length > 0 && (
          <Pressable
            onPress={() => {
              setSearchQuery('');
              setSuggestions([]);
              setShowSuggestions(false);
            }}
            style={styles.clearButton}
          >
            <Icon name="close" size={20} color="#666" />
          </Pressable>
        )}
      </View>

      {/* Suggestions List */}
      {showSuggestions && suggestions.length > 0 && (
        <View style={styles.suggestionsContainer}>
          <FlatList
            data={suggestions}
            keyExtractor={(item) => item.place_id}
            renderItem={({ item }) => (
              <Pressable
                style={styles.suggestionItem}
                onPress={() => handleSuggestionPress(item)}
              >
                <Icon name="place" size={20} color="#1D9BF0" />
                <Text style={styles.suggestionText} numberOfLines={2}>
                  {item.display_name}
                </Text>
              </Pressable>
            )}
          />
        </View>
      )}

      {/* Back Button */}
      <Pressable
        onPress={() => navigation.goBack()}
        style={({ pressed }) => [
          styles.backContainer,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <LinearGradient
          colors={['#4ECAEF', '#0096FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.backGradient}
        >
          <Icon name="arrow-back-ios" size={20} color="#fff" style={styles.backIcon} />
          <Text style={styles.backText}>Back</Text>
        </LinearGradient>
      </Pressable>

      {/* Current Location Button */}
      <Pressable
        onPress={handleCurrentLocationPress}
        style={({ pressed }) => [
          styles.currentLocationButton,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <LinearGradient
          colors={['#4ECAEF', '#0096FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.locationButtonGradient}
        >
          <Icon name="my-location" size={28} color="#fff" />
        </LinearGradient>
      </Pressable>

      {/* Address Box */}
      {selectedLocation && (
        <View style={styles.addressBox}>
          {isLoadingAddress ? (
            <ActivityIndicator size="small" color="#1D9BF0" />
          ) : (
            <>
              <View style={styles.addressHeader}>
                <Icon name="place" size={22} color="#1D9BF0" />
                <Text style={styles.addressLabel}>
                  {isEditMode ? 'Edit Location' : 'Selected Location'}
                </Text>
              </View>
              <Text style={styles.addressText} numberOfLines={3}>
                {selectedLocation.name}
              </Text>
            </>
          )}
          <View style={styles.coordinatesContainer}>
            <Text style={styles.coordinatesText}>
              Lat: {selectedLocation.latitude.toFixed(6)} • Lng: {selectedLocation.longitude.toFixed(6)}
            </Text>
          </View>
        </View>
      )}

      {/* Confirm Button */}
      <Pressable
        disabled={!selectedLocation}
        style={({ pressed }) => [
          styles.confirmButton,
          {
            opacity: pressed ? 0.8 : selectedLocation ? 1 : 0.5,
          },
        ]}
        onPress={handleConfirm}
      >
        <LinearGradient
          colors={selectedLocation ? ['#4ECAEF', '#0096FF'] : ['#ccc', '#999']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.confirmGradient}
        >
          <Icon name="check-circle" size={24} color="#fff" style={styles.confirmIcon} />
          <Text style={styles.confirmButtonText}>
            {isEditMode ? 'Update Location' : 'Confirm Location'}
          </Text>
        </LinearGradient>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F1F8',
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#E8F1F8',
  },
  loadingText: {
    fontSize: 16,
    marginTop: 10,
    textAlign: 'center',
    color: '#333',
    fontWeight: '500',
  },
  searchContainer: {
    position: 'absolute',
    top: 70,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: '#333',
  },
  clearButton: {
    padding: 5,
  },
  suggestionsContainer: {
    position: 'absolute',
    top: 130,
    left: 20,
    right: 20,
    maxHeight: 200,
    backgroundColor: 'white',
    borderRadius: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  suggestionText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: '#333',
  },
  backContainer: {
    position: 'absolute',
    top: 10,
    left: 20,
    borderRadius: 25,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  backGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 25,
  },
  backIcon: {
    marginLeft: 4,
  },
  backText: {
    fontWeight: '600',
    fontSize: 16,
    color: '#fff',
    marginLeft: 4,
  },
  currentLocationButton: {
    position: 'absolute',
    bottom: 200,
    right: 20,
    borderRadius: 30,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  locationButtonGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addressBox: {
    position: 'absolute',
    bottom: 120,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  addressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1D9BF0',
    marginLeft: 8,
  },
  addressText: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
    marginBottom: 8,
  },
  coordinatesContainer: {
    backgroundColor: '#E8F1F8',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  coordinatesText: {
    fontSize: 12,
    color: '#666',
  },
  confirmButton: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    borderRadius: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  confirmGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
  },
  confirmIcon: {
    marginRight: 8,
  },
  confirmButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },
});