import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Animated,
  ScrollView,
  Modal,
  FlatList,
  Alert,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BASE_URL } from '../../config/apiconfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

export default function AddCourses({ navigation, route }) {
  const [courseName, setCourseName] = useState('');
  const [timePeriod, setTimePeriod] = useState('');
  const [courseLevel, setCourseLevel] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [levelModalVisible, setLevelModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  // Time periods with display text and numeric values for API
  const timePeriods = [
    { label: '1 Month', value: 1 },
    { label: '2 Months', value: 2 },
    { label: '3 Months', value: 3 },
    { label: '6 Months', value: 6 },
    { label: '1 Year', value: 12 },
    { label: '2 Years', value: 24 },
  ];

  // Course levels with display text and numeric values for API
  const courseLevels = [
    { label: 'Basic', value: 1 },
    { label: 'Intermediate', value: 2 },
    { label: 'Advanced', value: 3 },
  ];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleSave = async () => {
    // Validate inputs
    if (!courseName.trim()) {
      Alert.alert('Validation Error', 'Please enter a course name.');
      return;
    }

    if (!timePeriod || timePeriod === 0) {
      Alert.alert('Validation Error', 'Please select a valid time period.');
      return;
    }

    if (!courseLevel || courseLevel === 0 || courseLevel < 1 || courseLevel > 3) {
      Alert.alert('Validation Error', 'Please select a valid course level (Basic, Intermediate, or Advanced).');
      return;
    }

    // Animate button press
    Animated.sequence([
      Animated.timing(buttonScale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(buttonScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    setLoading(true);

    try {
      // Get institute ID from AsyncStorage
      const instituteId = await AsyncStorage.getItem("instituteId");
      
      if (!instituteId) {
        Alert.alert('Error', 'Institute ID not found. Please login again.');
        setLoading(false);
        return;
      }

      // Prepare request body with NUMERIC values for duration and course_level
      const requestBody = {
        InstituteId: parseInt(instituteId),
        CourseName: courseName.trim(),
        TimePeriod: parseInt(timePeriod), // Convert to number (months)
        Course_level: parseInt(courseLevel), // Convert to number (1, 2, or 3)
      };

      console.log('Request URL:', `${BASE_URL}/InstituteApi/AddCourse`);
      console.log('Request Body:', requestBody);

      // Make API call
      const response = await axios.post(
        `${BASE_URL}/InstituteApi/AddCourse`,
        requestBody,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000, // 10 second timeout
        }
      );

      console.log('Response:', response.data);

      // Handle successful response
      if (response.status === 200 || response.status === 201) {
        Alert.alert(
          'Success',
          response.data.message || 'Course added successfully!',
          [
            {
              text: 'Add Another',
              style: 'cancel',
              onPress: () => {
                // Clear form for adding another course
                setCourseName('');
                setTimePeriod('');
                setCourseLevel('');
              },
            },
            {
              text: 'Done',
              onPress: () => {
                // Navigate back to previous screen
                if (navigation.canGoBack()) {
                  navigation.goBack();
                } else {
                  // Navigate to courses list or dashboard
                  navigation.navigate('CoursesList'); // Adjust route name as needed
                }
              },
            },
          ]
        );
      }
    } catch (error) {
      console.error('API Error:', error);
      
      // Handle different types of errors
      let errorMessage = 'An unexpected error occurred. Please try again.';
      
      if (error.response) {
        // Server responded with error status
        console.log('Error Response:', error.response.data);
        console.log('Error Status:', error.response.status);
        
        if (error.response.status === 400) {
          errorMessage = error.response.data?.message || 'Invalid input data. Please check all fields.';
        } else if (error.response.status === 500) {
          errorMessage = error.response.data?.message || 'Server error. Please try again later.';
        } else {
          errorMessage = error.response.data?.message || `Error: ${error.response.status}`;
        }
      } else if (error.request) {
        // Request made but no response received
        console.log('No Response:', error.request);
        errorMessage = 'Unable to connect to server. Please check your internet connection.';
      } else {
        // Error in request setup
        console.log('Request Error:', error.message);
        errorMessage = error.message || 'Failed to send request. Please try again.';
      }
      
      Alert.alert('Error', errorMessage, [
        {
          text: 'Retry',
          onPress: () => handleSave(),
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const selectTimePeriod = (periodObj) => {
    setTimePeriod(periodObj.value); // Store numeric value
    setModalVisible(false);
  };

  const selectCourseLevel = (levelObj) => {
    setCourseLevel(levelObj.value); // Store numeric value
    setLevelModalVisible(false);
  };

  // Helper functions to get display labels
  const getTimePeriodLabel = (value) => {
    const period = timePeriods.find(p => p.value === value);
    return period ? period.label : '';
  };

  const getCourseLevelLabel = (value) => {
    const level = courseLevels.find(l => l.value === value);
    return level ? level.label : '';
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#5B5FEF" />
      
      {/* Header */}
      <LinearGradient
        colors={['#4ECAEF', '#00A3E0']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <TouchableOpacity
          onPress={() => navigation?.goBack()}
          style={styles.backButton}
        >
          <MaterialCommunityIcons name="arrow-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Course</Text>
        <View style={styles.placeholder} />
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          {/* Illustration Card */}
          <View style={styles.illustrationCard}>
            <Text style={styles.illustrationEmoji}>🎓</Text>
            <Text style={styles.illustrationTitle}>Create New Course</Text>
            <Text style={styles.illustrationSubtitle}>
              Build a certification program for handymen
            </Text>
          </View>

          {/* Course Name Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>
              Course Name <Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>📚</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter course name"
                placeholderTextColor="#9CA3AF"
                value={courseName}
                onChangeText={setCourseName}
                editable={!loading}
                maxLength={100}
              />
            </View>
          </View>

          {/* Time Period Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>
              Time Period <Text style={styles.required}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.dropdownWrapper}
              onPress={() => setModalVisible(true)}
              activeOpacity={0.7}
              disabled={loading}
            >
              <Text style={styles.inputIcon}>⏱️</Text>
              <Text
                style={[
                  styles.dropdownText,
                  !timePeriod && styles.placeholderText,
                ]}
              >
                {timePeriod ? getTimePeriodLabel(timePeriod) : 'Select time period'}
              </Text>
              <Text style={styles.dropdownIcon}>▼</Text>
            </TouchableOpacity>
          </View>

          {/* Course Level Field */}
          <View style={styles.fieldContainer}>
            <Text style={styles.label}>
              Course Level <Text style={styles.required}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.dropdownWrapper}
              onPress={() => setLevelModalVisible(true)}
              activeOpacity={0.7}
              disabled={loading}
            >
              <Text style={styles.inputIcon}>🎯</Text>
              <Text
                style={[
                  styles.dropdownText,
                  !courseLevel && styles.placeholderText,
                ]}
              >
                {courseLevel ? getCourseLevelLabel(courseLevel) : 'Select course level'}
              </Text>
              <Text style={styles.dropdownIcon}>▼</Text>
            </TouchableOpacity>
          </View>

          {/* Save Button */}
          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <TouchableOpacity
              onPress={handleSave}
              activeOpacity={0.9}
              style={styles.saveButtonWrapper}
              disabled={loading}
            >
              <LinearGradient
                colors={loading ? ['#9CA3AF', '#6B7280'] : ['#F59E0B', '#F97316']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.saveButton}
              >
                {loading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator color="#FFFFFF" size="small" />
                    <Text style={styles.loadingText}>Saving...</Text>
                  </View>
                ) : (
                  <>
                    <Text style={styles.saveButtonText}>Save Course</Text>
                    <Text style={styles.saveButtonIcon}>✓</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Info Card */}
          <View style={styles.infoCard}>
            <Text style={styles.infoIcon}>💡</Text>
            <Text style={styles.infoText}>
              Courses will be available to all registered handymen for enrollment
            </Text>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Time Period Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Time Period</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={timePeriods}
              keyExtractor={(item) => item.value.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.modalItem,
                    timePeriod === item.value && styles.modalItemSelected,
                  ]}
                  onPress={() => selectTimePeriod(item)}
                >
                  <Text
                    style={[
                      styles.modalItemText,
                      timePeriod === item.value && styles.modalItemTextSelected,
                    ]}
                  >
                    {item.label}
                  </Text>
                  {timePeriod === item.value && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Course Level Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={levelModalVisible}
        onRequestClose={() => setLevelModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Course Level</Text>
              <TouchableOpacity onPress={() => setLevelModalVisible(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={courseLevels}
              keyExtractor={(item) => item.value.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.modalItem,
                    courseLevel === item.value && styles.modalItemSelected,
                  ]}
                  onPress={() => selectCourseLevel(item)}
                >
                  <Text
                    style={[
                      styles.modalItemText,
                      courseLevel === item.value && styles.modalItemTextSelected,
                    ]}
                  >
                    {item.label}
                  </Text>
                  {courseLevel === item.value && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  illustrationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 32,
    shadowColor: '#5B5FEF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  illustrationEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  illustrationTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  illustrationSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  fieldContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  required: {
    color: '#EF4444',
    fontSize: 16,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  inputIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 56,
    fontSize: 16,
    color: '#1F2937',
  },
  dropdownWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dropdownText: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
    marginLeft: 12,
  },
  placeholderText: {
    color: '#9CA3AF',
  },
  dropdownIcon: {
    fontSize: 12,
    color: '#6B7280',
  },
  saveButtonWrapper: {
    marginTop: 16,
    marginBottom: 24,
  },
  saveButton: {
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  saveButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginRight: 8,
  },
  saveButtonIcon: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginLeft: 12,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  infoIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 32,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  modalClose: {
    fontSize: 24,
    color: '#6B7280',
    fontWeight: 'bold',
  },
  modalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalItemSelected: {
    backgroundColor: '#EEF2FF',
  },
  modalItemText: {
    fontSize: 16,
    color: '#1F2937',
  },
  modalItemTextSelected: {
    color: '#5B5FEF',
    fontWeight: '600',
  },
  checkmark: {
    fontSize: 18,
    color: '#5B5FEF',
    fontWeight: 'bold',
  },
});