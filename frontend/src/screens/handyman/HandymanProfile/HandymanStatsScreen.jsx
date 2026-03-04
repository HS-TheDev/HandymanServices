import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  RefreshControl
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { useNavigation } from '@react-navigation/native';
import { BASE_URL } from '../../../config/apiconfig';
const { width } = Dimensions.get('window');
import { LinearGradient } from 'react-native-linear-gradient';

const HandymanStatsScreen = () => {
  const navigation = useNavigation();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [selectedService, setSelectedService] = useState('all');

  useEffect(() => {
    fetchStatistics();
  }, []);

  const fetchStatistics = async () => {
    try {
      setLoading(true);
      const handymanId = await AsyncStorage.getItem('handymanId');
      
      if (!handymanId) {
        setError('Handyman ID not found');
        return;
      }

      
      const response = await axios.get(
        `${BASE_URL}/Profile/statistics/handymanId?handymanId=${handymanId}`
      );
      
      setStats(response.data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch statistics');
      console.error('Error fetching statistics:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchStatistics();
  };

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#3b82f6',
    },
  };

  const getFilteredMonthlyStats = () => {
    if (!stats?.MonthlyStatistics) return [];
    if (selectedMonth === 'all') return stats.MonthlyStatistics;
    return stats.MonthlyStatistics.filter(
      m => `${m.Year}-${m.Month}` === selectedMonth
    );
  };

  const getFilteredSubServiceStats = () => {
    if (!stats?.SubServiceAnalysis) return [];
    if (selectedService === 'all') return stats.SubServiceAnalysis;
    return stats.SubServiceAnalysis.filter(
      s => s.ServiceId.toString() === selectedService
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Loading statistics...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <MaterialCommunityIcons name="alert-circle" size={64} color="#ef4444" />
        <Text style={styles.errorTitle}>Error Loading Statistics</Text>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchStatistics}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!stats) return null;

  const renderOverviewTab = () => {
    const dayOfWeekData = {
      labels: stats.DayOfWeekAnalysis?.map(d => d.DayOfWeek.substring(0, 3)) || [],
      datasets: [{
        data: stats.DayOfWeekAnalysis?.map(d => d.TotalBookingDates) || []
      }]
    };

    const pieData = stats.ServiceCategoryAnalysis?.map((service, index) => ({
      name: service.ServiceName || 'Unknown',
      count: service.TotalTimesProvided,
      color: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'][index % 6],
      legendFontColor: '#374151',
      legendFontSize: 12
    })) || [];

    return (
      <ScrollView
        style={styles.tabContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* KPI Cards */}
        <View style={styles.kpiContainer}>
          <View style={styles.kpiCard}>
            <View style={styles.kpiHeader}>
              <Text style={styles.kpiLabel}>Total Bookings</Text>
              <MaterialCommunityIcons name="briefcase" size={24} color="#3b82f6" />
            </View>
            <Text style={styles.kpiValue}>{stats.OverallStatistics.TotalBookings}</Text>
            <Text style={styles.kpiSubtext}>
              {stats.OverallStatistics.CompletedBookings} completed
            </Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiHeader}>
              <Text style={styles.kpiLabel}>Total Earnings</Text>
              <MaterialCommunityIcons name="currency-usd" size={24} color="#10b981" />
            </View>
            <Text style={styles.kpiValue}>
              ${stats.OverallStatistics.TotalEarnings.toFixed(2)}
            </Text>
            <Text style={styles.kpiSubtext}>From completed bookings</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiHeader}>
              <Text style={styles.kpiLabel}>Service Days</Text>
              <MaterialCommunityIcons name="calendar-check" size={24} color="#8b5cf6" />
            </View>
            <Text style={styles.kpiValue}>
              {stats.OverallStatistics.TotalServiceSessions}
            </Text>
            <Text style={styles.kpiSubtext}>Unique dates worked</Text>
          </View>

          <View style={styles.kpiCard}>
            <View style={styles.kpiHeader}>
              <Text style={styles.kpiLabel}>Ongoing</Text>
              <MaterialCommunityIcons name="trending-up" size={24} color="#f59e0b" />
            </View>
            <Text style={styles.kpiValue}>
              {stats.OverallStatistics.OngoingBookings}
            </Text>
            <Text style={styles.kpiSubtext}>Active bookings</Text>
          </View>
        </View>

        {/* Busiest Days Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Busiest Days</Text>
          <BarChart
            data={dayOfWeekData}
            width={width - 48}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
            showValuesOnTopOfBars
            fromZero
          />
        </View>

        {/* Service Distribution */}
        {pieData.length > 0 && (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Service Distribution</Text>
            <PieChart
              data={pieData}
              width={width - 48}
              height={220}
              chartConfig={chartConfig}
              accessor="count"
              backgroundColor="transparent"
              paddingLeft="15"
              style={styles.chart}
            />
          </View>
        )}
      </ScrollView>
    );
  };

  const renderMonthlyTab = () => {
    const monthlyData = getFilteredMonthlyStats();
    
    const earningsData = {
      labels: monthlyData.slice(-6).map(m => m.MonthName.split(' ')[0].substring(0, 3)),
      datasets: [{
        data: monthlyData.slice(-6).map(m => m.TotalEarnings)
      }]
    };

    return (
      <ScrollView
        style={styles.tabContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Monthly Earnings Trend */}
        {monthlyData.length > 0 && (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Monthly Earnings Trend</Text>
            <LineChart
              data={earningsData}
              width={width - 48}
              height={220}
              chartConfig={{
                ...chartConfig,
                color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
              }}
              style={styles.chart}
              bezier
            />
          </View>
        )}

        {/* Monthly Details */}
        {monthlyData.map((month, idx) => (
          <View key={idx} style={styles.monthCard}>
            <View style={styles.monthHeader}>
              <View>
                <Text style={styles.monthTitle}>{month.MonthName}</Text>
                <Text style={styles.monthSubtext}>
                  {month.TotalBookings} bookings · {month.TotalServiceDays} days
                </Text>
              </View>
              <View style={styles.monthEarnings}>
                <Text style={styles.earningsAmount}>
                  ${month.TotalEarnings.toFixed(2)}
                </Text>
                <Text style={styles.completedText}>
                  {month.CompletedBookings} completed
                </Text>
              </View>
            </View>

            {/* Top Services */}
            {month.ServicesProvided.length > 0 && (
              <View style={styles.topServicesSection}>
                <Text style={styles.sectionLabel}>Top Services</Text>
                {month.ServicesProvided.slice(0, 3).map((service, sIdx) => (
                  <View key={sIdx} style={styles.serviceItem}>
                    <View style={styles.serviceInfo}>
                      <Text style={styles.serviceName}>{service.SubServiceName}</Text>
                      <Text style={styles.categoryName}>{service.ServiceName}</Text>
                    </View>
                    <View style={styles.serviceStats}>
                      <Text style={styles.serviceCount}>{service.TimesProvided}x</Text>
                      <Text style={styles.serviceRevenue}>
                        ${service.TotalRevenue.toFixed(2)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    );
  };

  const renderServicesTab = () => {
    const filteredServices = getFilteredSubServiceStats();

    return (
      <ScrollView
        style={styles.tabContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredServices.map((service, idx) => (
          <View key={idx} style={styles.serviceCard}>
            <View style={styles.serviceCardHeader}>
              <View style={styles.serviceCardInfo}>
                <Text style={styles.serviceCardTitle}>{service.SubServiceName}</Text>
                <Text style={styles.serviceCardCategory}>{service.ServiceName}</Text>
              </View>
              <View style={styles.serviceCardBadge}>
                <Text style={styles.serviceCardCount}>{service.TotalTimesProvided}x</Text>
                <Text style={styles.serviceCardLabel}>provided</Text>
              </View>
            </View>

            <View style={styles.serviceMetrics}>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>Total Revenue</Text>
                <Text style={styles.metricValue}>
                  ${service.TotalRevenue.toFixed(2)}
                </Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>Avg Price</Text>
                <Text style={styles.metricValue}>
                  ${service.AveragePrice.toFixed(2)}
                </Text>
              </View>
            </View>

            <View style={styles.serviceDayInfo}>
              <Text style={styles.dayLabel}>
                Most Common Day:{' '}
                <Text style={styles.dayValue}>{service.MostCommonDay}</Text>
              </Text>
              <View style={styles.dayDistribution}>
                {service.DayDistribution.slice(0, 3).map((day, dIdx) => (
                  <View key={dIdx} style={styles.dayTag}>
                    <Text style={styles.dayTagText}>
                      {day.DayOfWeek}: {day.Count}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    );
  };

  const renderScheduleTab = () => {
    const recentDates = stats.DateWiseBreakdown?.slice(0, 10) || [];

    return (
      <ScrollView
        style={styles.tabContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {recentDates.map((date, idx) => (
          <View key={idx} style={styles.dateCard}>
            <View style={styles.dateHeader}>
              <View>
                <Text style={styles.dateTitle}>{date.Date}</Text>
                <Text style={styles.dateDayOfWeek}>{date.DayOfWeek}</Text>
              </View>
              <View style={styles.dateStats}>
                <Text style={styles.dateEarnings}>
                  ${date.TotalEarnings.toFixed(2)}
                </Text>
                <Text style={styles.dateSubtext}>
                  {date.TotalSlots} slots · {date.UniqueBookings} bookings
                </Text>
              </View>
            </View>

            {/* Slots */}
            <View style={styles.slotsContainer}>
              {date.Slots.map((slot, slotIdx) => (
                <View key={slotIdx} style={styles.slotCard}>
                  <View style={styles.slotHeader}>
                    <View>
                      <Text style={styles.slotTime}>{slot.SlotTime}</Text>
                      <Text style={styles.requestId}>ID: {slot.RequestId}</Text>
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        slot.Status?.toLowerCase() === 'completed' && styles.statusCompleted,
                        slot.Status?.toLowerCase() === 'ongoing' && styles.statusOngoing,
                        slot.Status?.toLowerCase() === 'schedule' && styles.statusSchedule,
                      ]}
                    >
                      <Text style={styles.statusText}>{slot.Status}</Text>
                    </View>
                  </View>

                  <View style={styles.subServicesContainer}>
                    {slot.SubServices.map((subService, sIdx) => (
                      <View key={sIdx} style={styles.subServiceTag}>
                        <Text style={styles.subServiceName}>
                          {subService.SubServiceName}
                        </Text>
                        <Text style={styles.subServicePrice}>
                          ${subService.Price?.toFixed(2)}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header with Gradient */}
      <LinearGradient
        colors={['#4ECAEF', '#1E88E5', '#0D47A1']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Statistics Dashboard</Text>
            <Text style={styles.headerSubtitle}>{stats?.HandymanName || 'Loading...'}</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['overview', 'monthly', 'services', 'schedule'].map(tab => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Tab Content */}
      {activeTab === 'overview' && renderOverviewTab()}
      {activeTab === 'monthly' && renderMonthlyTab()}
      {activeTab === 'services' && renderServicesTab()}
      {activeTab === 'schedule' && renderScheduleTab()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#F5F7FA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '500',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    elevation: 3,
  },
  retryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  headerGradient: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#E3F2FD',
    fontWeight: '500',
  },
  tabsContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginHorizontal: 4,
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: '#E3F2FD',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#78909C',
  },
  activeTabText: {
    color: '#1E88E5',
    fontWeight: '700',
  },
  tabContent: {
    flex: 1,
    padding: 16,
  },
  kpiContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
    gap: 12,
  },
  kpiCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#ffffff',
    padding: 18,
    borderRadius: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  kpiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  kpiLabel: {
    fontSize: 12,
    color: '#78909C',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  kpiValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#263238',
    marginBottom: 6,
  },
  kpiSubtext: {
    fontSize: 12,
    color: '#10b981',
    fontWeight: '600',
  },
  chartCard: {
    backgroundColor: '#ffffff',
    padding: 18,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  chartTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#263238',
    marginBottom: 16,
  },
  chart: {
    borderRadius: 12,
    marginVertical: 8,
  },
  monthCard: {
    backgroundColor: '#ffffff',
    padding: 18,
    borderRadius: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  monthSubtext: {
    fontSize: 12,
    color: '#6b7280',
  },
  monthEarnings: {
    alignItems: 'flex-end',
  },
  earningsAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: 2,
  },
  completedText: {
    fontSize: 11,
    color: '#6b7280',
  },
  topServicesSection: {
    marginTop: 8,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  serviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 2,
  },
  categoryName: {
    fontSize: 12,
    color: '#6b7280',
  },
  serviceStats: {
    alignItems: 'flex-end',
  },
  serviceCount: {
    fontSize: 12,
    color: '#3b82f6',
    fontWeight: '600',
    marginBottom: 2,
  },
  serviceRevenue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#10b981',
  },
  serviceCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  serviceCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  serviceCardInfo: {
    flex: 1,
  },
  serviceCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  serviceCardCategory: {
    fontSize: 12,
    color: '#6b7280',
  },
  serviceCardBadge: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  serviceCardCount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  serviceCardLabel: {
    fontSize: 10,
    color: '#6b7280',
  },
  serviceMetrics: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  metricBox: {
    flex: 1,
    backgroundColor: '#f0fdf4',
    padding: 12,
    borderRadius: 8,
  },
  metricLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10b981',
  },
  serviceDayInfo: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 12,
  },
  dayLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 8,
  },
  dayValue: {
    fontWeight: '600',
    color: '#1f2937',
  },
  dayDistribution: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  dayTag: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  dayTagText: {
    fontSize: 11,
    color: '#374151',
  },
  dateCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  dateTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  dateDayOfWeek: {
    fontSize: 12,
    color: '#6b7280',
  },
  dateStats: {
    alignItems: 'flex-end',
  },
  dateEarnings: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10b981',
    marginBottom: 2,
  },
  dateSubtext: {
    fontSize: 11,
    color: '#6b7280',
  },
  slotsContainer: {
    gap: 12,
  },
  slotCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
    backgroundColor: '#f9fafb',
    padding: 12,
    borderRadius: 8,
  },
  slotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  slotTime: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  requestId: {
    fontSize: 11,
    color: '#6b7280',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#e5e7eb',
  },
  statusCompleted: {
    backgroundColor: '#d1fae5',
  },
  statusOngoing: {
    backgroundColor: '#dbeafe',
  },
  statusSchedule: {
    backgroundColor: '#fef3c7',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#374151',
  },
  subServicesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  subServiceTag: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  subServiceName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1f2937',
    marginBottom: 2,
  },
  subServicePrice: {
    fontSize: 11,
    color: '#6b7280',
  },
});

export default HandymanStatsScreen;