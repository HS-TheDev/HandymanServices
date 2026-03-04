import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  StatusBar,
  TextInput,
  ScrollView,
  Animated,
} from 'react-native';
import axios from 'axios';
import LinearGradient from 'react-native-linear-gradient';
import { BASE_URL } from '../../../config/apiconfig';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';

const AddInstitute = () => {
  const navigation = useNavigation();
  const [instituteName, setInstituteName] = useState('');
  const [selectedTier, setSelectedTier] = useState(null);
  const [availableServices, setAvailableServices] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showTierDropdown, setShowTierDropdown] = useState(false);

  const tiers = [
    { label: 'Tier 1', value: 1 },
    { label: 'Tier 2', value: 2 },
    { label: 'Tier 3', value: 3 },
  ];

  useEffect(() => {
    fetchAllServices();
  }, []);

  const fetchAllServices = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BASE_URL}/ServiceApi/GetService`);
      if (res.data?.status === 'success') {
        const arr = res.data.data?.services || [];
        setAvailableServices(arr);
      }
    } catch (err) {
      console.error('Error fetching all services:', err);
      Alert.alert('Error', 'Unable to fetch services.');
    } finally {
      setLoading(false);
    }
  };

  const toggleServiceSelection = (serviceTitle) => {
    if (selectedServices.includes(serviceTitle)) {
      setSelectedServices(selectedServices.filter(s => s !== serviceTitle));
    } else {
      setSelectedServices([...selectedServices, serviceTitle]);
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!instituteName.trim()) {
      Alert.alert('Validation Error', 'Please enter institute name');
      return;
    }
    if (!selectedTier) {
      Alert.alert('Validation Error', 'Please select a tier');
      return;
    }
    if (selectedServices.length === 0) {
      Alert.alert('Validation Error', 'Please select at least one course');
      return;
    }

    try {
      setSubmitting(true);
      // Get user_id from your auth context/storage
      // For now using hardcoded value - replace with actual user ID
      const userId = 3; // Replace with actual admin user ID from your auth

      const payload = {
        user_id: userId,
        instituteName: instituteName.trim(),
        ranking: selectedTier,
        courses: selectedServices,
      };

      const res = await axios.post(
        `${BASE_URL}/InstituteApi/PostInstitute`,
        payload
      );

      if (res.data?.status === 'success') {
        Alert.alert(
          'Success',
          res.data.message || 'Institute created successfully',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
        
        // Reset form
        setInstituteName('');
        setSelectedTier(null);
        setSelectedServices([]);
      }
    } catch (err) {
      console.error('Error creating institute:', err);
      const errorMsg = err.response?.data?.message || 'Unable to create institute';
      Alert.alert('Error', errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const renderServiceItem = ({ item }) => {
    const isSelected = selectedServices.includes(item.title);

    return (
      <TouchableOpacity
        style={[styles.courseItem, isSelected && styles.courseItemSelected]}
        onPress={() => toggleServiceSelection(item.title)}
        activeOpacity={0.7}
      >
        <Text style={[styles.courseText, isSelected && styles.courseTextSelected]}>
          {item.title}
        </Text>
        <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
          {isSelected && (
            <MaterialIcons name="check" size={16} color="#fff" />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />
      
      <LinearGradient
        colors={['#4ECAEF', '#0096FF']}
        // start={{ x: 0, y: 0 }}
        // end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialIcons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Institute</Text>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Institute Name Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Institute Name"
            placeholderTextColor="#95a5a6"
            value={instituteName}
            onChangeText={setInstituteName}
          />
        </View>

        {/* Tier Dropdown */}
        <View style={styles.inputContainer}>
          <TouchableOpacity
            style={styles.dropdownButton}
            onPress={() => setShowTierDropdown(!showTierDropdown)}
          >
            <Text style={[styles.dropdownText, !selectedTier && styles.placeholderText]}>
              {selectedTier ? `Tier ${selectedTier}` : 'Select Tier'}
            </Text>
            <MaterialIcons
              name={showTierDropdown ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
              size={24}
              color="#7f8c8d"
            />
          </TouchableOpacity>

          {showTierDropdown && (
            <View style={styles.dropdownMenu}>
              {tiers.map((tier) => (
                <TouchableOpacity
                  key={tier.value}
                  style={[
                    styles.dropdownItem,
                    selectedTier === tier.value && styles.dropdownItemSelected,
                  ]}
                  onPress={() => {
                    setSelectedTier(tier.value);
                    setShowTierDropdown(false);
                  }}
                >
                  <Text
                    style={[
                      styles.dropdownItemText,
                      selectedTier === tier.value && styles.dropdownItemTextSelected,
                    ]}
                  >
                    {tier.label}
                  </Text>
                  {selectedTier === tier.value && (
                    <MaterialIcons name="check" size={20} color="#4ECAEF" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Select Courses Section */}
        <View style={styles.coursesSection}>
          <Text style={styles.sectionTitle}>Select Courses</Text>
          
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#4ECAEF" />
              <Text style={styles.loadingText}>Loading courses...</Text>
            </View>
          ) : (
            <FlatList
              data={availableServices}
              renderItem={renderServiceItem}
              keyExtractor={(item) => item.id?.toString() || item.title}
              scrollEnabled={false}
              contentContainerStyle={styles.coursesList}
            />
          )}
        </View>

        {/* Selected Count */}
        {selectedServices.length > 0 && (
          <View style={styles.selectedCountContainer}>
            <MaterialIcons name="check-circle" size={20} color="#27ae60" />
            <Text style={styles.selectedCountText}>
              {selectedServices.length} course{selectedServices.length > 1 ? 's' : ''} selected
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Submit Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          <LinearGradient
            colors={submitting ? ['#95a5a6', '#7f8c8d'] : ['#4ECAEF', '#0096FF']}
            style={styles.submitGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.submitText}>Submit</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ecf0f1',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  backButton: {
    padding: 8,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#2c3e50',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  dropdownButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  dropdownText: {
    fontSize: 16,
    color: '#2c3e50',
  },
  placeholderText: {
    color: '#95a5a6',
  },
  dropdownMenu: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginTop: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  dropdownItemSelected: {
    backgroundColor: '#e3f2fd',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#2c3e50',
  },
  dropdownItemTextSelected: {
    color: '#4ECAEF',
    fontWeight: '600',
  },
  coursesSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2c3e50',
    marginBottom: 16,
    letterSpacing: 0.3,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#7f8c8d',
  },
  coursesList: {
    paddingBottom: 16,
  },
  courseItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  courseItemSelected: {
    borderColor: '#4ECAEF',
    backgroundColor: '#e3f2fd',
  },
  courseText: {
    fontSize: 16,
    color: '#2c3e50',
    flex: 1,
  },
  courseTextSelected: {
    color: '#4ECAEF',
    fontWeight: '600',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#bdc3c7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#4ECAEF',
    borderColor: '#4ECAEF',
  },
  selectedCountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#d5f4e6',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  selectedCountText: {
    fontSize: 14,
    color: '#27ae60',
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    padding: 16,
    backgroundColor: '#fff',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  submitButton: {
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
  },
});

export default AddInstitute;