import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  StatusBar,
  Alert,
  Modal,
  PermissionsAndroid,
  Platform,
  ActivityIndicator,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';
import MapView, { Marker } from 'react-native-maps';
import Geolocation from 'react-native-geolocation-service';
import axios from 'axios';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../../../config/apiconfig';

export default function SearchScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { selectedServices, selectedSubservices } = route.params;
  const [isUrgent, setIsUrgent] = useState(false);
  const [isOutOfRegular, setIsOutOfRegular] = useState(false);

  const [days, setDays] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState({});
  const [selectedDate, setSelectedDate] = useState('');
  const [displayDate, setDisplayDate] = useState(''); // For display in DD-MM-YYYY
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [totalHours, setTotalHours] = useState('2');
  const [coords, setCoords] = useState(null);
  const [locationText, setLocationText] = useState('Tap to set location');
  const [error, setError] = useState('');
  const [customerId, setCustomerId] = useState(null);
  const [mapVisible, setMapVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingCustomer, setIsLoadingCustomer] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [tempCoords, setTempCoords] = useState(null);
  const [favoriteHandymen,setFavoriteHandymen]=useState({});

  // Auto-fill today's date
  useEffect(() => {
    const today = new Date();
    
    // Format for API (YYYY-MM-DD)
    const apiFormatted = today.getFullYear() + '-' +
      ('0' + (today.getMonth() + 1)).slice(-2) + '-' +
      ('0' + today.getDate()).slice(-2);
    
    // Format for display (DD-MM-YYYY)
    const displayFormatted = ('0' + today.getDate()).slice(-2) + '-' +
      ('0' + (today.getMonth() + 1)).slice(-2) + '-' +
      today.getFullYear();

    setSelectedDate(apiFormatted);
    setDisplayDate(displayFormatted);
    setDate(today);
  }, []);

  // Load customer ID
  useEffect(() => {
    const loadCustomerId = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        console.log('📌 Loaded userId:', userId);
        
        if (!userId) {
          setIsLoadingCustomer(false);
          setError('Please log in to continue');
          return;
        }

        const response = await axios.get(
          `${BASE_URL}/UserApi/GetCustomerByUserId/${userId}`
        );

        console.log('📌 Customer data:', response.data);
        if (response.data) {
          setCustomerId(response.data.customer_id);
        }
      } catch (err) {
        console.error('❌ Customer load error:', err);
        setError('Unable to load customer information');
      } finally {
        setIsLoadingCustomer(false);
      }
    };

    loadCustomerId();
  }, []);

  // Load days & slots
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);

      try {
        const [daysRes, slotsRes] = await Promise.all([
          axios.get(`${BASE_URL}/UserApi/GetDays`),
          axios.get(`${BASE_URL}/UserApi/GetSlots`)
        ]);

        setDays(daysRes.data);
        setSlots(slotsRes.data);
      } catch (err) {
        console.error('❌ Schedule load error:', err);
        Alert.alert('Error', 'Could not load schedule data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Reverse Geocode & stored location
  useEffect(() => {
    const loadSavedLocation = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');

        if (userId) {
          const res = await axios.get(
            `${BASE_URL}/UserApi/getlocation/${userId}`
          );

          if (res.data) {
            const newCoords = {
              lat: parseFloat(res.data.Latitude),
              lng: parseFloat(res.data.Longitude),
            };
            console.log("📍 Setting Coordinates:", newCoords);
            setCoords(newCoords);
            setTempCoords(newCoords);
          }
        }
      } catch (err) {
        console.error('❌ Error loading saved location:', err);
      }
    };

    loadSavedLocation();
  }, []);

  // When coords updates, get address text
  // useEffect(() => {
  //   const fetchAddress = async () => {
  //     if (!coords) return;

  //     try {
  //       const response = await axios.get(
  //         `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lng}`,
  //         {
  //           headers: {
  //             'User-Agent': 'HandymanApp/1.0',
  //             'Accept-Language': 'en',
  //           }
  //         }
  //       );

  //       const addr = response.data.address || {};
  //       const city = addr.city || addr.town || addr.village || '';
  //       const area = addr.suburb || addr.neighbourhood || '';
  //       const postal = addr.postcode || '';

  //       setLocationText([city, area, postal].filter(Boolean).join(', ') || 'Unknown Location');
  //     } catch (err) {
  //       console.error('❌ Reverse-geocoding failed', err);
  //     }
  //   };

  //   fetchAddress();
  // }, [coords]);

  useFocusEffect(
    React.useCallback(() => {
      // Optional: Reset form when returning to this screen
      return () => {
        // Cleanup if needed
      };
    }, [])
  );

  const toggleSlot = (slotId, dayId) => {
    const key = `${slotId}-${dayId}`;
    setSelectedSlots(prev => ({ ...prev, [key]: !prev[key] }));
    if (error) setError('');
  };

  const toggleColumn = dayId => {
    const keys = slots.map(slot => `${slot.slot_id}-${dayId}`);
    const allSelected = keys.every(k => selectedSlots[k]);

    setSelectedSlots(prev => {
      const updated = { ...prev };
      keys.forEach(k => (updated[k] = !allSelected));
      return updated;
    });
  };

  const toggleRow = slotId => {
    const keys = days.map(day => `${slotId}-${day.day_id}`);
    const allSelected = keys.every(k => selectedSlots[k]);

    setSelectedSlots(prev => {
      const updated = { ...prev };
      keys.forEach(k => (updated[k] = !allSelected));
      return updated;
    });
  };

  const getCurrentLocation = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert('Permission Denied', 'Location permission is required.');
          return;
        }
      }

      Geolocation.getCurrentPosition(
        pos => {
          setTempCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          });
        },
        err => {
          console.log(err);
          Alert.alert('Error', 'Failed to get location');
        },
        { enableHighAccuracy: true }
      );
    } catch (err) {
      console.error(err);
    }
  };

  const searchLocation = async () => {
    if (!searchQuery.trim()) return;

    try {
      const url =
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery + ', Pakistan')}&countrycodes=pk&limit=1`;

      const res = await axios.get(url, {
        headers: { 'User-Agent': 'HandymanApp/1.0' }
      });

      if (res.data?.length > 0) {
        setTempCoords({
          lat: parseFloat(res.data[0].lat),
          lng: parseFloat(res.data[0].lon)
        });
      } else {
        Alert.alert('No location found');
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error searching location');
    }
  };

  const confirmLocation = async () => {
    if (!tempCoords) {
      Alert.alert('Error', 'Please select a location');
      return;
    }

    try {
      const res = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${tempCoords.lat}&lon=${tempCoords.lng}`,
        {
          headers: { 'User-Agent': 'HandymanApp/1.0' }
        }
      );

      setLocationText(res.data?.display_name || '');
      setCoords(tempCoords);
      setMapVisible(false);
    } catch (err) {
      setCoords(tempCoords);
      setMapVisible(false);
    }
  };

  const buildSchedule = () => {
    const schedule = [];

    Object.entries(selectedSlots).forEach(([key, val]) => {
      if (!val) return;
      const [slotId, dayId] = key.split('-').map(Number);
      schedule.push({ day_id: dayId, slotId: slotId });
    });

    return schedule;
  };

  // PROJECT SEARCH HANDLER
  const handleProjectSearch = async () => {
    console.log("🔍 Project Search button pressed!");

    // Validation
    if (!selectedDate) {
      console.log("❌ Validation failed: No date selected");
      return setError('Please select a date');
    }
    if (!coords) {
      console.log("❌ Validation failed: No location selected");
      return setError('Please select a location');
    }
    if (Object.values(selectedSlots).filter(Boolean).length === 0) {
      console.log("❌ Validation failed: No time slots selected");
      return setError('Select at least one time slot');
    }
    if (!customerId) {
      console.log("❌ Validation failed: No customer ID");
      return setError('Unable to identify customer.');
    }

    console.log("✅ Validation passed");

    // Build selected slot IDs array
    const selectedSlotIds = Object.entries(selectedSlots)
      .filter(([key, val]) => val)
      .map(([key]) => {
        const [slotId] = key.split('-').map(Number);
        return slotId;
      });

    // Get unique slot IDs
    const uniqueSlotIds = [...new Set(selectedSlotIds)];

    console.log("📦 Navigation payload:", {
      customerId,
      subServiceIds: selectedSubservices.map(s => s.sub_service_id),
      visitingDate: selectedDate,
      slotIds: uniqueSlotIds,
      location: coords,
      locationText,
      selectedServices,
      selectedSubservices,
      isUrgent,
    });

    try {
      setIsSearching(true);

      // Navigate to Project Search Results
      navigation.navigate('ProjectSearchResult', {
        customerId: customerId,
        subServiceIds: selectedSubservices.map(s => s.sub_service_id),
        visitingDate: selectedDate,
        slotIds: uniqueSlotIds,
        location: {
          lat: coords.lat,
          lng: coords.lng,
        },
        locationText: locationText,
        selectedServices: selectedServices,
        selectedSubservices: selectedSubservices,
        isUrgent: isUrgent,
      });

      console.log("✅ Navigation to ProjectSearchResult successful");

    } catch (err) {
      console.error('❌ Navigation error:', err);
      Alert.alert('Error', 'Failed to navigate to project search');
    } finally {
      setIsSearching(false);
    }
  };

  // CONTRACT SEARCH HANDLER
  const handleContractSearch = () => {
    console.log("📝 Contract Search button pressed!");

    // Validation
    if (!selectedDate) {
      console.log("❌ Validation failed: No date selected");
      return setError('Please select a date');
    }
    if (!coords) {
      console.log("❌ Validation failed: No location selected");
      return setError('Please select a location');
    }
    if (Object.values(selectedSlots).filter(Boolean).length === 0) {
      console.log("❌ Validation failed: No time slots selected");
      return setError('Select at least one time slot');
    }
    if (!totalHours || parseFloat(totalHours) <= 0) {
      console.log("❌ Validation failed: Invalid hours");
      return setError('Enter valid total hours');
    }
    if (!customerId) {
      console.log("❌ Validation failed: No customer ID");
      return setError('Unable to identify customer.');
    }

    console.log("✅ Validation passed");

    // Extract sub_service_id from selectedSubservices
    const subServiceIds = selectedSubservices.map(s => s.sub_service_id);
    
    // Extract unique service IDs from selectedServices
    const serviceIds = [...new Set(selectedServices.map(s => s.service_id))];

    // Build schedule dates
    const scheduleDates = buildSchedule();

    console.log("📦 Navigation payload:", {
      selectedSubservices,
      subServiceIds,
      serviceIds,
      coords,
      selectedDate,
      displayDate,
      selectedSlots,
      scheduleDates,
      totalHours,
      isUrgent,
      locationText,
      customerId,
    });

    try {
      // Navigate to SearchContractScreen
      navigation.navigate('SearchContractScreen', {
        selectedSubservices: selectedSubservices,
        subServiceIds: subServiceIds,
        serviceIds: serviceIds,
        coords: coords,
        selectedDate: selectedDate, // YYYY-MM-DD format
        displayDate: displayDate, // DD-MM-YYYY format
        selectedSlots: selectedSlots,
        scheduleDates: scheduleDates,
        totalHours: parseFloat(totalHours),
        isUrgent: isUrgent,
        locationText: locationText,
        customerId: customerId,
        favoriteHandymen:favoriteHandymen
      });

      console.log("✅ Navigation to SearchContractScreen successful");

    } catch (err) {
      console.error('❌ Navigation error:', err);
      Alert.alert('Error', 'Failed to navigate to contract search');
    }
  };

  // REGULAR SEARCH HANDLER
  const handleSearch = async () => {
    console.log("🔍 Regular Search button pressed!");

    // Validation
    if (!selectedDate) return setError('Please select a date');
    if (!coords) return setError('Please select a location');
    if (Object.values(selectedSlots).filter(Boolean).length === 0)
      return setError('Select at least one time slot');
    if (!totalHours || parseFloat(totalHours) <= 0)
      return setError('Enter valid total hours');
    if (!customerId) return setError('Unable to identify customer.');

    const scheduleDates = buildSchedule();
    const subServiceIds = selectedSubservices.map(s => s.sub_service_id);

    // Build payload with correct date format (YYYY-MM-DD)
    const payload = {
      CustomerID: customerId,
      SubServiceIds: subServiceIds,
      StartDate: selectedDate, // Already in YYYY-MM-DD format
      TotalHours: parseFloat(totalHours),
      ScheduleDates: scheduleDates,
      lat: coords.lat,
      Lng: coords.lng, // Capital L to match backend
      IsUrgent: isUrgent, 
      IsOutOfRegular:isOutOfRegular
    };

    try {
      setIsSearching(true);
      console.log("📤 Search payload:", JSON.stringify(payload, null, 2));
      
      const res = await axios.post(
        `${BASE_URL}/Customerapi/GetAvailableHandymenWithScheduling`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
      
      console.log("📥 Search response 1:", res.data);
      const handymenList=res.data.Handymen;
      setFavoriteHandymen(handymenList.map(hl=>hl.isFavorite==true));
      console.log("Favorite Handymen List:", favoriteHandymen);

      // Check if we got handymen
      if (!res.data.Handymen || res.data.Handymen.length === 0) {
        Alert.alert(
          'No Handymen Found',
          'No available handymen match your search criteria. Try adjusting your filters or time slots.',
          [{ text: 'OK' }]
        );
        setIsSearching(false);
        return;
      }

      // Extract customer location from API response
      const customerLocation = res.data.CustomerLocation || {};
      const customerLat = customerLocation.customerLat || coords.lat;
      const customerLng = customerLocation.customerLng || coords.lng;

      console.log("📍 Customer location from API:", { customerLat, customerLng });

      // Navigate with all necessary data including API customer location
      navigation.navigate('AvailableHandymen', {
        // API Response data
        handymen: res.data.Handymen,
        apiResponse: res.data,
        isUrgent: res.data.IsUrgent,
        //isOutOfRegular:res.data.IsOutOfRegular,
        // Search criteria for reference with actual customer location from API
        searchCriteria: {
          customerId: customerId,
          subServiceIds: subServiceIds,
          scheduleDates: scheduleDates,
          totalHours: parseFloat(totalHours),
          startDate: selectedDate,
          // Use customer location from API response
          latitude: customerLat,
          longitude: customerLng,
          selectedServices: selectedServices,
          selectedSubservices: selectedSubservices,
        }
      });

    } catch (err) {
      console.error('❌ Search error:', err);
      console.error('❌ Error response:', err.response?.data);
      Alert.alert(
        'Search Error', 
        err.response?.data?.Message || 'Failed to search handymen. Please try again.'
      );
    } finally {
      setIsSearching(false);
    }
  };

  const dayAbbr = name => {
    const map = {
      Sunday: 'S',
      Monday: 'M',
      Tuesday: 'T',
      Wednesday: 'W',
      Thursday: 'Th',
      Friday: 'F',
      Saturday: 'Sa'
    };
    return map[name] || name.slice(0, 1);
  };

  if (isLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#27B0F7" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const selectedCount = Object.values(selectedSlots).filter(Boolean).length;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#27B0F7" />

      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Search Handyman</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {error ? (
          <View style={styles.errorContainer}>
            <MaterialCommunityIcons name="alert-circle" size={20} color="#EF4444" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Date Picker */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Service Date</Text>
          <TouchableOpacity
            style={styles.inputContainer}
            onPress={() => setShowPicker(true)}
          >
            <Text style={styles.dateText}>{displayDate}</Text>
            <MaterialCommunityIcons name="calendar" size={20} color="#64748B" />
          </TouchableOpacity>

          {showPicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              minimumDate={new Date()}
              onChange={(event, selected) => {
                setShowPicker(false);
                if (selected) {
                  // Format for API (YYYY-MM-DD)
                  const apiFormatted = selected.getFullYear() + '-' +
                    ('0' + (selected.getMonth() + 1)).slice(-2) + '-' +
                    ('0' + selected.getDate()).slice(-2);
                  
                  // Format for display (DD-MM-YYYY)
                  const displayFormatted = ('0' + selected.getDate()).slice(-2) + '-' +
                    ('0' + (selected.getMonth() + 1)).slice(-2) + '-' +
                    selected.getFullYear();

                  setSelectedDate(apiFormatted);
                  setDisplayDate(displayFormatted);
                  setDate(selected);
                }
              }}
            />
          )}
        </View>

        {/* Time Slots */}
        <View style={styles.section}>
          <View style={styles.slotHeader}>
            <Text style={styles.sectionTitle}>Select Time Slots</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{selectedCount} selected</Text>
            </View>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View>
              {/* Header Row */}
              <View style={styles.gridRow}>
                <View style={styles.timeHeaderCell} />

                {days.map(day => (
                  <TouchableOpacity
                    key={`day-${day.day_id}`}
                    style={styles.dayHeaderCell}
                    onPress={() => toggleColumn(day.day_id)}
                  >
                    <Text style={styles.dayHeaderText}>{dayAbbr(day.day_name)}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Rows */}
              {slots.map(slot => (
                <View key={`slot-${slot.slot_id}`} style={styles.gridRow}>
                  <TouchableOpacity
                    style={styles.timeCell}
                    onPress={() => toggleRow(slot.slot_id)}
                  >
                    <Text style={styles.timeText}>{slot.slot_label}</Text>
                  </TouchableOpacity>

                  {days.map(day => {
                    const key = `${slot.slot_id}-${day.day_id}`;
                    const active = !!selectedSlots[key];

                    return (
                      <TouchableOpacity
                        key={key}
                        style={[styles.slotCell, active && styles.slotCellActive]}
                        onPress={() => toggleSlot(slot.slot_id, day.day_id)}
                      >
                        {active && (
                          <MaterialCommunityIcons name="check" size={18} color="#fff" />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Hours */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Total Estimated Hours</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="Enter hours"
              value={totalHours}
              onChangeText={setTotalHours}
            />
            <MaterialCommunityIcons name="clock-outline" size={20} color="#64748B" />
          </View>
        </View>

        {/* Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Service Location</Text>

          <TouchableOpacity
            style={styles.addressContainer}
            onPress={() => {
              setTempCoords(coords);
              setMapVisible(true);
            }}
          >
            <MaterialCommunityIcons name="map-marker" size={24} color="#27B0F7" />
            <View style={styles.addressTextContainer}>
              <Text style={styles.addressLabel}>
                {coords ? 'Selected Location' : 'Select Location'}
              </Text>
              <Text style={styles.addressCoords}>{locationText}</Text>
            </View>

            <MaterialCommunityIcons name="chevron-right" size={22} color="#94A3B8" />
          </TouchableOpacity>
        </View>
        
        {/* Urgent Checkbox */}
        {/* <View style={styles.section}>
          <TouchableOpacity
            style={styles.checkboxContainer}
            onPress={() => setIsUrgent(!isUrgent)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, isUrgent && styles.checkboxActive]}>
              {isUrgent && (
                <MaterialCommunityIcons name="check" size={18} color="#fff" />
              )}
            </View>
            <Text style={styles.checkboxLabel}>Urgent Needed?</Text>
          </TouchableOpacity>
          
          {isUrgent && (
            <View style={styles.warningContainer}>
              <MaterialCommunityIcons name="alert" size={16} color="#F59E0B" />
              <Text style={styles.warningText}>Rate will be doubled from usual</Text>
            </View>
          )}
        </View> */}
        {/* Is Out Of Regular Checkbox */}
        <View style={styles.section}>
          <TouchableOpacity
            style={styles.checkboxContainer}
            onPress={() => setIsOutOfRegular(!isOutOfRegular)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, isOutOfRegular && styles.checkboxActive]}>
              {isOutOfRegular && (
                <MaterialCommunityIcons name="check" size={18} color="#fff" />
              )}
            </View>
            <Text style={styles.checkboxLabel}>Out Of Regular?</Text>
          </TouchableOpacity>
          
          {isOutOfRegular && (
            <View style={styles.warningContainer}>
              <MaterialCommunityIcons name="alert" size={16} color="#F59E0B" />
              <Text style={styles.warningText}>Will find handymen even if they are not avaiable, Note: Rate will be doubled from usual</Text>
            </View>
          )}
        </View>

        {/* Project Search Button */}
        {/* <TouchableOpacity
          style={styles.projectSearchButton}
          onPress={handleProjectSearch}
          disabled={isLoadingCustomer || isSearching}
        >
          <LinearGradient
            colors={['#8B5CF6', '#6366F1']}
            style={styles.searchGradient}
          >
            {isSearching ? (
              <ActivityIndicator size={24} color="#FFF" />
            ) : (
              <MaterialCommunityIcons name="briefcase-search" size={24} color="#FFF" />
            )}
            <Text style={styles.searchText}>
              {isLoadingCustomer ? 'Loading...' : 'Project Search'}
            </Text>
          </LinearGradient>
        </TouchableOpacity> */}

        {/* Contract Search Button */}
        {/* <TouchableOpacity
          style={styles.contractSearchButton}
          onPress={handleContractSearch}
          disabled={isLoadingCustomer || isSearching}
        >
          <LinearGradient
            colors={['#10B981', '#059669']}
            style={styles.searchGradient}
          >
            {isSearching ? (
              <ActivityIndicator size={24} color="#FFF" />
            ) : (
              <MaterialCommunityIcons name="file-document-outline" size={24} color="#FFF" />
            )}
            <Text style={styles.searchText}>
              {isLoadingCustomer ? 'Loading...' : 'Contract Search'}
            </Text>
          </LinearGradient>
        </TouchableOpacity> */}

        {/* Regular Search Button */}
        <TouchableOpacity
          style={styles.searchButton}
          onPress={handleSearch}
          disabled={isLoadingCustomer || isSearching}
        >
          <LinearGradient
            colors={['#4ECAEF', '#0096FF']}
            style={styles.searchGradient}
          >
            {isSearching ? (
              <ActivityIndicator size={24} color="#FFF" />
            ) : (
              <MaterialCommunityIcons name="magnify" size={24} color="#FFF" />
            )}
            <Text style={styles.searchText}>
              {isLoadingCustomer ? 'Loading...' : isSearching ? 'Searching...' : 'Search Handymen'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      {/* MAP MODAL */}
      <Modal visible={mapVisible} animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.mapHeader}>
            <Text style={styles.mapHeaderTitle}>Select Location</Text>
            <TouchableOpacity onPress={() => setMapVisible(false)}>
              <MaterialCommunityIcons name="close" size={28} color="#000" />
            </TouchableOpacity>
          </View>

          {/* SEARCH BAR */}
          <View style={styles.mapSearchContainer}>
            <TextInput
              style={styles.mapSearch}
              placeholder="Search..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={searchLocation}
            />

            <TouchableOpacity onPress={searchLocation}>
              <MaterialCommunityIcons name="magnify" size={24} color="#4FD1E8" />
            </TouchableOpacity>
          </View>

          {/* MAP */}
          <MapView
            style={styles.map}
            region={{
              latitude: tempCoords?.lat || 30.3753,
              longitude: tempCoords?.lng || 69.3451,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
            onPress={e => {
              const { latitude, longitude } = e.nativeEvent.coordinate;
              setTempCoords({ lat: latitude, lng: longitude });
            }}
          >
            {tempCoords && (
              <Marker
                coordinate={{
                  latitude: tempCoords.lat,
                  longitude: tempCoords.lng,
                }}
                draggable
                onDragEnd={e => {
                  const { latitude, longitude } = e.nativeEvent.coordinate;
                  setTempCoords({ lat: latitude, lng: longitude });
                }}
              />
            )}
          </MapView>

          {/* BOTTOM BUTTONS */}
          <View style={styles.mapButtons}>
            <TouchableOpacity style={styles.mapBtn} onPress={getCurrentLocation}>
              <MaterialCommunityIcons name="crosshairs-gps" size={20} color="#FFF" />
              <Text style={styles.mapBtnText}>My Location</Text></TouchableOpacity>

        <TouchableOpacity
          style={[styles.mapBtn, styles.mapBtnPrimary]}
          onPress={confirmLocation}
        >
          <MaterialCommunityIcons name="check" size={20} color="#FFF" />
          <Text style={styles.mapBtnText}>Confirm</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
</SafeAreaView>)};
const styles = StyleSheet.create({
container: { flex: 1, backgroundColor: '#F0F4F8' },
header: {
paddingTop: 24,
paddingBottom: 20,
paddingHorizontal: 20,
backgroundColor: '#27B0F7',
borderBottomLeftRadius: 24,
borderBottomRightRadius: 24,
flexDirection: 'row',
alignItems: 'center',
},
backButton: {
position: 'absolute',
left: 20,
top: 28,
},
headerTitle: {
color: '#FFF',
fontSize: 22,
fontWeight: '700',
textAlign: 'center',
flex: 1,
},
scrollView: { flex: 1 },
scrollContent: { padding: 16 },
loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
loadingText: { marginTop: 10, color: '#64748B' },
section: { marginBottom: 24 },
sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1E293B', marginBottom: 10 },
inputContainer: {
backgroundColor: '#FFF',
borderRadius: 12,
padding: 14,
flexDirection: 'row',
alignItems: 'center',
},
dateText: { flex: 1, fontSize: 16, color: '#1E293B' },
input: { flex: 1, fontSize: 16 },
errorContainer: {
backgroundColor: '#FEE2E2',
padding: 12,
borderRadius: 10,
flexDirection: 'row',
marginBottom: 16,
},
errorText: { color: '#EF4444', marginLeft: 8, flex: 1 },
slotHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
countBadge: {
backgroundColor: '#27B0F7',
paddingHorizontal: 12,
paddingVertical: 6,
borderRadius: 12,
},
countText: { color: '#FFF', fontSize: 12, fontWeight: '600' },
gridRow: { flexDirection: 'row', marginBottom: 8 },
timeHeaderCell: { width: 90 },
dayHeaderCell: { width: 44, alignItems: 'center', justifyContent: 'center' },
dayHeaderText: { fontWeight: '700', color: '#1E293B', fontSize: 13 },
timeCell: { width: 90, justifyContent: 'center' },
timeText: { color: '#1E293B', fontWeight: '600', fontSize: 12 },
slotCell: {
width: 44,
height: 44,
backgroundColor: '#CBD5E1',
borderRadius: 8,
marginRight: 6,
alignItems: 'center',
justifyContent: 'center',
},
slotCellActive: { backgroundColor: '#27B0F7' },
addressContainer: {
backgroundColor: '#FFF',
padding: 16,
borderRadius: 12,
flexDirection: 'row',
alignItems: 'center',
},
addressTextContainer: { flex: 1, marginLeft: 10 },
addressLabel: { fontWeight: '700', color: '#1E293B' },
addressCoords: { color: '#64748B', marginTop: 2, fontSize: 13 },
searchButton: {
marginTop: 10,
borderRadius: 30,
overflow: 'hidden',
marginBottom: 20,
shadowColor: '#0096FF',
shadowOffset: { width: 0, height: 4 },
shadowOpacity: 0.3,
shadowRadius: 8,
elevation: 6,
},
projectSearchButton: {
marginTop: 10,
borderRadius: 30,
overflow: 'hidden',
marginBottom: 10,
shadowColor: '#8B5CF6',
shadowOffset: { width: 0, height: 4 },
shadowOpacity: 0.3,
shadowRadius: 8,
elevation: 6,
},
contractSearchButton: {
marginTop: 10,
borderRadius: 30,
overflow: 'hidden',
marginBottom: 10,
shadowColor: '#10B981',
shadowOffset: { width: 0, height: 4 },
shadowOpacity: 0.3,
shadowRadius: 8,
elevation: 6,
},
searchGradient: {
padding: 16,
flexDirection: 'row',
justifyContent: 'center',
alignItems: 'center',
},
searchText: { color: '#FFF', fontSize: 18, marginLeft: 10, fontWeight: '700' },
modalContainer: { flex: 1, backgroundColor: '#FFF' },
mapHeader: {
padding: 16,
borderBottomWidth: 1,
borderColor: '#E2E8F0',
flexDirection: 'row',
justifyContent: 'space-between',
alignItems: 'center',
},
mapHeaderTitle: { fontSize: 20, fontWeight: '700' },
mapSearchContainer: {
padding: 12,
flexDirection: 'row',
backgroundColor: '#F8FAFC',
alignItems: 'center',
},
mapSearch: {
flex: 1,
backgroundColor: '#FFF',
padding: 10,
borderRadius: 8,
borderWidth: 1,
borderColor: '#E2E8F0',
marginRight: 10,
},
map: { flex: 1 },
mapButtons: { padding: 16, flexDirection: 'row', gap: 10 },
mapBtn: {
flex: 1,
backgroundColor: '#64748B',
padding: 14,
borderRadius: 10,
alignItems: 'center',
flexDirection: 'row',
justifyContent: 'center',
},
mapBtnPrimary: { backgroundColor: '#27B0F7' },
mapBtnText: { color: '#FFF', fontWeight: '700', marginLeft: 8 },
checkboxContainer: {
flexDirection: 'row',
alignItems: 'center',
backgroundColor: '#FFF',
padding: 16,
borderRadius: 12,
},
checkbox: {
width: 24,
height: 24,
borderRadius: 6,
borderWidth: 2,
borderColor: '#CBD5E1',
alignItems: 'center',
justifyContent: 'center',
},
checkboxActive: {
backgroundColor: '#27B0F7',
borderColor: '#27B0F7',
},
checkboxLabel: {
fontSize: 16,
fontWeight: '600',
color: '#1E293B',
marginLeft: 12,
},
warningContainer: {
flexDirection: 'row',
alignItems: 'center',
backgroundColor: '#FEF3C7',
padding: 10,
borderRadius: 8,
marginTop: 10,
},
warningText: {
color: '#92400E',
fontSize: 13,
marginLeft: 6,
fontWeight: '500',
},
});

// PROJECT SEARCH HANDLER - No Validation
const handleProjectSearch = async () => {
  console.log("🔍 Project Search button pressed!");

  // Only check for customer ID
  if (!customerId) {
    console.log("❌ Validation failed: No customer ID");
    return setError('Unable to identify customer.');
  }

  console.log("✅ Proceeding to Project Search");

  // Build selected slot IDs array (if any selected)
  const selectedSlotIds = Object.entries(selectedSlots)
    .filter(([key, val]) => val)
    .map(([key]) => {
      const [slotId] = key.split('-').map(Number);
      return slotId;
    });

  // Get unique slot IDs
  const uniqueSlotIds = [...new Set(selectedSlotIds)];

  console.log("📦 Navigation payload:", {
    customerId,
    subServiceIds: selectedSubservices.map(s => s.sub_service_id),
    visitingDate: selectedDate || null,
    slotIds: uniqueSlotIds,
    location: coords || null,
    locationText: locationText || 'Not specified',
    selectedServices,
    selectedSubservices,
    isUrgent,
  });

  try {
    setIsSearching(true);

    // Navigate to Project Search Results
    navigation.navigate('ProjectSearchResult', {
      customerId: customerId,
      subServiceIds: selectedSubservices.map(s => s.sub_service_id),
      visitingDate: selectedDate || null,
      slotIds: uniqueSlotIds,
      location: coords ? {
        lat: coords.lat,
        lng: coords.lng,
      } : null,
      locationText: locationText || 'Not specified',
      selectedServices: selectedServices,
      selectedSubservices: selectedSubservices,
      isUrgent: isUrgent,
    });

    console.log("✅ Navigation to ProjectSearchResult successful");

  } catch (err) {
    console.error('❌ Navigation error:', err);
    Alert.alert('Error', 'Failed to navigate to project search');
  } finally {
    setIsSearching(false);
  }
};

// CONTRACT SEARCH HANDLER - No Validation
// const handleContractSearch = () => {
//   console.log("📝 Contract Search button pressed!");

//   // Only check for customer ID
//   if (!customerId) {
//     console.log("❌ Validation failed: No customer ID");
//     return setError('Unable to identify customer.');
//   }

//   console.log("✅ Proceeding to Contract Search");

//   // Extract sub_service_id from selectedSubservices
//   const subServiceIds = selectedSubservices.map(s => s.sub_service_id);
  
//   // Extract unique service IDs from selectedServices
//   const serviceIds = [...new Set(selectedServices.map(s => s.service_id))];

//   // Build schedule dates (if any selected)
//   const scheduleDates = buildSchedule();

//   console.log("📦 Navigation payload:", {
//     selectedSubservices,
//     subServiceIds,
//     serviceIds,
//     coords: coords || null,
//     selectedDate: selectedDate || null,
//     displayDate: displayDate || null,
//     selectedSlots,
//     scheduleDates,
//     totalHours: totalHours ? parseFloat(totalHours) : 0,
//     isUrgent,
//     locationText: locationText || 'Not specified',
//     customerId,
//   });

//   try {
//     // Navigate to SearchContractScreen
//     navigation.navigate('SearchContractScreen', {
//       selectedSubservices: selectedSubservices,
//       subServiceIds: subServiceIds,
//       serviceIds: serviceIds,
//       coords: coords || null,
//       selectedDate: selectedDate || null,
//       displayDate: displayDate || null,
//       selectedSlots: selectedSlots,
//       scheduleDates: scheduleDates,
//       totalHours: totalHours ? parseFloat(totalHours) : 0,
//       isUrgent: isUrgent,
//       locationText: locationText || 'Not specified',
//       customerId: customerId,
//     });

//     console.log("✅ Navigation to SearchContractScreen successful");

//   } catch (err) {
//     console.error('❌ Navigation error:', err);
//     Alert.alert('Error', 'Failed to navigate to contract search');
//   }
// };