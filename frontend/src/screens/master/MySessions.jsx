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
import { useNavigation } from '@react-navigation/native';
// import axios from 'axios';
// import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export default function MySessions() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState(null);

  // Dummy sessions data
  const [sessions, setSessions] = useState([
    {
      sessionId: 1,
      sessionTitle: 'Advanced Plumbing Techniques',
      startDate: '2025-01-15',
      endDate: '2025-02-15',
      traineeCount: 25,
      createdDate: '2024-12-01',
      status: 'scheduled',
      skills: [
        { skillName: 'Pipe Installation', category: 'Plumbing' },
        { skillName: 'Leak Detection', category: 'Plumbing' },
        { skillName: 'Water Heater Repair', category: 'Plumbing' },
        { skillName: 'Drainage Systems', category: 'Plumbing' },
      ],
    },
    {
      sessionId: 2,
      sessionTitle: 'Electrical Wiring Fundamentals',
      startDate: '2025-01-05',
      endDate: '2025-02-28',
      traineeCount: 30,
      createdDate: '2024-11-20',
      status: 'ongoing',
      skills: [
        { skillName: 'Circuit Installation', category: 'Electrical' },
        { skillName: 'Safety Standards', category: 'Electrical' },
        { skillName: 'Panel Upgrades', category: 'Electrical' },
      ],
    },
    {
      sessionId: 3,
      sessionTitle: 'HVAC System Maintenance',
      startDate: '2024-11-01',
      endDate: '2024-12-20',
      traineeCount: 20,
      createdDate: '2024-10-15',
      status: 'completed',
      skills: [
        { skillName: 'AC Repair', category: 'HVAC' },
        { skillName: 'Heating Systems', category: 'HVAC' },
        { skillName: 'Ventilation', category: 'HVAC' },
      ],
    },
    {
      sessionId: 4,
      sessionTitle: 'Carpentry Basics',
      startDate: '2024-10-15',
      endDate: '2024-11-30',
      traineeCount: 15,
      createdDate: '2024-09-25',
      status: 'cancelled',
      skills: [
        { skillName: 'Wood Cutting', category: 'Carpentry' },
        { skillName: 'Furniture Assembly', category: 'Carpentry' },
      ],
    },
  ]);

  /* 
  // API Integration (Commented out for now)
  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const masterId = await AsyncStorage.getItem('masterId');
      const BASE_URL = await AsyncStorage.getItem('apiUrl');

      const response = await axios.get(
        `${BASE_URL}/HandymanServicesApi/MasterApi/GetMySessions/${masterId}`
      );

      if (response.data.success) {
        setSessions(response.data.sessions || []);
      }
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStartSession = async (sessionId) => {
    try {
      setActionLoading(sessionId);
      const BASE_URL = await AsyncStorage.getItem('apiUrl');

      const response = await axios.post(
        `${BASE_URL}/HandymanServicesApi/MasterApi/StartSession/${sessionId}`
      );

      if (response.data.success) {
        setSessions(sessions.map(session =>
          session.sessionId === sessionId
            ? { ...session, status: 'ongoing' }
            : session
        ));
        Alert.alert('Success', 'Session started successfully!');
      }
    } catch (err) {
      console.error('Start session error:', err);
      Alert.alert('Error', 'Failed to start session');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancelSession = async (sessionId) => {
    Alert.alert(
      'Cancel Session',
      'Are you sure you want to cancel this session?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          onPress: async () => {
            try {
              setActionLoading(sessionId);
              const BASE_URL = await AsyncStorage.getItem('apiUrl');

              const response = await axios.post(
                `${BASE_URL}/HandymanServicesApi/MasterApi/CancelSession/${sessionId}`
              );

              if (response.data.success) {
                setSessions(sessions.map(session =>
                  session.sessionId === sessionId
                    ? { ...session, status: 'cancelled' }
                    : session
                ));
                Alert.alert('Success', 'Session cancelled successfully!');
              }
            } catch (err) {
              console.error('Cancel session error:', err);
              Alert.alert('Error', 'Failed to cancel session');
            } finally {
              setActionLoading(null);
            }
          },
        },
      ]
    );
  };
  */

  const handleStartSession = (sessionId) => {
    Alert.alert('Start Session', `Starting session ${sessionId}...`);
    setSessions(sessions.map(session =>
      session.sessionId === sessionId
        ? { ...session, status: 'ongoing' }
        : session
    ));
  };

  const handleCancelSession = (sessionId) => {
    Alert.alert(
      'Cancel Session',
      'Are you sure you want to cancel this session?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          onPress: () => {
            setSessions(sessions.map(session =>
              session.sessionId === sessionId
                ? { ...session, status: 'cancelled' }
                : session
            ));
          },
        },
      ]
    );
  };

  const filteredSessions = sessions.filter(session => {
    if (filter === 'all') return true;
    return session.status === filter;
  });

  const stats = {
    total: sessions.length,
    completed: sessions.filter(s => s.status === 'completed').length,
    scheduled: sessions.filter(s => s.status === 'scheduled').length,
    ongoing: sessions.filter(s => s.status === 'ongoing').length,
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case 'completed':
        return {
          colors: ['#10B981', '#059669'],
          icon: 'check-circle',
          label: 'COMPLETED',
        };
      case 'ongoing':
        return {
          colors: ['#F59E0B', '#D97706'],
          icon: 'clock-outline',
          label: 'ONGOING',
        };
      case 'cancelled':
        return {
          colors: ['#EF4444', '#DC2626'],
          icon: 'close-circle',
          label: 'CANCELLED',
        };
      default:
        return {
          colors: ['#3B82F6', '#2563EB'],
          icon: 'calendar-clock',
          label: 'SCHEDULED',
        };
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00A3E0" />
        <Text style={styles.loadingText}>Loading sessions...</Text>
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
              <MaterialCommunityIcons name="book-open" size={28} color="#fff" />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>My Training Sessions</Text>
              <Text style={styles.headerSubtitle}>View all sessions</Text>
            </View>
          </View>
          <View style={styles.statBadge}>
            <MaterialCommunityIcons name="book-open" size={18} color="#00A3E0" />
            <Text style={styles.statBadgeText}>{stats.total} Total</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Filter Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        <TouchableOpacity
          style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All ({stats.total})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterTab, filter === 'scheduled' && styles.filterTabActive]}
          onPress={() => setFilter('scheduled')}
        >
          <Text style={[styles.filterText, filter === 'scheduled' && styles.filterTextActive]}>
            Scheduled ({stats.scheduled})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterTab, filter === 'ongoing' && styles.filterTabActive]}
          onPress={() => setFilter('ongoing')}
        >
          <Text style={[styles.filterText, filter === 'ongoing' && styles.filterTextActive]}>
            Ongoing ({stats.ongoing})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterTab, filter === 'completed' && styles.filterTabActive]}
          onPress={() => setFilter('completed')}
        >
          <Text style={[styles.filterText, filter === 'completed' && styles.filterTextActive]}>
            Completed ({stats.completed})
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Sessions List */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredSessions.length === 0 ? (
          <View style={styles.noResults}>
            <Text style={styles.noResultsIcon}>📚</Text>
            <Text style={styles.noResultsTitle}>No Sessions Found</Text>
            <Text style={styles.noResultsText}>
              You don't have any {filter !== 'all' ? filter : ''} sessions at the moment.
            </Text>
          </View>
        ) : (
          filteredSessions.map((session) => {
            const statusConfig = getStatusConfig(session.status);
            return (
              <View key={session.sessionId} style={styles.sessionCard}>
                {/* Session Header */}
                <View style={styles.sessionHeader}>
                  <Text style={styles.sessionTitle} numberOfLines={2}>
                    {session.sessionTitle}
                  </Text>
                  <LinearGradient
                    colors={statusConfig.colors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.statusBadge}
                  >
                    <MaterialCommunityIcons
                      name={statusConfig.icon}
                      size={14}
                      color="#FFFFFF"
                    />
                    <Text style={styles.statusText}>{statusConfig.label}</Text>
                  </LinearGradient>
                </View>

                {/* Session Details */}
                <View style={styles.detailsContainer}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Start Date:</Text>
                    <Text style={styles.detailValue}>
                      {new Date(session.startDate).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>End Date:</Text>
                    <Text style={styles.detailValue}>
                      {new Date(session.endDate).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Trainees:</Text>
                    <Text style={styles.detailValue}>{session.traineeCount} enrolled</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Created:</Text>
                    <Text style={styles.detailValue}>
                      {new Date(session.createdDate).toLocaleDateString()}
                    </Text>
                  </View>
                </View>

                {/* Skills */}
                <View style={styles.skillsSection}>
                  <Text style={styles.skillsLabel}>Skills Taught:</Text>
                  <View style={styles.skillsList}>
                    {session.skills.slice(0, 3).map((skill, idx) => (
                      <View key={idx} style={styles.skillBadge}>
                        <Text style={styles.skillText}>✓ {skill.skillName}</Text>
                      </View>
                    ))}
                    {session.skills.length > 3 && (
                      <View style={styles.skillMore}>
                        <Text style={styles.skillMoreText}>
                          +{session.skills.length - 3} more
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Action Buttons */}
                {session.status === 'scheduled' && (
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={styles.startButton}
                      onPress={() => handleStartSession(session.sessionId)}
                      disabled={actionLoading === session.sessionId}
                    >
                      <LinearGradient
                        colors={['#10B981', '#059669']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.buttonGradient}
                      >
                        <MaterialCommunityIcons name="play" size={16} color="#FFFFFF" />
                        <Text style={styles.buttonText}>Start Session</Text>
                      </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={() => handleCancelSession(session.sessionId)}
                      disabled={actionLoading === session.sessionId}
                    >
                      <LinearGradient
                        colors={['#EF4444', '#DC2626']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.buttonGradient}
                      >
                        <MaterialCommunityIcons name="close" size={16} color="#FFFFFF" />
                        <Text style={styles.buttonText}>Cancel</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                )}

                {/* Mark Attendance Button */}
                {session.status === 'ongoing' && (
                  <TouchableOpacity
                    style={styles.attendanceButton}
                    onPress={() => navigation.navigate('Attendance', { sessionId: session.sessionId })}
                  >
                    <LinearGradient
                      colors={['#8B5CF6', '#7C3AED']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.buttonGradient}
                    >
                      <MaterialCommunityIcons name="clipboard-check" size={16} color="#FFFFFF" />
                      <Text style={styles.buttonText}>Mark Attendance</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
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
  filterContainer: {
    maxHeight: 60,
    marginTop: 16,
  },
  filterContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    marginRight: 12,
  },
  filterTabActive: {
    backgroundColor: '#00A3E0',
    borderColor: '#00A3E0',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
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
  sessionCard: {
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
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  sessionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    flex: 1,
    marginRight: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  detailsContainer: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  detailLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 13,
    color: '#1F2937',
    fontWeight: '600',
  },
  skillsSection: {
    marginBottom: 16,
  },
  skillsLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillBadge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#00A3E0',
  },
  skillText: {
    fontSize: 11,
    color: '#0077B6',
    fontWeight: '600',
  },
  skillMore: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  skillMoreText: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  startButton: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  cancelButton: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  attendanceButton: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    borderRadius: 8,
    overflow: 'hidden',
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});