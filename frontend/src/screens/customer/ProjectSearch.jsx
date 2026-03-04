import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert, ActivityIndicator, Modal, Platform } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import axios from 'axios';
import { BASE_URL } from '../../config/apiconfig';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';

export default function ProjectSearch() {
  const navigation = useNavigation();
  const route = useRoute();

  const {
    selectedSubservices = [],
    subServiceIds = [],
    serviceIds = [],
    coords: navCoords = null,
  } = route.params || {};

  const [visitingDate, setVisitingDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedSlots, setSelectedSlots] = useState([]);
  const [slots, setSlots] = useState([]);
  const [isSlotDropdownOpen, setIsSlotDropdownOpen] = useState(false);
  const [coords, setCoords] = useState(navCoords);
  const [locationText, setLocationText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isUrgent, setIsUrgent] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [tempCoords, setTempCoords] = useState(null);
  const [mapRegion, setMapRegion] = useState({
    latitude: navCoords ? navCoords.lat : 30.3753,
    longitude: navCoords ? navCoords.lng : 69.3451,
    latitudeDelta: navCoords ? 0.01 : 10,
    longitudeDelta: navCoords ? 0.01 : 10,
  });

  useEffect(() => {
    fetchSlots();
  }, []);

  useEffect(() => {
    fetchUserLocation();
  }, []);

  const fetchSlots = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/HandymanApi/GetSlots`);
      console.log('Slots loaded:', response.data);
      setSlots(response.data);
    } catch (error) {
      console.error('Error fetching slots:', error);
      Alert.alert('Error', 'Failed to load time slots. Please refresh.');
    }
  };

  const fetchUserLocation = async () => {
    setIsLoading(true);
    if (coords) {
      await fetchAddress(coords);
      setIsLoading(false);
      return;
    }
    const userId = await AsyncStorage.getItem('userId');
    if (userId) {
      try {
        const response = await axios.get(`${BASE_URL}/Customerapi/getlocation/${userId}`);
        if (response.data) {
          const newCoords = {
            lat: parseFloat(response.data.Latitude),
            lng: parseFloat(response.data.Longitude),
          };
          setCoords(newCoords);
          setMapRegion({
            latitude: newCoords.lat,
            longitude: newCoords.lng,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          });
          await fetchAddress(newCoords);
        }
      } catch (error) {
        console.error('Error fetching location:', error);
        setLocationText('Unable to load location');
      }
    }
    setIsLoading(false);
  };

  const fetchAddress = async (coordinates) => {
    if (!coordinates?.lat || !coordinates?.lng) return;
    try {
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coordinates.lat}&lon=${coordinates.lng}`
      );
      const geoData = await geoRes.json();
      const addr = geoData.address || {};
      const city = addr.city || addr.town || addr.village || '';
      const area = addr.suburb || addr.neighbourhood || addr.hamlet || addr.village || addr.town || addr.county || '';
      const postalCode = addr.postcode || '';
      setLocationText(
        [city, area, postalCode].filter(Boolean).join(', ') || 'Unknown Location'
      );
    } catch (error) {
      console.error('Reverse geocode failed:', error);
      setLocationText('Unknown Location');
    }
  };

  const toggleSlotSelection = (slotId) => {
    setSelectedSlots(prev => {
      if (prev.includes(slotId)) {
        return prev.filter(id => id !== slotId);
      } else {
        return [...prev, slotId];
      }
    });
  };

  const getSelectedSlotsText = () => {
    if (selectedSlots.length === 0) return 'Select time slots';
    if (selectedSlots.length === 1) {
      const slot = slots.find(s => s.slot_id === selectedSlots[0]);
      return slot ? slot.slot_label : 'Select time slots';
    }
    return `${selectedSlots.length} slots selected`;
  };

  const handleFindLocation = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required');
        return;
      }
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const newCoords = {
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      };
      setTempCoords(newCoords);
      setMapRegion({
        latitude: newCoords.lat,
        longitude: newCoords.lng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } catch (error) {
      console.error('Error getting location:', error);
      Alert.alert('Error', 'Unable to get current location');
    }
  };

  const handleMapSearch = async () => {
    if (!searchQuery.trim()) return;
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQuery + ', Pakistan'
        )}&countrycodes=pk&limit=1`
      );
      const data = await response.json();
      if (data.length > 0) {
        const { lat, lon } = data[0];
        const newCoords = {
          lat: parseFloat(lat),
          lng: parseFloat(lon),
        };
        setTempCoords(newCoords);
        setMapRegion({
          latitude: newCoords.lat,
          longitude: newCoords.lng,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
      } else {
        Alert.alert('Not Found', 'Location not found!');
      }
    } catch (error) {
      console.error('Search error:', error);
      Alert.alert('Error', 'Search failed');
    }
  };

  const handleMapDone = async () => {
    if (!tempCoords) {
      Alert.alert('Error', 'Please select a location');
      return;
    }
    setCoords(tempCoords);
    await fetchAddress(tempCoords);
    setShowMapModal(false);
    setSearchQuery('');
  };

  const handleMapCancel = () => {
    setShowMapModal(false);
    setSearchQuery('');
    setTempCoords(null);
  };

  const onMapPress = (e) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setTempCoords({ lat: latitude, lng: longitude });
  };

  const handleProjectSearch = async () => {
    if (!visitingDate) {
      Alert.alert('Missing Information', 'Please select a visiting date');
      return;
    }
    if (selectedSlots.length === 0) {
      Alert.alert('Missing Information', 'Please select at least one time slot');
      return;
    }
    if (!coords) {
      Alert.alert('Missing Information', 'Please select a location');
      return;
    }
    const userId = await AsyncStorage.getItem('userId');
    if (!userId) {
      Alert.alert('Error', 'Please log in to continue');
      return;
    }
    try {
      setIsLoading(true);
      console.log('Step 1: Fetching customer information...');
      const customerRes = await axios.get(`${BASE_URL}/api/GetCustomerByUserId/${userId}`);
      console.log('Customer Response:', customerRes.data);
      if (!customerRes.data || !customerRes.data.c_id) {
        Alert.alert('Error', 'Unable to load customer information. Customer ID not found.');
        setIsLoading(false);
        return;
      }
      const customerId = String(customerRes.data.c_id);
      console.log('Step 2: Customer ID:', customerId);
      const formattedDate = visitingDate.toISOString().split('T')[0];
      const payload = {
        CustomerID: customerId,
        SubServiceIds: subServiceIds,
        VisitingDate: formattedDate,
        SlotIds: selectedSlots,
        lat: coords.lat,
        Lng: coords.lng,
        IsUrgent: isUrgent
      };
      console.log('Step 3: Sending payload:', JSON.stringify(payload, null, 2));
      const response = await axios.post(
        `${BASE_URL}/ProjectApi/GetAvailableHandymenForProject`,
        payload
      );
      console.log('Step 4: API Response received:', response.data);
      if (response.data.Handymen && response.data.Handymen.length > 0) {
        console.log('✅ Available Handymen:', response.data.Handymen);
        navigation.navigate('ProjectResults', {
          handymen: response.data.Handymen,
          visitingDate: formattedDate,
          selectedSlots: selectedSlots,
          location: coords,
          subServiceIds: subServiceIds,
          selectedSubservices: selectedSubservices,
          isUrgent: isUrgent
        });
      } else {
        console.log('No handymen found. Response:', response.data);
        let message = 'No available handymen found for the selected criteria.';
        if (response.data.FilteringReasons && response.data.FilteringReasons.length > 0) {
          console.log('Filtering Reasons:', response.data.FilteringReasons);
          message += '\n\nReasons:\n' + response.data.FilteringReasons.slice(0, 3).join('\n');
        }
        Alert.alert('No Results', message);
      }
    } catch (error) {
      console.error('❌ Error searching handymen:', error);
      if (error.response) {
        console.error('Error Response Data:', error.response.data);
        console.error('Error Status:', error.response.status);
        let errorMessage = 'Failed to search for handymen.\n\n';
        if (error.response.data) {
          if (error.response.data.Message) {
            errorMessage += `Error: ${error.response.data.Message}`;
          } else if (error.response.data.ExceptionMessage) {
            errorMessage += `Error: ${error.response.data.ExceptionMessage}`;
          } else if (typeof error.response.data === 'string') {
            errorMessage += `Error: ${error.response.data}`;
          } else {
            errorMessage += `Error: ${JSON.stringify(error.response.data)}`;
          }
        }
        Alert.alert('Error', errorMessage);
      } else if (error.request) {
        console.error('No response received:', error.request);
        Alert.alert('Error', 'No response from server. Please check:\n\n1. API is running\n2. Network connection\n3. CORS settings');
      } else {
        console.error('Request setup error:', error.message);
        Alert.alert('Error', `Request Error: ${error.message}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setVisitingDate(selectedDate);
    }
  };

  if (isLoading && !coords) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#27B0F7" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.headerCard}>
          <Text style={styles.headerTitle}>Project Search</Text>
          <Text style={styles.headerSubtitle}>Schedule a site visit for your project</Text>
        </View>

        <View style={styles.detailsCard}>
          <Text style={styles.cardTitle}>Visit Details</Text>
          
          <View style={styles.formGroup}>
            <View style={styles.formLabel}>
              <MaterialCommunityIcons name="calendar" size={18} color="#27B0F7" />
              <Text style={styles.formLabelText}>Visiting Date</Text>
            </View>
            <TouchableOpacity style={styles.dateInput} onPress={() => setShowDatePicker(true)}>
              <Text style={styles.dateText}>{visitingDate.toDateString()}</Text>
              <MaterialCommunityIcons name="calendar" size={20} color="#6B7280" />
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={visitingDate}
                mode="date"
                display="default"
                minimumDate={new Date()}
                onChange={onDateChange}
              />
            )}
          </View>

          <View style={styles.formGroup}>
            <View style={styles.formLabel}>
              <MaterialCommunityIcons name="clock-outline" size={18} color="#27B0F7" />
              <Text style={styles.formLabelText}>Preferred Time Slots</Text>
            </View>
            <TouchableOpacity
              style={styles.slotDropdownButton}
              onPress={() => setIsSlotDropdownOpen(!isSlotDropdownOpen)}
            >
              <Text style={[styles.slotDropdownButtonText,selectedSlots.length === 0 && styles.placeholderText]}>
                {getSelectedSlotsText()}
              </Text>
              <MaterialCommunityIcons
                name={isSlotDropdownOpen ? "chevron-up" : "chevron-down"}
                size={20}
                color="#6B7280"
              />
            </TouchableOpacity>

            {isSlotDropdownOpen && (
              <View style={styles.slotDropdownMenu}>
                {slots.length === 0 ? (
                  <Text style={styles.noSlotsMessage}>No slots available</Text>
                ) : (
                  slots.map(slot => (
                    <TouchableOpacity
                      key={slot.slot_id}
                      style={styles.slotOption}
                      onPress={() => toggleSlotSelection(slot.slot_id)}
                    >
                      <View style={[styles.slotCheckbox,selectedSlots.includes(slot.slot_id) && styles.slotCheckboxChecked]}>
                        {selectedSlots.includes(slot.slot_id) && (
                          <MaterialCommunityIcons name="check" size={16} color="#FFFFFF" />
                        )}
                      </View>
                      <Text style={styles.slotLabelText}>{slot.slot_label}</Text>
                    </TouchableOpacity>
                  ))
                )}
              </View>
            )}

            {selectedSlots.length > 0 && (
              <View style={styles.selectedSlotsTags}>
                {selectedSlots.map(slotId => {
                  const slot = slots.find(s => s.slot_id === slotId);
                  return slot ? (
                    <View key={slotId} style={styles.slotTag}>
                      <Text style={styles.slotTagText}>{slot.slot_label}</Text>
                      <TouchableOpacity onPress={() => toggleSlotSelection(slotId)}>
                        <MaterialCommunityIcons name="close" size={14} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  ) : null;
                })}
              </View>
            )}
          </View>

          <View style={styles.urgentSection}>
            <TouchableOpacity
              style={styles.urgentCheckboxWrapper}
              onPress={() => setIsUrgent(!isUrgent)}
            >
              <View style={[styles.urgentCheckbox,isUrgent && styles.urgentCheckboxChecked]}>
                {isUrgent && <MaterialCommunityIcons name="check" size={18} color="#FFFFFF" />}
              </View>
              <View style={styles.urgentLabelContent}>
                <View style={styles.urgentLabelHeader}>
                  <MaterialCommunityIcons name="alert-circle" size={18} color="#F59E0B" />
                  <Text style={styles.urgentLabelText}>Urgent Search</Text>
                </View>
                <Text style={styles.urgentDescription}>
                  Mark as urgent to prioritize finding available handymen quickly. Urgent requests may have additional priority.
                </Text>
              </View>
            </TouchableOpacity>

            {isUrgent && (
              <View style={styles.urgentWarningBox}>
                <View style={styles.urgentWarningContent}>
                  <MaterialCommunityIcons name="alert-circle" size={20} color="#F59E0B" />
                  <Text style={styles.urgentWarningText}>
                    All service rates will be charged at <Text style={styles.urgentWarningBold}>2× the standard price</Text> due to urgent nature.
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>

        <View style={styles.locationCard}>
          <View style={styles.formLabel}>
            <MaterialCommunityIcons name="map-marker" size={18} color="#27B0F7" />
            <Text style={styles.formLabelText}>Project Location</Text>
          </View>

          <TouchableOpacity style={styles.locationSelector} onPress={() => setShowMapModal(true)}>
            <View style={styles.locationContent}>
              <View style={styles.locationIconWrapper}>
                <MaterialCommunityIcons name="map-marker" size={24} color="#27B0F7" />
              </View>
              <View style={styles.locationInfo}>
                <Text style={styles.locationTitle}>
                  {coords ? 'Current Location' : 'Select Location'}
                </Text>
                <Text style={styles.locationAddress}>
                  {coords
                    ? (locationText || `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`)
                    : 'Click to select your project location'}
                </Text>
              </View>
              <TouchableOpacity style={styles.locationChangeBtn} onPress={() => setShowMapModal(true)}>
                <Text style={styles.locationChangeBtnText}>Change</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.submitButton,isLoading && styles.submitButtonDisabled]}
          onPress={handleProjectSearch}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>Search</Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      <Modal visible={showMapModal} transparent={false} animationType="slide" onRequestClose={handleMapCancel}>
        <View style={styles.mapModalContainer}>
          <View style={styles.mapModalHeader}>
            <Text style={styles.mapModalTitle}>Select Project Location</Text>
            <TouchableOpacity onPress={handleMapCancel}>
              <MaterialCommunityIcons name="close" size={24} color="#1F2937" />
            </TouchableOpacity>
          </View>

          <View style={styles.mapControls}>
            <View style={styles.mapSearchRow}>
              <TextInput
                style={styles.mapSearchInput}
                placeholder="🔍 Search location..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={handleMapSearch}
              />
              <TouchableOpacity style={styles.mapControlBtn} onPress={handleMapSearch}>
                <Text style={styles.mapControlBtnText}>Search</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.mapButtonRow}>
              <TouchableOpacity style={styles.mapLocationBtn} onPress={handleFindLocation}>
                <MaterialCommunityIcons name="crosshairs-gps" size={16} color="#FFFFFF" />
                <Text style={styles.mapLocationBtnText}>My Location</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.mapDoneBtn} onPress={handleMapDone}>
                <Text style={styles.mapDoneBtnText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>

          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            region={mapRegion}
            onPress={onMapPress}
            onRegionChangeComplete={setMapRegion}
          >
            {tempCoords && (
              <Marker
                coordinate={{
                  latitude: tempCoords.lat,
                  longitude: tempCoords.lng,
                }}
                pinColor="red"
                draggable
                onDragEnd={(e) => {
                  const { latitude, longitude } = e.nativeEvent.coordinate;
                  setTempCoords({ lat: latitude, lng: longitude });
                }}
              />
            )}
          </MapView>

          <View style={styles.mapModalFooter}>
            <TouchableOpacity style={styles.mapFooterCancelBtn} onPress={handleMapCancel}>
              <Text style={styles.mapFooterCancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.mapFooterDoneBtn} onPress={handleMapDone}>
              <Text style={styles.mapFooterDoneBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:{flex:1,backgroundColor:'#F6FBFF'},
  loadingContainer:{flex:1,justifyContent:'center',alignItems:'center',backgroundColor:'#F6FBFF'},
  loadingText:{marginTop:16,fontSize:16,color:'#6B7280',fontWeight:'600'},
  scrollView:{flex:1},
  headerCard:{backgroundColor:'#FFFFFF',padding:20,marginBottom:15,elevation:2},
  headerTitle:{fontSize:28,fontWeight:'700',color:'#1F2937',marginBottom:8},
  headerSubtitle:{fontSize:14,color:'#6B7280'},
  detailsCard:{backgroundColor:'#FFFFFF',marginHorizontal:20,marginBottom:15,padding:20,borderRadius:15,elevation:4},
  cardTitle:{fontSize:20,fontWeight:'700',color:'#1F2937',marginBottom:20},
  formGroup:{marginBottom:20},
  formLabel:{flexDirection:'row',alignItems:'center',gap:8,marginBottom:10},
  formLabelText:{fontSize:15,fontWeight:'600',color:'#374151'},
  dateInput:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',backgroundColor:'#F8FAFC',borderRadius:10,paddingHorizontal:14,paddingVertical:14,borderWidth:1,borderColor:'#E5E7EB'},
  dateText:{fontSize:15,color:'#1F2937'},
  slotDropdownButton:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',backgroundColor:'#F8FAFC',borderRadius:10,paddingHorizontal:14,paddingVertical:14,borderWidth:1,borderColor:'#E5E7EB'},
  slotDropdownButtonText:{fontSize:15,color:'#1F2937',flex:1},
  placeholderText:{color:'#9CA3AF'},
  slotDropdownMenu:{backgroundColor:'#FFFFFF',borderRadius:10,marginTop:8,borderWidth:1,borderColor:'#E5E7EB',maxHeight:250},
  noSlotsMessage:{padding:20,textAlign:'center',color:'#6B7280',fontSize:14},
  slotOption:{flexDirection:'row',alignItems:'center',padding:14,borderBottomWidth:1,borderBottomColor:'#F3F4F6'},
  slotCheckbox:{width:22,height:22,borderRadius:4,borderWidth:2,borderColor:'#D1D5DB',marginRight:12,justifyContent:'center',alignItems:'center'},
  slotCheckboxChecked:{backgroundColor:'#27B0F7',borderColor:'#27B0F7'},
  slotLabelText:{fontSize:14,color:'#374151',fontWeight:'500'},
  selectedSlotsTags:{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:10},
  slotTag:{flexDirection:'row',alignItems:'center',backgroundColor:'#27B0F7',paddingVertical:6,paddingHorizontal:12,borderRadius:20,gap:6},
  slotTagText:{color:'#FFFFFF',fontSize:12,fontWeight:'600'},
  urgentSection:{marginTop:10},
  urgentCheckboxWrapper:{flexDirection:'row',gap:12},
  urgentCheckbox:{width:24,height:24,borderRadius:4,borderWidth:2,borderColor:'#D1D5DB',justifyContent:'center',alignItems:'center',marginTop:2},
  urgentCheckboxChecked:{backgroundColor:'#F59E0B',borderColor:'#F59E0B'},
  urgentLabelContent:{flex:1},
  urgentLabelHeader:{flexDirection:'row',alignItems:'center',gap:8,marginBottom:6},
  urgentLabelText:{fontSize:15,fontWeight:'600',color:'#1F2937'},
  urgentDescription:{fontSize:13,color:'#6B7280',lineHeight:18},
  urgentWarningBox:{backgroundColor:'#FEF3C7',padding:12,borderRadius:10,marginTop:12,borderLeftWidth:4,borderLeftColor:'#F59E0B'},
  urgentWarningContent:{flexDirection:'row',alignItems:'center',gap:10},
  urgentWarningText:{flex:1,fontSize:13,color:'#92400E',lineHeight:18},
  urgentWarningBold:{fontWeight:'700'},
  locationCard:{backgroundColor:'#FFFFFF',marginHorizontal:20,marginBottom:15,padding:20,borderRadius:15,elevation:4},
  locationSelector:{marginTop:10},
  locationContent:{flexDirection:'row',alignItems:'center',backgroundColor:'#F8FAFC',borderRadius:10,padding:14,borderWidth:1,borderColor:'#E5E7EB'},
  locationIconWrapper:{width:40,height:40,borderRadius:20,backgroundColor:'#EFF6FF',justifyContent:'center',alignItems:'center',marginRight:12},
  locationInfo:{flex:1},
  locationTitle:{fontSize:14,fontWeight:'600',color:'#374151',marginBottom:4},
  locationAddress:{fontSize:12,color:'#6B7280'},
  locationChangeBtn:{backgroundColor:'#27B0F7',paddingVertical:8,paddingHorizontal:16,borderRadius:8},
  locationChangeBtnText:{color:'#FFFFFF',fontSize:13,fontWeight:'600'},
  submitButton:{backgroundColor:'#27B0F7',marginHorizontal:20,marginBottom:30,paddingVertical:16,borderRadius:12,alignItems:'center',elevation:2},
  submitButtonDisabled:{backgroundColor:'#CBD5E1'},
  submitButtonText:{color:'#FFFFFF',fontSize:16,fontWeight:'700'},
  mapModalContainer:{flex:1,backgroundColor:'#FFFFFF'},
  mapModalHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',padding:20,borderBottomWidth:1,borderBottomColor:'#E5E7EB'},
  mapModalTitle:{fontSize:18,fontWeight:'700',color:'#1F2937'},
  mapControls:{padding:15,gap:10,borderBottomWidth:1,borderBottomColor:'#E5E7EB'},
  mapSearchRow:{flexDirection:'row',gap:10},
  mapSearchInput:{flex:1,backgroundColor:'#F8FAFC',borderRadius:10,paddingHorizontal:14,paddingVertical:12,fontSize:14,borderWidth:1,borderColor:'#E5E7EB'},
  mapControlBtn:{backgroundColor:'#27B0F7',paddingHorizontal:20,paddingVertical:12,borderRadius:10,justifyContent:'center'},
  mapControlBtnText:{color:'#FFFFFF',fontSize:14,fontWeight:'600'},
  mapButtonRow:{flexDirection:'row',gap:10},
  mapLocationBtn:{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',backgroundColor:'#059669',paddingVertical:12,borderRadius:10,gap:6},
  mapLocationBtnText:{color:'#FFFFFF',fontSize:14,fontWeight:'600'},
  mapDoneBtn:{flex:1,backgroundColor:'#27B0F7',paddingVertical:12,borderRadius:10,justifyContent:'center',alignItems:'center'},
  mapDoneBtnText:{color:'#FFFFFF',fontSize:14,fontWeight:'600'},
  map:{flex:1},
  mapModalFooter:{flexDirection:'row',padding:15,gap:10,borderTopWidth:1,borderTopColor:'#E5E7EB'},
  mapFooterCancelBtn:{flex:1,backgroundColor:'#F3F4F6',paddingVertical:14,borderRadius:10,alignItems:'center'},
  mapFooterCancelBtnText:{color:'#374151',fontSize:15,fontWeight:'600'},
  mapFooterDoneBtn:{flex:1,backgroundColor:'#27B0F7',paddingVertical:14,borderRadius:10,alignItems:'center'},
  mapFooterDoneBtnText:{color:'#FFFFFF',fontSize:15,fontWeight:'700'}
});