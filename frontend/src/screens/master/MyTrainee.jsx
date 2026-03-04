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
  Modal,
  TextInput,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
// import axios from 'axios';
// import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export default function MyTrainee() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedTrainee, setSelectedTrainee] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Dummy trainees data
  const [trainees, setTrainees] = useState([
    {
      traineeId: 1,
      traineeName: 'John Anderson',
      email: 'john.anderson@email.com',
      phone: '+1 (555) 123-4567',
      totalSessions: 3,
      completedSessions: 2,
      ongoingSessions: 1,
      sessions: [
        {
          sessionTitle: 'Advanced Plumbing Techniques',
          enrollmentDate: '2024-12-01',
          hasPassed: true,
        },
        {
          sessionTitle: 'Electrical Wiring Fundamentals',
          enrollmentDate: '2025-01-05',
          hasPassed: false,
        },
        {
          sessionTitle: 'HVAC System Maintenance',
          enrollmentDate: '2024-11-01',
          hasPassed: true,
        },
      ],
    },
    {
      traineeId: 2,
      traineeName: 'Sarah Johnson',
      email: 'sarah.johnson@email.com',
      phone: '+1 (555) 234-5678',
      totalSessions: 2,
      completedSessions: 1,
      ongoingSessions: 1,
      sessions: [
        {
          sessionTitle: 'Carpentry Basics',
          enrollmentDate: '2024-10-15',
          hasPassed: true,
        },
        {
          sessionTitle: 'Advanced Plumbing Techniques',
          enrollmentDate: '2024-12-01',
          hasPassed: false,
        },
      ],
    },
    {
      traineeId: 3,
      traineeName: 'Michael Brown',
      email: 'michael.brown@email.com',
      phone: '+1 (555) 345-6789',
      totalSessions: 4,
      completedSessions: 3,
      ongoingSessions: 1,
      sessions: [
        {
          sessionTitle: 'Electrical Wiring Fundamentals',
          enrollmentDate: '2025-01-05',
          hasPassed: false,
        },
        {
          sessionTitle: 'HVAC System Maintenance',
          enrollmentDate: '2024-11-01',
          hasPassed: true,
        },
        {
          sessionTitle: 'Advanced Plumbing Techniques',
          enrollmentDate: '2024-12-01',
          hasPassed: true,
        },
        {
          sessionTitle: 'Carpentry Basics',
          enrollmentDate: '2024-10-15',
          hasPassed: true,
        },
      ],
    },
    {
      traineeId: 4,
      traineeName: 'Emily Davis',
      email: 'emily.davis@email.com',
      phone: '+1 (555) 456-7890',
      totalSessions: 1,
      completedSessions: 0,
      ongoingSessions: 1,
      sessions: [
        {
          sessionTitle: 'Electrical Wiring Fundamentals',
          enrollmentDate: '2025-01-05',
          hasPassed: false,
        },
      ],
    },
  ]);

  /* 
  // API Integration (Commented out for now)
  useEffect(() => {
    fetchTrainees();
  }, []);

  const fetchTrainees = async () => {
    try {
      setLoading(true);
      const masterId = await AsyncStorage.getItem('masterId');
      const BASE_URL = await AsyncStorage.getItem('apiUrl');

      const response = await axios.get(
        `${BASE_URL}/HandymanServicesApi/MasterApi/GetMyTrainees/${masterId}`
      );

      if (response.data.success) {
        setTrainees(response.data.trainees || []);
      }
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };
  */

  const openDetailsModal = (trainee) => {
    setSelectedTrainee(trainee);
    setIsModalOpen(true);
  };

  const closeDetailsModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedTrainee(null), 200);
  };

  const filteredTrainees = trainees.filter((trainee) =>
    trainee.traineeName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00A3E0" />
        <Text style={styles.loadingText}>Loading trainees...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <MaterialCommunityIcons name="alert-circle" size={48} color="#EF4444" />
        <Text style={styles.errorText}>Error: {error}</Text>
        <TouchableOpacity style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#00A3E0" />

      {/* Header */}
      <LinearGradient
        colors={['#00A3E0', '#0077B6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIconWrapper}>
              <MaterialCommunityIcons name="account-group" size={28} color="#fff" />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>My Trainees</Text>
              <Text style={styles.headerSubtitle}>Enrolled students</Text>
            </View>
          </View>
          <View style={styles.statBadge}>
            <MaterialCommunityIcons name="account-group" size={18} color="#00A3E0" />
            <Text style={styles.statBadgeText}>{trainees.length} Total</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputWrapper}>
            <MaterialCommunityIcons
              name="magnify"
              size={20}
              color="#6B7280"
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search trainees by name..."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery !== '' && (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={() => setSearchQuery('')}
              >
                <MaterialCommunityIcons name="close" size={20} color="#6B7280" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Trainees List */}
        {filteredTrainees.length === 0 ? (
          <View style={styles.noResults}>
            <Text style={styles.noResultsIcon}>{searchQuery ? '🔍' : '👥'}</Text>
            <Text style={styles.noResultsTitle}>
              {searchQuery ? 'No Trainees Found' : 'No Trainees Found'}
            </Text>
            <Text style={styles.noResultsText}>
              {searchQuery
                ? `No trainees found matching "${searchQuery}"`
                : "You don't have any trainees enrolled yet."}
            </Text>
            {searchQuery && (
              <TouchableOpacity
                style={styles.clearSearchButton}
                onPress={() => setSearchQuery('')}
              >
                <Text style={styles.clearSearchText}>Clear Search</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filteredTrainees.map((trainee) => (
            <View key={trainee.traineeId} style={styles.traineeCard}>
              {/* Trainee Profile */}
              <View style={styles.profileSection}>
                <LinearGradient
                  colors={['#00A3E0', '#0077B6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.avatar}
                >
                  <Text style={styles.avatarText}>{getInitials(trainee.traineeName)}</Text>
                </LinearGradient>
                <View style={styles.traineeInfo}>
                  <Text style={styles.traineeName} numberOfLines={1}>
                    {trainee.traineeName}
                  </Text>
                  <Text style={styles.traineeContact} numberOfLines={1}>
                    {trainee.email}
                  </Text>
                  <Text style={styles.traineeContact}>{trainee.phone}</Text>
                </View>
              </View>

              {/* Achievement Badge */}
              {trainee.completedSessions > 0 && (
                <View style={styles.achievementBadge}>
                  <MaterialCommunityIcons name="trophy" size={18} color="#10B981" />
                  <Text style={styles.achievementText}>
                    Passed {trainee.completedSessions} Training
                    {trainee.completedSessions > 1 ? 's' : ''}
                  </Text>
                </View>
              )}

              {/* View Details Button */}
              <TouchableOpacity
                style={styles.viewButton}
                onPress={() => openDetailsModal(trainee)}
              >
                <LinearGradient
                  colors={['#00A3E0', '#0077B6']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.viewButtonGradient}
                >
                  <MaterialCommunityIcons name="eye" size={16} color="#FFFFFF" />
                  <Text style={styles.viewButtonText}>View Sessions</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>

      {/* Modal */}
      <Modal
        visible={isModalOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={closeDetailsModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <LinearGradient
              colors={['#00A3E0', '#0077B6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.modalHeader}
            >
              <Text style={styles.modalTitle}>Trainee Details</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={closeDetailsModal}
              >
                <MaterialCommunityIcons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {selectedTrainee && (
                <>
                  {/* Trainee Info Section */}
                  <View style={styles.modalSection}>
                    <View style={styles.modalSectionTitle}>
                      <Text style={styles.modalSectionIcon}>👤</Text>
                      <Text style={styles.modalSectionText}>Trainee Information</Text>
                    </View>
                    <View style={styles.infoGrid}>
                      <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>Name:</Text>
                        <Text style={styles.infoValue}>{selectedTrainee.traineeName}</Text>
                      </View>
                      <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>Email:</Text>
                        <Text style={styles.infoValue}>{selectedTrainee.email}</Text>
                      </View>
                      <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>Phone:</Text>
                        <Text style={styles.infoValue}>{selectedTrainee.phone}</Text>
                      </View>
                      <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>Total Sessions:</Text>
                        <Text style={styles.infoValue}>
                          {selectedTrainee.totalSessions}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Sessions Section */}
                  <View style={styles.modalSection}>
                    <View style={styles.modalSectionTitle}>
                      <Text style={styles.modalSectionIcon}>📚</Text>
                      <Text style={styles.modalSectionText}>Training Sessions</Text>
                    </View>
                    {selectedTrainee.sessions.map((session, index) => (
                      <View key={index} style={styles.sessionItem}>
                        <View style={styles.sessionItemHeader}>
                          <Text style={styles.sessionItemTitle} numberOfLines={2}>
                            {session.sessionTitle}
                          </Text>
                          {session.hasPassed ? (
                            <View style={styles.passedBadge}>
                              <MaterialCommunityIcons
                                name="check-circle"
                                size={12}
                                color="#FFFFFF"
                              />
                              <Text style={styles.passedText}>PASSED</Text>
                            </View>
                          ) : (
                            <View style={styles.ongoingBadge}>
                              <MaterialCommunityIcons
                                name="clock-outline"
                                size={12}
                                color="#FFFFFF"
                              />
                              <Text style={styles.ongoingText}>ONGOING</Text>
                            </View>
                          )}
                        </View>
                        <Text style={styles.sessionItemDate}>
                          Enrolled: {new Date(session.enrollmentDate).toLocaleDateString()}
                        </Text>
                      </View>
                    ))}
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F9FF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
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
    backgroundColor: '#F0F9FF',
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
    backgroundColor: '#00A3E0',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  header: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    paddingTop: 60,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F7FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#00A3E0',
  },
  statBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#004B6B',
    marginLeft: 6,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },
  searchContainer: {
    marginBottom: 20,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    paddingHorizontal: 14,
    height: 48,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
    padding: 0,
  },
  clearButton: {
    padding: 4,
  },
  noResults: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  noResultsIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  noResultsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  noResultsText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  clearSearchButton: {
    marginTop: 16,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#00A3E0',
    borderRadius: 8,
  },
  clearSearchText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  traineeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    shadowColor: '#00A3E0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  traineeInfo: {
    flex: 1,
  },
  traineeName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  traineeContact: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 2,
  },
  achievementBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#10B981',
    marginBottom: 12,
  },
  achievementText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#065F46',
    marginLeft: 8,
  },
  viewButton: {
    borderRadius: 8,
    overflow: 'hidden',
  },
  viewButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    width: '100%',
    maxHeight: '80%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  modalSection: {
    marginBottom: 24,
  },
  modalSectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#E5E7EB',
  },
  modalSectionIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  modalSectionText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  infoGrid: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
  sessionItem: {
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sessionItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  sessionItemTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
    marginRight: 8,
  },
  passedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  passedText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  ongoingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  ongoingText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  sessionItemDate: {
    fontSize: 12,
    color: '#6B7280',
  },
});