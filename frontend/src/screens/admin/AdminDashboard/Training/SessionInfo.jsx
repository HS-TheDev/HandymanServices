import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  Image,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
// import axios from 'axios';

const SessionInfo = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { sessionId } = route.params || {};
  // const BASE_URL = 'YOUR_API_URL';

  const [sessionData, setSessionData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    searchQuery: '',
    attendanceRange: 'all',
    ratingRange: 'all',
    gradeStatus: 'all',
    sortBy: 'name',
  });
  const [filteredTrainees, setFilteredTrainees] = useState([]);

  // Dummy data
  const dummySessionData = {
    id: sessionId || 1,
    title: 'Plumbing Basics Training',
    status: 'ongoing',
    startDate: '2025-12-20T10:00:00',
    endDate: '2025-12-27T12:00:00',
    statistics: {
      totalEnrolled: 15,
      averageAttendance: 85,
      skillsCovered: 5,
    },
    trainer: {
      name: 'John Smith',
      email: 'john.smith@example.com',
      contact: '+92 300 1234567',
      image: null,
    },
    skills: [
      {
        SkillName: 'Basic Pipe Fitting',
        ServiceName: 'Plumbing',
        BasePrice: '150',
      },
      {
        SkillName: 'Leak Detection',
        ServiceName: 'Plumbing',
        BasePrice: '200',
      },
      {
        SkillName: 'Drain Cleaning',
        ServiceName: 'Plumbing',
        BasePrice: '180',
      },
      {
        SkillName: 'Water Heater Installation',
        ServiceName: 'Plumbing',
        BasePrice: '250',
      },
      {
        SkillName: 'Pipe Replacement',
        ServiceName: 'Plumbing',
        BasePrice: '220',
      },
    ],
    totalTrainees: 15,
    trainees: [
      {
        enrollmentId: 1,
        name: 'Ahmed Hassan',
        handymanId: 'HM001',
        email: 'ahmed.hassan@example.com',
        contact: '+92 301 1111111',
        image: null,
        rating: '4.5',
        attendancePercentage: 90,
        enrollmentDate: '2025-12-15T09:00:00',
        grades: [
          { SkillName: 'Basic Pipe Fitting', Grade: 'A' },
          { SkillName: 'Leak Detection', Grade: 'B+' },
          { SkillName: 'Drain Cleaning', Grade: null },
        ],
      },
      {
        enrollmentId: 2,
        name: 'Ali Raza',
        handymanId: 'HM002',
        email: 'ali.raza@example.com',
        contact: '+92 302 2222222',
        image: null,
        rating: '4.2',
        attendancePercentage: 85,
        enrollmentDate: '2025-12-16T10:00:00',
        grades: [
          { SkillName: 'Basic Pipe Fitting', Grade: 'B' },
          { SkillName: 'Leak Detection', Grade: 'A' },
        ],
      },
      {
        enrollmentId: 3,
        name: 'Muhammad Usman',
        handymanId: 'HM003',
        email: 'm.usman@example.com',
        contact: '+92 303 3333333',
        image: null,
        rating: '3.8',
        attendancePercentage: 75,
        enrollmentDate: '2025-12-14T11:00:00',
        grades: [],
      },
      {
        enrollmentId: 4,
        name: 'Bilal Khan',
        handymanId: 'HM004',
        email: 'bilal.khan@example.com',
        contact: '+92 304 4444444',
        image: null,
        rating: '4.7',
        attendancePercentage: 95,
        enrollmentDate: '2025-12-15T14:00:00',
        grades: [
          { SkillName: 'Basic Pipe Fitting', Grade: 'A+' },
          { SkillName: 'Leak Detection', Grade: 'A' },
          { SkillName: 'Drain Cleaning', Grade: 'A' },
        ],
      },
      {
        enrollmentId: 5,
        name: 'Hassan Ali',
        handymanId: 'HM005',
        email: 'hassan.ali@example.com',
        contact: '+92 305 5555555',
        image: null,
        rating: '3.5',
        attendancePercentage: 60,
        enrollmentDate: '2025-12-17T09:30:00',
        grades: [{ SkillName: 'Basic Pipe Fitting', Grade: 'C' }],
      },
    ],
  };

  useEffect(() => {
    if (sessionId) {
      fetchSessionDetails();
    }
  }, [sessionId]);

  useEffect(() => {
    if (sessionData?.trainees) {
      applyFilters();
    }
  }, [filters, sessionData]);

  const fetchSessionDetails = async () => {
    try {
      setLoading(true);

      // Commented out API call
      // const response = await axios.get(
      //   `${BASE_URL}/HandymanServicesApi/Admin_Training/GetSessionDetails/${sessionId}`
      // );
      // setSessionData(response.data.data);

      // Using dummy data instead
      setSessionData(dummySessionData);

      setError(null);
    } catch (err) {
      console.error('Error fetching session details:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...sessionData.trainees];

    // Search filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (trainee) =>
          trainee.name.toLowerCase().includes(query) ||
          trainee.email.toLowerCase().includes(query) ||
          trainee.handymanId.toString().toLowerCase().includes(query)
      );
    }

    // Attendance filter
    if (filters.attendanceRange !== 'all') {
      filtered = filtered.filter((trainee) => {
        const attendance = trainee.attendancePercentage;
        switch (filters.attendanceRange) {
          case 'high':
            return attendance >= 80;
          case 'medium':
            return attendance >= 50 && attendance < 80;
          case 'low':
            return attendance < 50;
          default:
            return true;
        }
      });
    }

    // Rating filter
    if (filters.ratingRange !== 'all') {
      filtered = filtered.filter((trainee) => {
        const rating = parseFloat(trainee.rating) || 0;
        switch (filters.ratingRange) {
          case 'excellent':
            return rating >= 4.5;
          case 'good':
            return rating >= 3.5 && rating < 4.5;
          case 'average':
            return rating >= 2.5 && rating < 3.5;
          case 'poor':
            return rating < 2.5;
          default:
            return true;
        }
      });
    }

    // Grade status filter
    if (filters.gradeStatus !== 'all') {
      filtered = filtered.filter((trainee) => {
        const hasGrades = trainee.grades && trainee.grades.length > 0;
        const allGraded = hasGrades && trainee.grades.every((g) => g.Grade);
        const someGraded = hasGrades && trainee.grades.some((g) => g.Grade);

        switch (filters.gradeStatus) {
          case 'graded':
            return allGraded;
          case 'partial':
            return someGraded && !allGraded;
          case 'pending':
            return !someGraded;
          default:
            return true;
        }
      });
    }

    // Sort
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'attendance':
          return b.attendancePercentage - a.attendancePercentage;
        case 'rating':
          return (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0);
        case 'enrollmentDate':
          return new Date(b.enrollmentDate) - new Date(a.enrollmentDate);
        default:
          return 0;
      }
    });

    setFilteredTrainees(filtered);
  };

  const resetFilters = () => {
    setFilters({
      searchQuery: '',
      attendanceRange: 'all',
      ratingRange: 'all',
      gradeStatus: 'all',
      sortBy: 'name',
    });
  };

  const getStatusIcon = (status) => {
    if (status === 'ongoing')
      return <MaterialIcons name="play-circle-filled" size={24} color="#3b82f6" />;
    if (status === 'completed')
      return <MaterialIcons name="check-circle" size={24} color="#10b981" />;
    if (status === 'pending')
      return <MaterialIcons name="schedule" size={24} color="#f59e0b" />;
    return <MaterialIcons name="cancel" size={24} color="#ef4444" />;
  };

  const getStatusBadgeStyle = (status) => {
    if (status === 'ongoing') return styles.badgeOngoing;
    if (status === 'completed') return styles.badgeCompleted;
    if (status === 'pending') return styles.badgePending;
    return styles.badgeCancelled;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Loading session details...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <View style={styles.errorContent}>
            <Text style={styles.errorTitle}>Error loading session details</Text>
            <Text style={styles.errorMessage}>{error}</Text>
          </View>
          <TouchableOpacity onPress={fetchSessionDetails} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!sessionData) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.notFoundText}>Session not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Back Button */}
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color="#64748b" />
          <Text style={styles.backButtonText}>Back to Sessions</Text>
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerIconContainer}>
            <MaterialCommunityIcons name="school" size={32} color="#fff" />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Session Details</Text>
            <Text style={styles.headerSubtitle}>Complete session information</Text>
          </View>
          <MaterialCommunityIcons
            name="shimmer"
            size={24}
            color="#fbbf24"
            style={styles.sparkle}
          />
        </View>

        {/* Session Title and Status */}
        <View style={styles.sessionTitleContainer}>
          {getStatusIcon(sessionData.status)}
          <Text style={styles.sessionTitle}>{sessionData.title}</Text>
          <View style={[styles.statusBadge, getStatusBadgeStyle(sessionData.status)]}>
            <Text style={styles.statusBadgeText}>
              {sessionData.status.charAt(0).toUpperCase() + sessionData.status.slice(1)}
            </Text>
          </View>
        </View>

        {/* Statistics Cards */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, styles.statCardBlue]}>
            <Text style={styles.statNumber}>{sessionData.statistics.totalEnrolled}</Text>
            <Text style={styles.statLabel}>Total Enrolled</Text>
            <MaterialIcons
              name="people"
              size={40}
              color="rgba(59, 130, 246, 0.3)"
              style={styles.statIcon}
            />
          </View>

          <View style={[styles.statCard, styles.statCardGreen]}>
            <Text style={styles.statNumber}>{sessionData.statistics.averageAttendance}%</Text>
            <Text style={styles.statLabel}>Avg Attendance</Text>
            <MaterialIcons
              name="trending-up"
              size={40}
              color="rgba(16, 185, 129, 0.3)"
              style={styles.statIcon}
            />
          </View>

          <View style={[styles.statCard, styles.statCardPurple]}>
            <Text style={styles.statNumber}>{sessionData.statistics.skillsCovered}</Text>
            <Text style={styles.statLabel}>Skills Covered</Text>
            <MaterialIcons
              name="menu-book"
              size={40}
              color="rgba(168, 85, 247, 0.3)"
              style={styles.statIcon}
            />
          </View>
        </View>

        {/* Session Dates */}
        <View style={styles.datesGrid}>
          <View style={styles.dateCard}>
            <MaterialIcons name="event" size={20} color="#6366f1" />
            <View style={styles.dateContent}>
              <Text style={styles.dateLabel}>Start Date</Text>
              <Text style={styles.dateValue}>{formatDate(sessionData.startDate)}</Text>
            </View>
          </View>
          <View style={styles.dateCard}>
            <MaterialIcons name="schedule" size={20} color="#6366f1" />
            <View style={styles.dateContent}>
              <Text style={styles.dateLabel}>End Date</Text>
              <Text style={styles.dateValue}>{formatDate(sessionData.endDate)}</Text>
            </View>
          </View>
        </View>

        {/* Trainer Information */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <MaterialIcons name="person" size={24} color="#6366f1" />
            <Text style={styles.sectionTitle}>Trainer Information</Text>
          </View>
          <View style={styles.trainerContent}>
            {sessionData.trainer.image ? (
              <Image
                source={{ uri: sessionData.trainer.image }}
                style={styles.trainerImage}
              />
            ) : (
              <View style={styles.trainerInitials}>
                <Text style={styles.trainerInitialsText}>
                  {getInitials(sessionData.trainer.name)}
                </Text>
              </View>
            )}
            <View style={styles.trainerInfo}>
              <Text style={styles.trainerName}>{sessionData.trainer.name}</Text>
              <View style={styles.trainerDetail}>
                <MaterialIcons name="email" size={16} color="#64748b" />
                <Text style={styles.trainerDetailText}>{sessionData.trainer.email}</Text>
              </View>
              <View style={styles.trainerDetail}>
                <MaterialIcons name="phone" size={16} color="#64748b" />
                <Text style={styles.trainerDetailText}>{sessionData.trainer.contact}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Skills Covered */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <MaterialIcons name="workspace-premium" size={24} color="#6366f1" />
            <Text style={styles.sectionTitle}>Skills Covered in This Session</Text>
          </View>
          <View style={styles.skillsGrid}>
            {sessionData.skills.map((skill, index) => (
              <View key={index} style={styles.skillCard}>
                <Text style={styles.skillName}>{skill.SkillName}</Text>
                <Text style={styles.skillService}>{skill.ServiceName}</Text>
                <Text style={styles.skillPrice}>Base: ${skill.BasePrice}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Trainees List */}
        <View style={styles.sectionCard}>
          <View style={styles.traineesHeader}>
            <View style={styles.traineesHeaderLeft}>
              <MaterialCommunityIcons name="account-check" size={24} color="#6366f1" />
              <Text style={styles.sectionTitle}>
                Enrolled Trainees ({filteredTrainees.length}/{sessionData.totalTrainees})
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setShowFilters(!showFilters)}
              style={styles.filterButton}
            >
              <MaterialIcons name="filter-list" size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Filter Panel */}
          {showFilters && (
            <View style={styles.filterPanel}>
              <View style={styles.filterRow}>
                <View style={styles.filterItem}>
                  <Text style={styles.filterLabel}>Search</Text>
                  <View style={styles.searchContainer}>
                    <MaterialIcons
                      name="search"
                      size={18}
                      color="#9ca3af"
                      style={styles.searchIconFilter}
                    />
                    <TextInput
                      style={styles.searchInputFilter}
                      placeholder="Name, email, or ID..."
                      value={filters.searchQuery}
                      onChangeText={(text) =>
                        setFilters({ ...filters, searchQuery: text })
                      }
                    />
                  </View>
                </View>
              </View>

              <View style={styles.filterRow}>
                <View style={styles.filterItem}>
                  <Text style={styles.filterLabel}>Attendance</Text>
                  <View style={styles.pickerContainer}>
                    <Text style={styles.pickerText}>
                      {filters.attendanceRange === 'all'
                        ? 'All'
                        : filters.attendanceRange === 'high'
                        ? 'High (≥80%)'
                        : filters.attendanceRange === 'medium'
                        ? 'Medium (50-79%)'
                        : 'Low (<50%)'}
                    </Text>
                  </View>
                </View>

                <View style={styles.filterItem}>
                  <Text style={styles.filterLabel}>Rating</Text>
                  <View style={styles.pickerContainer}>
                    <Text style={styles.pickerText}>
                      {filters.ratingRange === 'all'
                        ? 'All'
                        : filters.ratingRange === 'excellent'
                        ? 'Excellent (≥4.5)'
                        : filters.ratingRange === 'good'
                        ? 'Good (3.5-4.4)'
                        : filters.ratingRange === 'average'
                        ? 'Average (2.5-3.4)'
                        : 'Poor (<2.5)'}
                    </Text>
                  </View>
                </View>
              </View>

              <TouchableOpacity onPress={resetFilters} style={styles.resetButton}>
                <MaterialIcons name="close" size={18} color="#374151" />
                <Text style={styles.resetButtonText}>Reset Filters</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Trainees List */}
          <View style={styles.traineesList}>
            {filteredTrainees.length === 0 ? (
              <View style={styles.emptyTrainees}>
                <MaterialIcons name="people-outline" size={48} color="#cbd5e1" />
                <Text style={styles.emptyText}>No trainees match the selected filters</Text>
              </View>
            ) : (
              filteredTrainees.map((trainee) => (
                <View key={trainee.enrollmentId} style={styles.traineeCard}>
                  <View style={styles.traineeHeader}>
                    {trainee.image ? (
                      <Image source={{ uri: trainee.image }} style={styles.traineeImage} />
                    ) : (
                      <View style={styles.traineeInitials}>
                        <Text style={styles.traineeInitialsText}>
                          {getInitials(trainee.name)}
                        </Text>
                      </View>
                    )}
                    <View style={styles.traineeInfo}>
                      <Text style={styles.traineeName}>{trainee.name}</Text>
                      <Text style={styles.traineeId}>ID: {trainee.handymanId}</Text>
                    </View>
                    <View style={styles.traineeRating}>
                      <MaterialCommunityIcons name="trophy" size={16} color="#f59e0b" />
                      <Text style={styles.traineeRatingText}>{trainee.rating || 'N/A'}</Text>
                    </View>
                  </View>

                  <View style={styles.traineeDetails}>
                    <View style={styles.traineeDetailRow}>
                      <MaterialIcons name="email" size={14} color="#64748b" />
                      <Text style={styles.traineeDetailText} numberOfLines={1}>
                        {trainee.email}
                      </Text>
                    </View>
                    <View style={styles.traineeDetailRow}>
                      <MaterialIcons name="phone" size={14} color="#64748b" />
                      <Text style={styles.traineeDetailText}>{trainee.contact}</Text>
                    </View>
                  </View>

                  <View style={styles.traineeStats}>
                    <View style={styles.traineeStatItem}>
                      <MaterialCommunityIcons
                        name="chart-bar"
                        size={16}
                        color="#10b981"
                      />
                      <Text style={styles.traineeStatLabel}>Attendance:</Text>
                      <Text style={styles.traineeStatValue}>
                        {trainee.attendancePercentage}%
                      </Text>
                    </View>
                    <View style={styles.traineeStatItem}>
                      <MaterialIcons name="event" size={16} color="#3b82f6" />
                      <Text style={styles.traineeStatLabel}>Enrolled:</Text>
                      <Text style={styles.traineeStatValue}>
                        {new Date(trainee.enrollmentDate).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>

                  {trainee.grades && trainee.grades.length > 0 && (
                    <View style={styles.gradesSection}>
                      <Text style={styles.gradesTitle}>Grades:</Text>
                      <View style={styles.gradesGrid}>
                        {trainee.grades.map((grade, idx) => (
                          <View key={idx} style={styles.gradeChip}>
                            <Text style={styles.gradeChipText}>
                              {grade.SkillName}: {grade.Grade || 'Pending'}
                            </Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    padding: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  backButtonText: {
    fontSize: 16,
    color: '#64748b',
    fontWeight: '500',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    gap: 12,
  },
  headerIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#6366f1',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  sparkle: {
    marginLeft: 8,
  },
  sessionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 24,
    flexWrap: 'wrap',
  },
  sessionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    flex: 1,
    textAlign: 'center',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  badgeOngoing: {
    backgroundColor: '#dbeafe',
  },
  badgeCompleted: {
    backgroundColor: '#d1fae5',
  },
  badgePending: {
    backgroundColor: '#fef3c7',
  },
  badgeCancelled: {
    backgroundColor: '#fee2e2',
  },
  statusBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 20,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  statCardBlue: {
    backgroundColor: '#3b82f6',
  },
  statCardGreen: {
    backgroundColor: '#10b981',
  },
  statCardPurple: {
    backgroundColor: '#a855f7',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  statIcon: {
    position: 'absolute',
    right: 10,
    top: 10,
  },
  datesGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  dateCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dateContent: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
  },
  dateValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1e293b',
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
  },
  trainerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  trainerImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e5e7eb',
  },
  trainerInitials: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  trainerInitialsText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  trainerInfo: {
    flex: 1,
  },
  trainerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 8,
  },
  trainerDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  trainerDetailText: {
    fontSize: 14,
    color: '#64748b',
  },
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  skillCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    minWidth: '48%',
    flex: 1,
  },
  skillName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  skillService: {
    fontSize: 13,
    color: '#6366f1',
    marginBottom: 8,
  },
  skillPrice: {
    fontSize: 14,
    fontWeight: '500',
    color: '#10b981',
  },
  traineesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  traineesHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  filterButton: {
    backgroundColor: '#6366f1',
    borderRadius: 8,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterPanel: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  filterItem: {
    flex: 1,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#64748b',
    marginBottom: 6,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 12,
  },
  searchIconFilter: {
    marginRight: 8,
  },
  searchInputFilter: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1e293b',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  pickerText: {
    fontSize: 14,
    color: '#1e293b',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  traineesList: {
    gap: 16,
  },
  emptyTrainees: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#94a3b8',
    marginTop: 12,
  },
  traineeCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  traineeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  traineeImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#e5e7eb',
  },
  traineeInitials: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  traineeInitialsText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  traineeInfo: {
    flex: 1,
  },
  traineeName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 2,
  },
  traineeId: {
    fontSize: 13,
    color: '#64748b',
  },
  traineeRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  traineeRatingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  traineeDetails: {
    gap: 6,
    marginBottom: 12,
  },
  traineeDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  traineeDetailText: {
    fontSize: 13,
    color: '#64748b',
    flex: 1,
  },
  traineeStats: {
    flexDirection: 'row',
    gap: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  traineeStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  traineeStatLabel: {
    fontSize: 12,
    color: '#64748b',
  },
  traineeStatValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1e293b',
  },
  gradesSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  gradesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 8,
  },
  gradesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  gradeChip: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  gradeChipText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748b',
  },
  notFoundText: {
    fontSize: 18,
    color: '#94a3b8',
  },
  errorContainer: {
    backgroundColor: '#fee2e2',
    borderRadius: 12,
    padding: 20,
    margin: 20,
    alignItems: 'center',
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  errorContent: {
    alignItems: 'center',
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#991b1b',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#b91c1c',
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#dc2626',
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});
export default SessionInfo;