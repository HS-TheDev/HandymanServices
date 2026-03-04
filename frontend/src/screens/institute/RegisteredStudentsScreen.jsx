import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
  Alert,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../config/apiconfig';

const { width, height } = Dimensions.get('window');

const RegisteredStudentsScreen = () => {
  const navigation = useNavigation();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [instituteData, setInstituteData] = useState({
    instituteId: null,
    totalStudents: 0,
  });
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const fetchRegisteredStudents = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }
      
      const token = await AsyncStorage.getItem('userToken');
      const instituteId = await AsyncStorage.getItem('instituteId') || '8';

      console.log('Fetching students for institute:', instituteId);

      const response = await axios.get(
        `${BASE_URL}/InstituteApi/GetRegisteredStudents?instituteId=${instituteId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      const data = response.data;
      console.log('Students data received:', data);

      if (data && data.students) {
        setStudents(data.students);
        setInstituteData({
          instituteId: data.instituteId,
          totalStudents: data.totalStudents,
        });
      } else {
        // Handle case where there are no students
        setStudents([]);
        setInstituteData({
          instituteId: instituteId,
          totalStudents: 0,
        });
      }

      // Fade in animation
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    } catch (error) {
      console.error('Error fetching students:', error);
      console.error('Error response:', error.response?.data);
      Alert.alert('Error', 'Failed to fetch students data');
    } finally {
      if (showLoader) {
        setLoading(false);
      }
      setRefreshing(false);
    }
  };

  // Load data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      console.log('Screen focused - Refreshing student data...');
      fetchRegisteredStudents(true);
      
      // Reset fade animation
      fadeAnim.setValue(0);
      
      return () => {
        // Cleanup if needed
        console.log('Screen unfocused');
      };
    }, [])
  );

  // Pull to refresh handler
  const onRefresh = async () => {
    console.log('Pull to refresh triggered');
    setRefreshing(true);
    fadeAnim.setValue(0);
    await fetchRegisteredStudents(false);
  };

  const handleAddStudent = () => {
    navigation.navigate('AddStudent', { 
      instituteId: instituteData.instituteId 
    });
  };

  const renderStudentCard = (student, index) => (
    <Animated.View
      key={`${student.CNIC}-${index}`}
      style={[
        styles.studentCard,
        {
          opacity: fadeAnim,
          transform: [
            {
              translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={styles.studentHeader}>
        <View style={styles.nameContainer}>
          <Text style={styles.studentName}>{student.FullName}</Text>
          <Text style={styles.studentEmail}>{student.Email}</Text>
        </View>
        <View style={styles.cnicContainer}>
          <Text style={styles.cnicLabel}>CNIC:</Text>
          <Text style={styles.cnicText}>{student.CNIC}</Text>
        </View>
      </View>

      <View style={styles.separator} />

      <View style={styles.skillsSection}>
        <Text style={styles.skillsTitle}>Skills</Text>
        {student.Courses && student.Courses.length > 0 ? (
          student.Courses.map((course, idx) => (
            <View key={`${course.CourseName}-${idx}`} style={styles.courseItem}>
              <View style={styles.courseInfo}>
                <Text style={styles.courseName}>{course.CourseName}</Text>
                <View style={styles.courseDetails}>
                  <Text style={styles.courseDetail}>{course.Duration}</Text>
                  <Text style={styles.courseDetail}>• {course.Level}</Text>
                  <Text style={[styles.courseDetail, styles.gradeText]}>
                    • Grade: {course.Grade}
                  </Text>
                </View>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.noCoursesText}>No courses enrolled</Text>
        )}
      </View>

      <View style={styles.totalCoursesContainer}>
        <Text style={styles.totalCoursesText}>
          Total Courses: {student.TotalCourses || 0}
        </Text>
      </View>
    </Animated.View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Loading students...</Text>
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
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Student Data</Text>
            <Text style={styles.headerSubtitle}>
              Total Students: {instituteData.totalStudents}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={onRefresh}
            disabled={refreshing}
          >
            <Icon 
              name="refresh-cw" 
              size={20} 
              color="#FFF" 
              style={refreshing && styles.rotating}
            />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Students List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#4A90E2']}
            tintColor="#4A90E2"
            title="Refreshing students..."
            titleColor="#666"
          />
        }
      >
        {students.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="users" size={80} color="#CCCCCC" />
            <Text style={styles.emptyText}>No students registered yet</Text>
            <Text style={styles.emptySubtext}>
              Add students using the + button below
            </Text>
          </View>
        ) : (
          students.map((student, index) => renderStudentCard(student, index))
        )}
      </ScrollView>

      {/* Floating Add Button */}
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={handleAddStudent}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={['#4A90E2', '#357ABD']}
          style={styles.floatingButtonGradient}
        >
          <Icon name="plus" size={28} color="#FFF" />
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6FBFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F6FBFF',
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
    justifyContent: 'space-between',
  },
  backButton: {
    marginRight: 16,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
  },
  refreshButton: {
    padding: 8,
    marginLeft: 12,
  },
  rotating: {
    transform: [{ rotate: '360deg' }],
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  studentCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  studentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  nameContainer: {
    flex: 1,
  },
  studentName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  studentEmail: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  cnicContainer: {
    alignItems: 'flex-end',
  },
  cnicLabel: {
    fontSize: 12,
    color: '#888',
    fontWeight: '500',
  },
  cnicText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    marginTop: 2,
  },
  separator: {
    height: 1,
    backgroundColor: '#EAEAEA',
    marginVertical: 16,
  },
  skillsSection: {
    marginBottom: 16,
  },
  skillsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  courseItem: {
    marginBottom: 12,
  },
  courseInfo: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
  },
  courseName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4A90E2',
    marginBottom: 6,
  },
  courseDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  courseDetail: {
    fontSize: 14,
    color: '#666',
    marginRight: 12,
  },
  gradeText: {
    color: '#2E7D32',
    fontWeight: '600',
  },
  noCoursesText: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  totalCoursesContainer: {
    borderTopWidth: 1,
    borderTopColor: '#EAEAEA',
    paddingTop: 12,
    alignItems: 'center',
  },
  totalCoursesText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    fontWeight: '500',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    elevation: 8,
    shadowColor: '#4A90E2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  floatingButtonGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default RegisteredStudentsScreen;