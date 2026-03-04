import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
// import axios from 'axios';

const ViewSessions = () => {
  const navigation = useNavigation();
  // const BASE_URL = 'YOUR_API_URL';

  const [sessions, setSessions] = useState([]);
  const [filteredSessions, setFilteredSessions] = useState([]);
  const [totalParticipants, setTotalParticipants] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    dateRange: 'all',
    trainerSearch: '',
    minParticipants: '',
    maxParticipants: '',
  });

  // Dummy data
  const dummyData = [
    {
      id: 1,
      title: 'Plumbing Basics Training',
      trainer: 'John Smith',
      date: '2025-12-20',
      status: 'ongoing',
      participants: 15,
    },
    {
      id: 2,
      title: 'Electrical Safety Course',
      trainer: 'Sarah Johnson',
      date: '2025-12-18',
      status: 'completed',
      participants: 20,
    },
    {
      id: 3,
      title: 'Carpentry Advanced',
      trainer: 'Mike Wilson',
      date: '2025-12-22',
      status: 'pending',
      participants: 12,
    },
    {
      id: 4,
      title: 'HVAC Maintenance',
      trainer: 'Emily Davis',
      date: '2025-12-15',
      status: 'completed',
      participants: 18,
    },
    {
      id: 5,
      title: 'Painting Techniques',
      trainer: 'David Brown',
      date: '2025-12-25',
      status: 'pending',
      participants: 10,
    },
  ];

  useEffect(() => {
    fetchSessions();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [sessions, filters]);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      
      // Commented out API call
      // const response = await axios.get(`${BASE_URL}/HandymanServicesApi/Admin_Training/GetAllSessions`);
      // setSessions(response.data.data || []);
      // setFilteredSessions(response.data.data || []);
      // setTotalParticipants(response.data.totalParticipants || 0);

      // Using dummy data instead
      setSessions(dummyData);
      setFilteredSessions(dummyData);
      setTotalParticipants(dummyData.reduce((acc, s) => acc + s.participants, 0));
      
      setError(null);
    } catch (err) {
      console.error('Error fetching sessions:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...sessions];

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter((session) => session.status === filters.status);
    }

    // Trainer search filter
    if (filters.trainerSearch.trim()) {
      filtered = filtered.filter((session) =>
        session.trainer.toLowerCase().includes(filters.trainerSearch.toLowerCase())
      );
    }

    // Participants filter
    if (filters.minParticipants) {
      filtered = filtered.filter(
        (session) => session.participants >= parseInt(filters.minParticipants)
      );
    }
    if (filters.maxParticipants) {
      filtered = filtered.filter(
        (session) => session.participants <= parseInt(filters.maxParticipants)
      );
    }

    // Date range filter
    if (filters.dateRange !== 'all') {
      const now = new Date();
      filtered = filtered.filter((session) => {
        const sessionDate = new Date(session.date);

        if (filters.dateRange === 'week') {
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return sessionDate >= weekAgo;
        } else if (filters.dateRange === 'month') {
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          return sessionDate >= monthAgo;
        } else if (filters.dateRange === 'today') {
          return sessionDate.toDateString() === now.toDateString();
        }
        return true;
      });
    }

    setFilteredSessions(filtered);
  };

  const clearFilters = () => {
    setFilters({
      status: 'all',
      dateRange: 'all',
      trainerSearch: '',
      minParticipants: '',
      maxParticipants: '',
    });
  };

  const getStatusIcon = (status) => {
    if (status === 'ongoing')
      return <MaterialIcons name="play-circle-filled" size={20} color="#10b981" />;
    if (status === 'completed')
      return <MaterialIcons name="check-circle" size={20} color="#3b82f6" />;
    if (status === 'pending')
      return <MaterialIcons name="schedule" size={20} color="#f59e0b" />;
    return <MaterialIcons name="cancel" size={20} color="#ef4444" />;
  };

  const getStatusBadgeStyle = (status) => {
    if (status === 'ongoing') return styles.badgeOngoing;
    if (status === 'completed') return styles.badgeCompleted;
    if (status === 'pending') return styles.badgePending;
    return styles.badgeCancelled;
  };

  const handleSessionClick = (sessionId) => {
    navigation.navigate('SessionInfo', { sessionId });
  };

  const activeFiltersCount = Object.entries(filters).filter(([key, value]) => {
    if (key === 'status' || key === 'dateRange') return value !== 'all';
    return value !== '';
  }).length;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header Section */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <MaterialIcons name="arrow-back" size={24} color="#64748b" />
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <View style={styles.iconContainer}>
              <MaterialIcons name="history" size={32} color="#fff" />
            </View>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>All Sessions</Text>
              <Text style={styles.headerSubtitle}>
                View ongoing, pending and past sessions
              </Text>
            </View>
            <MaterialCommunityIcons
              name="shimmer"
              size={24}
              color="#fbbf24"
              style={styles.sparkle}
            />
          </View>
        </View>

        {/* Stats Card */}
        {!loading && !error && (
          <View style={styles.statsCard}>
            <View style={styles.statsLeft}>
              <View style={styles.statsIconContainer}>
                <MaterialIcons name="people" size={32} color="#fff" />
              </View>
              <View>
                <Text style={styles.statsLabel}>Total Participants</Text>
                <Text style={styles.statsNumber}>{totalParticipants}</Text>
              </View>
            </View>
            <View style={styles.statsRight}>
              <Text style={styles.statsRightLabel}>Across all sessions</Text>
              <Text style={styles.statsRightValue}>{sessions.length} Sessions</Text>
            </View>
          </View>
        )}

        {/* Filter Section */}
        <View style={styles.filterContainer}>
          <View style={styles.filterHeader}>
            <View style={styles.filterHeaderLeft}>
              <MaterialIcons name="filter-list" size={20} color="#6366f1" />
              <Text style={styles.filterTitle}>Filters</Text>
              {activeFiltersCount > 0 && (
                <View style={styles.filterBadge}>
                  <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
                </View>
              )}
            </View>
            <View style={styles.filterHeaderRight}>
              {activeFiltersCount > 0 && (
                <TouchableOpacity onPress={clearFilters} style={styles.clearButton}>
                  <MaterialIcons name="close" size={16} color="#ef4444" />
                  <Text style={styles.clearButtonText}>Clear All</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => setShowFilters(!showFilters)}
                style={styles.toggleButton}
              >
                <Text style={styles.toggleButtonText}>
                  {showFilters ? 'Hide' : 'Show'} Filters
                </Text>
                <MaterialIcons
                  name={showFilters ? 'expand-less' : 'expand-more'}
                  size={16}
                  color="#fff"
                />
              </TouchableOpacity>
            </View>
          </View>

          {showFilters && (
            <View style={styles.filterContent}>
              {/* Status Filter */}
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Status</Text>
                <View style={styles.filterButtonsRow}>
                  {['all', 'ongoing', 'pending', 'completed', 'cancelled'].map(
                    (status) => (
                      <TouchableOpacity
                        key={status}
                        onPress={() => setFilters({ ...filters, status })}
                        style={[
                          styles.filterButton,
                          filters.status === status && styles.filterButtonActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.filterButtonText,
                            filters.status === status &&
                              styles.filterButtonTextActive,
                          ]}
                        >
                          {status === 'all'
                            ? 'All Status'
                            : status.charAt(0).toUpperCase() + status.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    )
                  )}
                </View>
              </View>

              {/* Date Range Filter */}
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Date Range</Text>
                <View style={styles.filterButtonsRow}>
                  {[
                    { value: 'all', label: 'All Time' },
                    { value: 'today', label: 'Today' },
                    { value: 'week', label: 'This Week' },
                    { value: 'month', label: 'This Month' },
                  ].map((range) => (
                    <TouchableOpacity
                      key={range.value}
                      onPress={() =>
                        setFilters({ ...filters, dateRange: range.value })
                      }
                      style={[
                        styles.filterButton,
                        filters.dateRange === range.value &&
                          styles.filterButtonActivePurple,
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterButtonText,
                          filters.dateRange === range.value &&
                            styles.filterButtonTextActive,
                        ]}
                      >
                        {range.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Trainer Search */}
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Trainer Name</Text>
                <View style={styles.searchInputContainer}>
                  <MaterialIcons
                    name="search"
                    size={20}
                    color="#9ca3af"
                    style={styles.searchIcon}
                  />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search by trainer name..."
                    value={filters.trainerSearch}
                    onChangeText={(text) =>
                      setFilters({ ...filters, trainerSearch: text })
                    }
                  />
                </View>
              </View>

              {/* Participants Range */}
              <View style={styles.filterSection}>
                <Text style={styles.filterLabel}>Number of Participants</Text>
                <View style={styles.participantsRow}>
                  <TextInput
                    style={styles.participantInput}
                    placeholder="Min"
                    keyboardType="numeric"
                    value={filters.minParticipants}
                    onChangeText={(text) =>
                      setFilters({ ...filters, minParticipants: text })
                    }
                  />
                  <TextInput
                    style={styles.participantInput}
                    placeholder="Max"
                    keyboardType="numeric"
                    value={filters.maxParticipants}
                    onChangeText={(text) =>
                      setFilters({ ...filters, maxParticipants: text })
                    }
                  />
                </View>
              </View>
            </View>
          )}
        </View>

        {/* Results Count */}
        {!loading && !error && (
          <View style={styles.resultsCount}>
            <Text style={styles.resultsCountText}>
              Showing{' '}
              <Text style={styles.resultsCountHighlight}>
                {filteredSessions.length}
              </Text>{' '}
              of <Text style={styles.resultsCountBold}>{sessions.length}</Text>{' '}
              sessions
            </Text>
          </View>
        )}

        {/* Loading State */}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6366f1" />
            <Text style={styles.loadingText}>Loading sessions...</Text>
          </View>
        )}

        {/* Error State */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <View style={styles.errorContent}>
              <Text style={styles.errorTitle}>Error loading data</Text>
              <Text style={styles.errorMessage}>{error}</Text>
            </View>
            <TouchableOpacity onPress={fetchSessions} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Sessions List */}
        {!loading && !error && (
          <View style={styles.sessionsList}>
            {filteredSessions.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>📚</Text>
                <Text style={styles.emptyTitle}>No sessions found</Text>
                <Text style={styles.emptyMessage}>
                  {sessions.length === 0
                    ? 'No sessions available at the moment!'
                    : 'Try adjusting your filters'}
                </Text>
                {activeFiltersCount > 0 && (
                  <TouchableOpacity
                    onPress={clearFilters}
                    style={styles.clearFiltersButton}
                  >
                    <MaterialIcons name="close" size={16} color="#fff" />
                    <Text style={styles.clearFiltersButtonText}>Clear Filters</Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              filteredSessions.map((session) => (
                <TouchableOpacity
                  key={session.id}
                  onPress={() => handleSessionClick(session.id)}
                  style={styles.sessionCard}
                  activeOpacity={0.7}
                >
                  <View style={styles.sessionCardContent}>
                    <View style={styles.sessionCardLeft}>
                      <View style={styles.sessionCardHeader}>
                        {getStatusIcon(session.status)}
                        <Text style={styles.sessionTitle}>{session.title}</Text>
                        <View
                          style={[
                            styles.statusBadge,
                            getStatusBadgeStyle(session.status),
                          ]}
                        >
                          <Text style={styles.statusBadgeText}>
                            {session.status.charAt(0).toUpperCase() +
                              session.status.slice(1)}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.sessionDetails}>
                        <View style={styles.sessionDetailRow}>
                          <MaterialCommunityIcons
                            name="school"
                            size={16}
                            color="#6366f1"
                          />
                          <Text style={styles.sessionDetailText}>
                            {session.trainer}
                          </Text>
                        </View>
                        <View style={styles.sessionDetailRow}>
                          <MaterialIcons name="event" size={16} color="#a855f7" />
                          <Text style={styles.sessionDetailText}>{session.date}</Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.sessionCardRight}>
                      <Text style={styles.participantsNumber}>
                        {session.participants}
                      </Text>
                      <Text style={styles.participantsLabel}>Participants</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  backButtonText: {
    fontSize: 16,
    color: '#64748b',
    fontWeight: '500',
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  iconContainer: {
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
  statsCard: {
    backgroundColor: '#6366f1',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  statsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  statsIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    fontWeight: '500',
  },
  statsNumber: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 4,
  },
  statsRight: {
    alignItems: 'flex-end',
  },
  statsRightLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
  },
  statsRightValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
  },
  filterContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f0f4ff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e7ff',
  },
  filterHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
  },
  filterBadge: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 4,
  },
  filterBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  filterHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  clearButtonText: {
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '600',
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#6366f1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  toggleButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  filterContent: {
    padding: 20,
    backgroundColor: '#f9fafb',
  },
  filterSection: {
    marginBottom: 20,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  filterButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterButtonActive: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  filterButtonActivePurple: {
    backgroundColor: '#a855f7',
    borderColor: '#a855f7',
  },
  filterButtonText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#1e293b',
  },
  participantsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  participantInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
  },
  resultsCount: {
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  resultsCountText: {
    fontSize: 14,
    color: '#64748b',
  },
  resultsCountHighlight: {
    fontWeight: '600',
    color: '#6366f1',
  },
  resultsCountBold: {
    fontWeight: '600',
  },
  loadingContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  loadingText: {
    marginTop: 16,
    color: '#64748b',
    fontSize: 16,
    fontWeight: '500',
  },
  errorContainer: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  errorIcon: {
    fontSize: 32,
  },
  errorContent: {
    flex: 1,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#7f1d1d',
    marginBottom: 4,
  },
  errorMessage: {
    fontSize: 14,
    color: '#b91c1c',
  },
  retryButton: {
    backgroundColor: '#dc2626',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  sessionsList: {
    gap: 16,
  },
  emptyContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 16,
    textAlign: 'center',
  },
  clearFiltersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#6366f1',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  clearFiltersButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  sessionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 12,
  },
  sessionCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionCardLeft: {
    flex: 1,
  },
  sessionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  sessionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  badgeOngoing: {
    backgroundColor: '#d1fae5',
    borderColor: '#a7f3d0',
  },
  badgeCompleted: {
    backgroundColor: '#dbeafe',
    borderColor: '#bfdbfe',
  },
  badgePending: {
    backgroundColor: '#fef3c7',
    borderColor: '#fde68a',
  },
  badgeCancelled: {
    backgroundColor: '#fee2e2',
    borderColor: '#fecaca',
  },
 statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1e293b',
  },
  sessionDetails: {
    gap: 8,
  },
  sessionDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sessionDetailText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  sessionCardRight: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f4ff',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginLeft: 16,
    minWidth: 90,
  },
  participantsNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#6366f1',
    marginBottom: 2,
  },
  participantsLabel: {
    fontSize: 11,
    color: '#6366f1',
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default ViewSessions;