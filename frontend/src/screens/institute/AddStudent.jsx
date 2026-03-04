import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  ScrollView,
  ActivityIndicator,
  Modal,
  FlatList,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../config/apiconfig';

const AddStudent = () => {
  const navigation = useNavigation();
  const route = useRoute();
  
  // State variables
  const [instituteId, setInstituteId] = useState(null);
  const [instituteName, setInstituteName] = useState('');
  const [totalCourses, setTotalCourses] = useState(0);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // Form fields
  const [cnic, setCnic] = useState('6110194756321');
  const [grade, setGrade] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);
  
  // Modal state
  const [courseModalVisible, setCourseModalVisible] = useState(false);

  // Fetch institute courses on mount
  useEffect(() => {
    fetchInstituteCourses();
  }, []);

  const fetchInstituteCourses = async () => {
    try {
      setLoading(true);
      const storedInstituteId = await AsyncStorage.getItem('instituteId') || '8';
      
      setInstituteId(parseInt(storedInstituteId));

      const response = await axios.get(
        `${BASE_URL}/InstituteApi/GetCoursesByInstituteId?instituteId=${storedInstituteId}`
      );

      const data = response.data;
      console.log("API Data:",data);

      if (data.success && data.courses) {
        setInstituteName(data.instituteName || 'PSDA Institute');
        setTotalCourses(data.totalCourses || 0);
        setCourses(data.courses);
      } else {
        Alert.alert('Error', data.message || 'Failed to fetch courses');
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
      Alert.alert('Error', 'Failed to fetch institute courses');
    } finally {
      setLoading(false);
    }
  };

  const handleAddStudent = async () => {
    // Validation
    if (!cnic.trim()) {
      Alert.alert('Validation Error', 'Please enter student CNIC');
      return;
    }

    if (!grade.trim()) {
      Alert.alert('Validation Error', 'Please enter student grade');
      return;
    }

    if (!selectedCourse) {
      Alert.alert('Validation Error', 'Please select a course');
      return;
    }

    try {
      setSubmitting(true);
      const token = await AsyncStorage.getItem('userToken');

      // Prepare request body with proper data types
      const requestBody = {
        InstituteId: parseInt(instituteId),
        TypeName: selectedCourse.courseName,
        Duration: parseInt(selectedCourse.duration),
        CourseLevel: parseInt(selectedCourse.courseLevel),
        CNIC: cnic.trim(),
        Grade: grade.trim().toUpperCase(),
      };

      console.log('Request Body:', JSON.stringify(requestBody, null, 2));

      const response = await axios.post(
        `${BASE_URL}/InstituteApi/RegisterStudent`,
        requestBody,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const data = response.data;
      console.log('Response:', JSON.stringify(data, null, 2));

      if (data.success) {
        Alert.alert(
          'Success',
          'Student registered successfully!',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
        
        // Clear form
        setCnic('');
        setGrade('');
        setSelectedCourse(null);
      } else {
        Alert.alert('Registration Failed', data.message || 'Failed to register student');
      }
    } catch (error) {
      console.error('Error registering student:', error);
      console.error('Error response:', error.response?.data);
      
      const errorMessage = error.response?.data?.message 
        || error.response?.data?.error
        || 'An error occurred while registering student';
      
      Alert.alert('Error', errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCourseSelect = (course) => {
    console.log('Selected Course:', {
      courseId: course.courseId,
      courseName: course.courseName,
      duration: course.duration,
      courseLevel: course.courseLevel,
      durationText: course.durationText,
      courseLevelText: course.courseLevelText
    });
    setSelectedCourse(course);
    setCourseModalVisible(false);
  };

  const renderCourseItem = ({ item }) => (
    <TouchableOpacity
      style={styles.courseModalItem}
      onPress={() => handleCourseSelect(item)}
      activeOpacity={0.7}
    >
      <View style={styles.courseModalItemContent}>
        <Text style={styles.courseModalItemName}>{item.courseName}</Text>
        <View style={styles.courseModalItemDetails}>
          <Text style={styles.courseModalItemDetail}>{item.durationText}</Text>
          <Text style={styles.courseModalItemDetail}> • {item.courseLevelText}</Text>
        </View>
      </View>
      <Icon name="chevron-right" size={20} color="#4A90E2" />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Loading courses...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4A90E2" />
      
      {/* Header */}
      <LinearGradient
        colors={['#4A90E2', '#357ABD']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Icon name="arrow-left" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Student</Text>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Institute Info Card */}
        <View style={styles.instituteCard}>
          <View style={styles.instituteHeader}>
            <Icon name="award" size={28} color="#4A90E2" />
            <Text style={styles.instituteName}>{instituteName}</Text>
          </View>
          
          <View style={styles.instituteInfo}>
            <View style={styles.infoItem}>
              <Icon name="briefcase" size={18} color="#4A90E2" />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Institute ID</Text>
                <Text style={styles.infoValue}>{instituteId}</Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <Icon name="book" size={18} color="#4A90E2" />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>Total Courses</Text>
                <Text style={styles.infoValue}>{totalCourses}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Form Section */}
        <View style={styles.formContainer}>
          {/* CNIC Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>CNIC</Text>
            <View style={styles.inputWrapper}>
              <Icon name="credit-card" size={20} color="#4A90E2" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Enter student CNIC (e.g., 3520112345671)"
                placeholderTextColor="#999"
                value={cnic}
                onChangeText={setCnic}
                keyboardType="numeric"
                maxLength={15}
              />
            </View>
          </View>

          {/* Grade Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Grade</Text>
            <View style={styles.inputWrapper}>
              <Icon name="star" size={20} color="#4A90E2" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Enter grade (e.g., A, B, C)"
                placeholderTextColor="#999"
                value={grade}
                onChangeText={setGrade}
                autoCapitalize="characters"
              />
            </View>
          </View>

          {/* Course Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Select Course</Text>
            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => setCourseModalVisible(true)}
              activeOpacity={0.7}
            >
              <Icon name="book-open" size={20} color="#4A90E2" style={styles.inputIcon} />
              <Text style={[
                styles.dropdownButtonText,
                !selectedCourse && styles.dropdownPlaceholder
              ]}>
                {selectedCourse 
                  ? selectedCourse.courseName
                  : 'Choose a course'
                }
              </Text>
              <Icon name="chevron-down" size={20} color="#4A90E2" />
            </TouchableOpacity>
          </View>

          {/* Selected Course Details */}
          {selectedCourse && (
            <View style={styles.courseDetailsCard}>
              <Text style={styles.courseDetailsTitle}>Course Details</Text>
              <View style={styles.courseDetailRow}>
                <Text style={styles.courseDetailLabel}>Course Name:</Text>
                <Text style={styles.courseDetailValue}>{selectedCourse.courseName}</Text>
              </View>
              <View style={styles.courseDetailRow}>
                <Text style={styles.courseDetailLabel}>Duration:</Text>
                <Text style={styles.courseDetailValue}>{selectedCourse.durationText}</Text>
              </View>
              <View style={styles.courseDetailRow}>
                <Text style={styles.courseDetailLabel}>Level:</Text>
                <Text style={styles.courseDetailValue}>
                  {selectedCourse.courseLevelText} ({selectedCourse.courseLevel})
                </Text>
              </View>
              <View style={styles.courseDetailRow}>
                <Text style={styles.courseDetailLabel}>Course ID:</Text>
                <Text style={styles.courseDetailValue}>{selectedCourse.courseId}</Text>
              </View>
            </View>
          )}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleAddStudent}
          disabled={submitting}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#4A90E2', '#357ABD']}
            style={styles.submitButtonGradient}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Text style={styles.submitButtonText}>Add Student</Text>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      {/* Course Selection Modal */}
      <Modal
        visible={courseModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setCourseModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Course</Text>
              <TouchableOpacity
                onPress={() => setCourseModalVisible(false)}
                style={styles.modalCloseButton}
              >
                <Icon name="x" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={courses}
              renderItem={renderCourseItem}
              keyExtractor={(item) => item.courseId.toString()}
              style={styles.courseList}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  header: {
    paddingTop: StatusBar.currentHeight + 20,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  instituteCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#E8F0FE',
  },
  instituteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  instituteName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 12,
  },
  instituteInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  infoTextContainer: {
    marginLeft: 10,
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginTop: 2,
  },
  formContainer: {
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: '#E8F0FE',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 15,
    color: '#333',
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: '#E8F0FE',
  },
  dropdownButtonText: {
    flex: 1,
    fontSize: 15,
    color: '#333',
  },
  dropdownPlaceholder: {
    color: '#999',
  },
  courseDetailsCard: {
    backgroundColor: '#F0F7FF',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#D0E5FF',
  },
  courseDetailsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 12,
  },
  courseDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  courseDetailLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  courseDetailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  submitButton: {
    marginTop: 10,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#4A90E2',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  submitButtonGradient: {
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#EAEAEA',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  modalCloseButton: {
    padding: 4,
  },
  courseList: {
    paddingHorizontal: 20,
  },
  courseModalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  courseModalItemContent: {
    flex: 1,
  },
  courseModalItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  courseModalItemDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  courseModalItemDetail: {
    fontSize: 14,
    color: '#666',
  },
});

export default AddStudent;