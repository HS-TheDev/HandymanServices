import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { BASE_URL } from '../config/apiconfig';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const SearchContractScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  
  const { selectedSubservices, subServiceIds, serviceIds, coords, isUrgent: routeIsUrgent } = route.params || {};

  const [customerId, setCustomerId] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Contract dates
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)); // 30 days from now
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [totalDays, setTotalDays] = useState(30);
  
  // Contract type
  const [contractType, setContractType] = useState('Fixed');
  const [isUrgent, setIsUrgent] = useState(routeIsUrgent || false);

  useEffect(() => {
    loadCustomerId();
  }, []);

  useEffect(() => {
    calculateTotalDays();
  }, [startDate, endDate]);

  const loadCustomerId = async () => {
    try {
      const id = await AsyncStorage.getItem('customerId');
      if (id) {
        setCustomerId(id);
      } else {
        Alert.alert('Error', 'Customer ID not found. Please login again.');
      }
    } catch (error) {
      console.error('Error loading customer ID:', error);
    }
  };

  const calculateTotalDays = () => {
    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    setTotalDays(diffDays);
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const formatDateForAPI = (date) => {
    return date.toISOString().split('T')[0];
  };

  const handleStartDateChange = (event, selectedDate) => {
    setShowStartPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setStartDate(selectedDate);
      // Ensure end date is after start date
      if (selectedDate >= endDate) {
        const newEndDate = new Date(selectedDate);
        newEndDate.setDate(newEndDate.getDate() + 30);
        setEndDate(newEndDate);
      }
    }
  };

  const handleEndDateChange = (event, selectedDate) => {
    setShowEndPicker(Platform.OS === 'ios');
    if (selectedDate) {
      // Ensure end date is after start date
      if (selectedDate > startDate) {
        setEndDate(selectedDate);
      } else {
        Alert.alert('Invalid Date', 'End date must be after start date');
      }
    }
  };

  const handleSearch = async () => {
    if (!customerId) {
      Alert.alert('Error', 'Customer ID not found');
      return;
    }

    if (!coords || !coords.lat || !coords.lng) {
      Alert.alert('Error', 'Location not available');
      return;
    }

    if (!subServiceIds || subServiceIds.length === 0) {
      Alert.alert('Error', 'Please select at least one service');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        CustomerID: customerId,
        SubServiceIds: subServiceIds,
        ServiceIds: serviceIds || [],
        StartDate: formatDateForAPI(startDate),
        EndDate: formatDateForAPI(endDate),
        TotalDays: totalDays,
        lat: coords.lat,
        Lng: coords.lng,
        IsUrgent: isUrgent,
        ContractType: contractType
      };

      console.log('📤 Sending contract search request:', payload);

      const response = await axios.post(
        `${BASE_URL}/Customerapi/GetAvailableHandymenForContract`,
        payload
      );

      console.log('✅ Contract search response:', response.data);

      if (response.data && response.data.Handymen) {
        // Navigate to AvailableContract screen with results
        navigation.navigate('AvailableContract', {
          handymen: response.data.Handymen,
          Custid: customerId,
          customerCoords: coords,
          StartDate: formatDateForAPI(startDate),
          EndDate: formatDateForAPI(endDate),
          TotalDays: totalDays,
          isUrgent: isUrgent,
          contractType: contractType,
          IsPeakHours: response.data.IsPeakHours,
          PeakLevel: response.data.PeakLevel,
          BusyHandymanCount: response.data.BusyHandymanCount
        });
      } else {
        Alert.alert('No Results', 'No handymen available for the selected contract period');
      }
    } catch (error) {
      console.error('❌ Contract search error:', error);
      Alert.alert(
        'Error',
        error.response?.data?.Message || 'Failed to search for handymen. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Contract Search</Text>
      </View>

      <View style={styles.content}>
        {/* Selected Services Display */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Icon name="tools" size={20} color="#667eea" />
            <Text style={styles.cardTitle}>Selected Services</Text>
          </View>
          <View style={styles.servicesContainer}>
            {selectedSubservices && selectedSubservices.map((service, index) => (
              <View key={index} style={styles.serviceChip}>
                <Text style={styles.serviceChipText}>{service.name}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Contract Type Selection */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Icon name="file-document" size={20} color="#667eea" />
            <Text style={styles.cardTitle}>Contract Type</Text>
          </View>
          <View style={styles.contractTypeContainer}>
            <TouchableOpacity
              style={[styles.contractTypeButton, contractType === 'Fixed' && styles.contractTypeButtonActive]}
              onPress={() => setContractType('Fixed')}
            >
              <Text style={[styles.contractTypeText, contractType === 'Fixed' && styles.contractTypeTextActive]}>
                Fixed Contract
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.contractTypeButton, contractType === 'Flexible' && styles.contractTypeButtonActive]}
              onPress={() => setContractType('Flexible')}
            >
              <Text style={[styles.contractTypeText, contractType === 'Flexible' && styles.contractTypeTextActive]}>
                Flexible Contract
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Date Selection */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Icon name="calendar-range" size={20} color="#667eea" />
            <Text style={styles.cardTitle}>Contract Period</Text>
          </View>

          <View style={styles.dateContainer}>
            <Text style={styles.dateLabel}>Start Date</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowStartPicker(true)}
            >
              <Icon name="calendar" size={20} color="#667eea" />
              <Text style={styles.dateButtonText}>{formatDate(startDate)}</Text>
            </TouchableOpacity>
          </View>

          {showStartPicker && (
            <DateTimePicker
              value={startDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleStartDateChange}
              minimumDate={new Date()}
            />
          )}

          <View style={styles.dateContainer}>
            <Text style={styles.dateLabel}>End Date</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowEndPicker(true)}
            >
              <Icon name="calendar" size={20} color="#667eea" />
              <Text style={styles.dateButtonText}>{formatDate(endDate)}</Text>
            </TouchableOpacity>
          </View>

          {showEndPicker && (
            <DateTimePicker
              value={endDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleEndDateChange}
              minimumDate={startDate}
            />
          )}

          <View style={styles.durationDisplay}>
            <Icon name="clock-outline" size={18} color="#667eea" />
            <Text style={styles.durationText}>Duration: {totalDays} days</Text>
          </View>
        </View>

        {/* Urgent Contract Toggle */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Icon name="lightning-bolt" size={20} color="#667eea" />
            <Text style={styles.cardTitle}>Urgent Contract</Text>
          </View>
          <TouchableOpacity
            style={styles.urgentToggle}
            onPress={() => setIsUrgent(!isUrgent)}
          >
            <View style={styles.urgentToggleContent}>
              <View>
                <Text style={styles.urgentToggleTitle}>Mark as Urgent</Text>
                <Text style={styles.urgentToggleSubtitle}>
                  {isUrgent ? '2x rates will apply' : 'Standard rates'}
                </Text>
              </View>
              <View style={[styles.toggleSwitch, isUrgent && styles.toggleSwitchActive]}>
                <View style={[styles.toggleThumb, isUrgent && styles.toggleThumbActive]} />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Location Info */}
        {coords && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Icon name="map-marker" size={20} color="#667eea" />
              <Text style={styles.cardTitle}>Location</Text>
            </View>
            <Text style={styles.locationText}>
              Lat: {coords.lat.toFixed(6)}, Lng: {coords.lng.toFixed(6)}
            </Text>
          </View>
        )}

        {/* Search Button */}
        <TouchableOpacity
          style={[styles.searchButton, loading && styles.searchButtonDisabled]}
          onPress={handleSearch}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Icon name="magnify" size={24} color="#fff" />
              <Text style={styles.searchButtonText}>Search Available Handymen</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#667eea',
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 50 : 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
    color: '#333',
  },
  servicesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  serviceChip: {
    backgroundColor: '#667eea',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  serviceChipText: {
    color: '#fff',
    fontSize: 14,
  },
  contractTypeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  contractTypeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    alignItems: 'center',
  },
  contractTypeButtonActive: {
    borderColor: '#667eea',
    backgroundColor: '#667eea',
  },
  contractTypeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  contractTypeTextActive: {
    color: '#fff',
  },
  dateContainer: {
    marginBottom: 16,
  },
  dateLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#f9f9f9',
  },
  dateButtonText: {
    marginLeft: 8,
    fontSize: 16,
    color: '#333',
  },
  durationDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f0f0ff',
    borderRadius: 8,
    marginTop: 8,
  },
  durationText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#667eea',
  },
  urgentToggle: {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    padding: 12,
  },
  urgentToggleContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  urgentToggleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  urgentToggleSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  toggleSwitch: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#e0e0e0',
    padding: 2,
  },
  toggleSwitchActive: {
    backgroundColor: '#667eea',
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  locationText: {
    fontSize: 14,
    color: '#666',
  },
  searchButton: {
    backgroundColor: '#667eea',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
    marginBottom: 32,
  },
  searchButtonDisabled: {
    opacity: 0.6,
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default SearchContractScreen;