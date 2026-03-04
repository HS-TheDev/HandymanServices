import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Dimensions
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../../config/apiconfig';

const { width } = Dimensions.get('window');

const MySchedule = () => {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterView, setFilterView] = useState('week');
  const [masterId, setMasterId] = useState('');

  useEffect(() => {
    loadMasterId();
  }, []);

  const loadMasterId = async () => {
    try {
      const id = await AsyncStorage.getItem('masterId');
      if (id) {
        setMasterId(id);
        fetchSchedule(id);
      } else {
        Alert.alert('Error', 'Master ID not found');
        setLoading(false);
      }
    } catch (error) {
      console.error('Error loading master ID:', error);
      setLoading(false);
    }
  };

  const fetchSchedule = async (id) => {
    try {
      setLoading(true);

      const response = await fetch(
        `${BASE_URL}/MasterApi/GetMySchedule/${id}`
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setSchedule(data.schedule || []);
      } else {
        throw new Error(data.message || 'Failed to fetch schedule');
      }

      setError(null);
    } catch (err) {
      setError(err.message);
      Alert.alert('Error', err.message);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getDatesInRange = (startDate, endDate) => {
    const dates = [];
    const currentDate = new Date(startDate);
    const end = new Date(endDate);

    currentDate.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    while (currentDate <= end) {
      dates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return dates;
  };

  const getFilteredDateRange = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let startDate = new Date(today);
    let endDate = new Date(today);

    if (filterView === 'today') {
      startDate = new Date(today);
      endDate = new Date(today);
    } else if (filterView === 'week') {
      startDate = new Date(today);
      endDate = new Date(today);
      endDate.setDate(endDate.getDate() + 6);
    } else if (filterView === 'month') {
      startDate = new Date(today);
      endDate = new Date(today);
      endDate.setDate(endDate.getDate() + 29);
    }

    return { startDate, endDate };
  };

  const getFilteredSchedule = () => {
    const { startDate, endDate } = getFilteredDateRange();

    return schedule
      .filter(session => {
        const sessionStart = new Date(session.startDate + 'T00:00:00');
        const sessionEnd = new Date(session.endDate + 'T00:00:00');

        return sessionStart <= endDate && sessionEnd >= startDate;
      })
      .map(session => {
        const sessionStart = new Date(session.startDate + 'T00:00:00');
        const sessionEnd = new Date(session.endDate + 'T00:00:00');

        const allSessionDates = getDatesInRange(sessionStart, sessionEnd);

        const filteredDates = allSessionDates.filter(date => {
          const dateOnly = new Date(date);
          dateOnly.setHours(0, 0, 0, 0);
          const filterStart = new Date(startDate);
          filterStart.setHours(0, 0, 0, 0);
          const filterEnd = new Date(endDate);
          filterEnd.setHours(0, 0, 0, 0);

          return dateOnly >= filterStart && dateOnly <= filterEnd;
        });

        return {
          ...session,
          filteredDates,
          sessionStart,
          sessionEnd
        };
      });
  };

  const getAllDatesInView = () => {
    const { startDate, endDate } = getFilteredDateRange();
    return getDatesInRange(startDate, endDate);
  };

  const formatDate = date => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec'
    ];
    return {
      day: days[date.getDay()],
      date: date.getDate(),
      month: months[date.getMonth()]
    };
  };

  const isToday = date => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);
    return compareDate.getTime() === today.getTime();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Loading schedule...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <MaterialCommunityIcons name="alert-circle" size={48} color="#ef4444" />
        <Text style={styles.errorText}>Error: {error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => fetchSchedule(masterId)}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const filteredSchedule = getFilteredSchedule();
  const allDates = getAllDatesInView();

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerIconWrapper}>
            <MaterialCommunityIcons name="calendar" size={32} color="#fff" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>My Schedule</Text>
            <Text style={styles.headerSubtitle}>View your upcoming training sessions</Text>
          </View>
        </View>
        <View style={styles.statBadge}>
          <MaterialCommunityIcons name="calendar-check" size={20} color="#3b82f6" />
          <Text style={styles.statBadgeText}>{schedule.length} Scheduled</Text>
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterTabs}>
        {[
          { value: 'today', label: 'Today', icon: 'calendar-today' },
          { value: 'week', label: 'This Week', icon: 'calendar-week' },
          { value: 'month', label: 'This Month', icon: 'calendar-month' }
        ].map(filter => (
          <TouchableOpacity
            key={filter.value}
            onPress={() => setFilterView(filter.value)}
            style={[
              styles.filterButton,
              filterView === filter.value && styles.filterButtonActive
            ]}
          >
            <MaterialCommunityIcons
              name={filter.icon}
              size={18}
              color={filterView === filter.value ? '#3b82f6' : '#6b7280'}
            />
            <Text
              style={[
                styles.filterButtonText,
                filterView === filter.value && styles.filterButtonTextActive
              ]}
            >
              {filter.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Date Headers */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateHeaderScroll}>
        <View style={styles.dateHeaderContainer}>
          {allDates.map((date, idx) => {
            const formatted = formatDate(date);
            const isTodayDate = isToday(date);
            return (
              <View
                key={idx}
                style={[
                  styles.dateHeader,
                  isTodayDate && styles.dateHeaderToday
                ]}
              >
                <Text style={[styles.dateDay, isTodayDate && styles.dateTodayText]}>
                  {formatted.day}
                </Text>
                <Text style={[styles.dateNumber, isTodayDate && styles.dateTodayText]}>
                  {formatted.date}
                </Text>
                <Text style={[styles.dateMonth, isTodayDate && styles.dateTodayText]}>
                  {formatted.month}
                </Text>
                {isTodayDate && <Text style={styles.todayLabel}>TODAY</Text>}
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* Session List */}
      {filteredSchedule.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>📅</Text>
          <Text style={styles.emptyStateTitle}>No Sessions Found</Text>
          <Text style={styles.emptyStateText}>
            No training sessions scheduled for this period
          </Text>
        </View>
      ) : (
        filteredSchedule.map(session => (
          <View key={session.sessionId} style={styles.sessionCard}>
            {/* Session Info */}
            <View style={styles.sessionInfo}>
              <Text style={styles.sessionTitle}>{session.sessionTitle}</Text>
              <View style={styles.sessionMeta}>
                <MaterialCommunityIcons name="account-group" size={14} color="#6b7280" />
                <Text style={styles.sessionMetaText}>{session.traineeCount} trainees</Text>
              </View>
              <View style={styles.skillsContainer}>
                {session.skills.slice(0, 2).map((skill, idx) => (
                  <View key={idx} style={styles.skillBadge}>
                    <Text style={styles.skillBadgeText}>{skill.skillName}</Text>
                  </View>
                ))}
                {session.skills.length > 2 && (
                  <View style={styles.skillMore}>
                    <Text style={styles.skillMoreText}>+{session.skills.length - 2}</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Date Grid */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.dateGrid}>
                {allDates.map((date, dateIdx) => {
                  const normalizedDate = new Date(date);
                  normalizedDate.setHours(0, 0, 0, 0);

                  const isSessionDate = session.filteredDates.some(sd => {
                    const normalizedSessionDate = new Date(sd);
                    normalizedSessionDate.setHours(0, 0, 0, 0);
                    return normalizedSessionDate.getTime() === normalizedDate.getTime();
                  });

                  const isTodayDate = isToday(date);

                  return (
                    <View
                      key={dateIdx}
                      style={[
                        styles.dateCell,
                        isSessionDate && styles.dateCellActive,
                        isSessionDate && isTodayDate && styles.dateCellToday
                      ]}
                    >
                      {isSessionDate && (
                        <MaterialCommunityIcons name="check" size={16} color="#fff" />
                      )}
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        ))
      )}

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#3b82f6' }]} />
          <Text style={styles.legendText}>Scheduled Session</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#f59e0b' }]} />
          <Text style={styles.legendText}>Today's Session</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 16
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280'
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 24
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    marginTop: 12,
    marginBottom: 24,
    textAlign: 'center'
  },
  retryButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  headerIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  headerText: {
    flex: 1
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280'
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dbeafe',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#3b82f6'
  },
  statBadgeText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '600',
    color: '#1e40af'
  },
  filterTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    gap: 6
  },
  filterButtonActive: {
    backgroundColor: '#dbeafe',
    borderColor: '#3b82f6'
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280'
  },
  filterButtonTextActive: {
    color: '#1e40af'
  },
  dateHeaderScroll: {
    marginBottom: 16
  },
  dateHeaderContainer: {
    flexDirection: 'row',
    gap: 8
  },
  dateHeader: {
    width: 70,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb'
  },
  dateHeaderToday: {
    backgroundColor: '#fef3c7',
    borderColor: '#f59e0b'
  },
  dateDay: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 4
  },
  dateNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 2
  },
  dateMonth: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280'
  },
  dateTodayText: {
    color: '#92400e'
  },
  todayLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#f59e0b',
    marginTop: 4,
    backgroundColor: '#fff',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginTop: 24
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 8
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 32
  },
  sessionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e5e7eb'
  },
  sessionInfo: {
    marginBottom: 16
  },
  sessionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 8
  },
  sessionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 6
  },
  sessionMetaText: {
    fontSize: 14,
    color: '#6b7280'
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6
  },
  skillBadge: {
    backgroundColor: '#3b82f6',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6
  },
  skillBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600'
  },
  skillMore: {
    backgroundColor: '#e5e7eb',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6
  },
  skillMoreText: {
    color: '#4b5563',
    fontSize: 12,
    fontWeight: '600'
  },
  dateGrid: {
    flexDirection: 'row',
    gap: 8
  },
  dateCell: {
    width: 70,
    height: 50,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb'
  },
  dateCellActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#2563eb'
  },
  dateCellToday: {
    backgroundColor: '#f59e0b',
    borderColor: '#d97706'
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginTop: 24,
    marginBottom: 16
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4
  },
  legendText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600'
  }
});

export default MySchedule;