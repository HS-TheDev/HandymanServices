import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
// import axios from 'axios';
// import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export default function Attendance() {
  const navigation = useNavigation();
  const route = useRoute();
  const { sessionId } = route.params || {};

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(0);
  const datesPerPage = 7;

  // Dummy session data
  const [session, setSession] = useState({
    sessionId: 1,
    sessionTitle: 'Advanced Plumbing Techniques',
    startDate: '2025-01-15',
    endDate: '2025-01-21',
  });

  // Dummy trainees data
  const [trainees, setTrainees] = useState([
    {
      enrollmentId: 1,
      name: 'John Anderson',
      email: 'john.anderson@email.com',
    },
    {
      enrollmentId: 2,
      name: 'Sarah Johnson',
      email: 'sarah.johnson@email.com',
    },
    {
      enrollmentId: 3,
      name: 'Michael Brown',
      email: 'michael.brown@email.com',
    },
    {
      enrollmentId: 4,
      name: 'Emily Davis',
      email: 'emily.davis@email.com',
    },
  ]);

  // Generate dates
  const [dateColumns, setDateColumns] = useState([]);
  const [attendance, setAttendance] = useState({});

  useEffect(() => {
    // Generate date range
    const dates = generateDateRange(session.startDate, session.endDate);
    setDateColumns(dates);

    // Initialize attendance
    const attendanceState = {};
    trainees.forEach((trainee) => {
      dates.forEach((date) => {
        const key = `${trainee.enrollmentId}-${date}`;
        attendanceState[key] = null;
      });
    });
    setAttendance(attendanceState);
  }, []);

  /* 
  // API Integration (Commented out for now)
  useEffect(() => {
    fetchAttendanceData();
  }, [sessionId]);

  const fetchAttendanceData = async () => {
    try {
      setLoading(true);
      const BASE_URL = await AsyncStorage.getItem('apiUrl');

      const response = await axios.get(
        `${BASE_URL}/HandymanServicesApi/MasterApi/GetSessionAttendanceData/${sessionId}`
      );

      if (response.data.success) {
        setSession(response.data.session);
        setTrainees(response.data.enrollments || []);

        const dates = generateDateRange(
          response.data.session.startDate,
          response.data.session.endDate
        );
        setDateColumns(dates);

        const attendanceState = {};
        response.data.enrollments.forEach((enrollment) => {
          dates.forEach((date) => {
            const key = `${enrollment.enrollmentId}-${date}`;
            const existing = response.data.existingAttendance.find(
              (a) => a.enrollmentId === enrollment.enrollmentId && a.attendanceDate === date
            );
            attendanceState[key] = existing ? existing.status : null;
          });
        });
        setAttendance(attendanceState);
      }
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAttendance = async () => {
    try {
      setSaving(true);
      const BASE_URL = await AsyncStorage.getItem('apiUrl');

      const attendanceRecords = [];
      Object.entries(attendance).forEach(([key, status]) => {
        if (status !== null) {
          const firstHyphenIndex = key.indexOf('-');
          const enrollmentId = key.substring(0, firstHyphenIndex);
          const dateStr = key.substring(firstHyphenIndex + 1);

          attendanceRecords.push({
            EnrollmentId: parseInt(enrollmentId),
            AttendanceDate: dateStr,
            Status: status,
          });
        }
      });

      if (attendanceRecords.length === 0) {
        Alert.alert('Warning', 'Please mark attendance for at least one trainee.');
        return;
      }

      const response = await axios.post(
        `${BASE_URL}/HandymanServicesApi/MasterApi/SaveAttendance`,
        {
          SessionId: parseInt(sessionId),
          AttendanceRecords: attendanceRecords,
        }
      );

      if (response.data.success) {
        Alert.alert('Success', 'Attendance saved successfully!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (err) {
      console.error('Save attendance error:', err);
      Alert.alert('Error', 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };
  */

  const handleSaveAttendance = () => {
    const attendanceRecords = [];
    Object.entries(attendance).forEach(([key, status]) => {
      if (status !== null) {
        attendanceRecords.push({ key, status });
      }
    });

    if (attendanceRecords.length === 0) {
      Alert.alert('Warning', 'Please mark attendance for at least one trainee.');
      return;
    }

    Alert.alert('Success', 'Attendance saved successfully!', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  const generateDateRange = (startDate, endDate) => {
    const dates = [];
    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + 'T00:00:00');

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      dates.push(`${year}-${month}-${day}`);
    }

    return dates;
  };

  const toggleAttendance = (enrollmentId, date) => {
    const key = `${enrollmentId}-${date}`;
    const currentStatus = attendance[key];

    let newStatus;
    if (currentStatus === null) {
      newStatus = 'Present';
    } else if (currentStatus === 'Present') {
      newStatus = 'Absent';
    } else if (currentStatus === 'Absent') {
      newStatus = 'Leave';
    } else {
      newStatus = null;
    }

    setAttendance((prev) => ({
      ...prev,
      [key]: newStatus,
    }));
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'Present':
        return {
          bg: ['#D1FAE5', '#A7F3D0'],
          border: '#10B981',
          icon: 'check-circle',
          iconColor: '#10B981',
        };
      case 'Absent':
        return {
          bg: ['#FEE2E2', '#FECACA'],
          border: '#EF4444',
          icon: 'close-circle',
          iconColor: '#EF4444',
        };
      case 'Leave':
        return {
          bg: ['#FEF3C7', '#FDE68A'],
          border: '#F59E0B',
          icon: 'alpha-l-circle',
          iconColor: '#F59E0B',
        };
      default:
        return {
          bg: ['#F9FAFB', '#F9FAFB'],
          border: '#E5E7EB',
          icon: 'minus-circle-outline',
          iconColor: '#9CA3AF',
        };
    }
  };

  const formatDate = (dateStr) => {
    const [year, month, day] = dateStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return {
      day: date.getDate(),
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
    };
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2);
  };

  const paginatedDates = dateColumns.slice(
    currentPage * datesPerPage,
    (currentPage + 1) * datesPerPage
  );
  const totalPages = Math.ceil(dateColumns.length / datesPerPage);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={styles.loadingText}>Loading attendance data...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <MaterialCommunityIcons name="alert-circle" size={48} color="#EF4444" />
        <Text style={styles.errorText}>Error: {error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Back to Sessions</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#8B5CF6" />

      {/* Header */}
      <LinearGradient
        colors={['#8B5CF6', '#7C3AED']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerIconWrapper}>
              <MaterialCommunityIcons name="calendar-check" size={28} color="#fff" />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>Mark Attendance</Text>
              <Text style={styles.headerSubtitle} numberOfLines={1}>
                {session.sessionTitle}
              </Text>
              <Text style={styles.headerDate}>
                {new Date(session.startDate).toLocaleDateString()} -{' '}
                {new Date(session.endDate).toLocaleDateString()}
              </Text>
            </View>
          </View>
          <View style={styles.statBadge}>
            <MaterialCommunityIcons name="account-group" size={18} color="#8B5CF6" />
            <Text style={styles.statBadgeText}>{trainees.length}</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Legend */}
        <View style={styles.legendContainer}>
          <View style={styles.legendItem}>
            <LinearGradient
              colors={['#D1FAE5', '#A7F3D0']}
              style={styles.legendBox}
            >
              <MaterialCommunityIcons name="check-circle" size={18} color="#10B981" />
            </LinearGradient>
            <Text style={styles.legendText}>Present</Text>
          </View>
          <View style={styles.legendItem}>
            <LinearGradient
              colors={['#FEE2E2', '#FECACA']}
              style={styles.legendBox}
            >
              <MaterialCommunityIcons name="close-circle" size={18} color="#EF4444" />
            </LinearGradient>
            <Text style={styles.legendText}>Absent</Text>
          </View>
          <View style={styles.legendItem}>
            <LinearGradient
              colors={['#FEF3C7', '#FDE68A']}
              style={styles.legendBox}
            >
              <MaterialCommunityIcons name="alpha-l-circle" size={18} color="#F59E0B" />
            </LinearGradient>
            <Text style={styles.legendText}>Leave</Text>
          </View>
        </View>

        {/* Date Navigation */}
        {totalPages > 1 && (
          <View style={styles.dateNavigation}>
            <TouchableOpacity
              style={[
                styles.navButton,
                currentPage === 0 && styles.navButtonDisabled,
              ]}
              onPress={() => setCurrentPage(Math.max(0, currentPage - 1))}
              disabled={currentPage === 0}
            >
              <MaterialCommunityIcons
                name="chevron-left"
                size={20}
                color={currentPage === 0 ? '#9CA3AF' : '#8B5CF6'}
              />
              <Text
                style={[
                  styles.navButtonText,
                  currentPage === 0 && styles.navButtonTextDisabled,
                ]}
              >
                Previous
              </Text>
            </TouchableOpacity>

            <Text style={styles.pageInfo}>
              Page {currentPage + 1} of {totalPages}
            </Text>

            <TouchableOpacity
              style={[
                styles.navButton,
                currentPage === totalPages - 1 && styles.navButtonDisabled,
              ]}
              onPress={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
              disabled={currentPage === totalPages - 1}
            >
              <Text
                style={[
                  styles.navButtonText,
                  currentPage === totalPages - 1 && styles.navButtonTextDisabled,
                ]}
              >
                Next
              </Text>
              <MaterialCommunityIcons
                name="chevron-right"
                size={20}
                color={currentPage === totalPages - 1 ? '#9CA3AF' : '#8B5CF6'}
              />
            </TouchableOpacity>
          </View>
        )}

        {/* Date Headers */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View>
            <View style={styles.dateHeaderRow}>
              <View style={styles.nameColumn}>
                <Text style={styles.nameHeaderText}>TRAINEE</Text>
              </View>
              {paginatedDates.map((date) => {
                const formatted = formatDate(date);
                return (
                  <View key={date} style={styles.dateColumn}>
                    <Text style={styles.dateWeekday}>{formatted.weekday}</Text>
                    <Text style={styles.dateDay}>{formatted.day}</Text>
                    <Text style={styles.dateMonth}>{formatted.month}</Text>
                  </View>
                );
              })}
            </View>

            {/* Attendance Grid */}
            {trainees.map((trainee) => (
              <View key={trainee.enrollmentId} style={styles.traineeRow}>
                <View style={styles.nameColumn}>
                  <LinearGradient
                    colors={['#8B5CF6', '#7C3AED']}
                    style={styles.traineeAvatar}
                  >
                    <Text style={styles.traineeAvatarText}>
                      {getInitials(trainee.name)}
                    </Text>
                  </LinearGradient>
                  <View style={styles.traineeInfo}>
                    <Text style={styles.traineeName} numberOfLines={1}>
                      {trainee.name}
                    </Text>
                    <Text style={styles.traineeEmail} numberOfLines={1}>
                      {trainee.email}
                    </Text>
                  </View>
                </View>

                {paginatedDates.map((date) => {
                  const key = `${trainee.enrollmentId}-${date}`;
                  const status = attendance[key];
                  const config = getStatusConfig(status);

                  return (
                    <View key={date} style={styles.dateColumn}>
                      <TouchableOpacity
                        style={styles.attendanceCell}
                        onPress={() => toggleAttendance(trainee.enrollmentId, date)}
                      >
                        <LinearGradient
                          colors={config.bg}
                          style={[
                            styles.attendanceButton,
                            { borderColor: config.border },
                          ]}
                        >
                          <MaterialCommunityIcons
                            name={config.icon}
                            size={24}
                            color={config.iconColor}
                          />
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
            disabled={saving}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveAttendance}
            disabled={saving}
          >
            <LinearGradient
              colors={['#8B5CF6', '#7C3AED']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.saveButtonGradient}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <MaterialCommunityIcons name="content-save" size={18} color="#FFFFFF" />
              )}
              <Text style={styles.saveButtonText}>
                {saving ? 'Saving...' : 'Save Attendance'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F4FF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F4FF',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748B',
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F4FF',
    paddingHorizontal: 20,
  },
  errorText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748B',
    fontWeight: '600',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#8B5CF6',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  header: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    paddingTop: 60,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    marginRight: 8,
    padding: 4,
  },
  headerIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
    opacity: 0.95,
    marginBottom: 2,
  },
  headerDate: {
    fontSize: 11,
    color: '#FFFFFF',
    opacity: 0.85,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#581C87',
    marginLeft: 4,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  legendText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  dateNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F3E8FF',
    borderRadius: 8,
    gap: 4,
  },
  navButtonDisabled: {
    backgroundColor: '#F3F4F6',
  },
  navButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8B5CF6',
  },
  navButtonTextDisabled: {
    color: '#9CA3AF',
  },
  pageInfo: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  dateHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#8B5CF6',
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingVertical: 12,
  },
  nameColumn: {
    width: 180,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  nameHeaderText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  dateColumn: {
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  dateWeekday: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  dateDay: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginVertical: 2,
  },
  dateMonth: {
    fontSize: 10,
    fontWeight: '500',
    color: '#FFFFFF',
    opacity: 0.9,
  },
  traineeRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingVertical: 12,
  },
  traineeAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  traineeAvatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  traineeInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  traineeName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  traineeEmail: {
    fontSize: 11,
    color: '#6B7280',
  },
  attendanceCell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  attendanceButton: {
    width: 56,
    height: 56,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#6B7280',
  },
  saveButton: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  saveButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});