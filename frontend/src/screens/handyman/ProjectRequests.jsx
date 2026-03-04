import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../config/apiconfig';

export default function ProjectRequests() {
  const [handymanId, setHandymanId] = useState('');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [formattedAddresses, setFormattedAddresses] = useState({});
  const [selectedRequest, setSelectedRequest] = useState(null);
  
  // Search and Filter States
  const [searchCustomer, setSearchCustomer] = useState('');
  const [searchService, setSearchService] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');
  const [filterStatus, setFilterStatus] = useState('all');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [showSortModal, setShowSortModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);

  useEffect(() => {
    loadHandymanId();
  }, []);

  const loadHandymanId = async () => {
    try {
      const id = await AsyncStorage.getItem('handymanId');
      console.log('=== PROJECT REQUESTS - LOADED HANDYMAN ID ===');
      console.log('Handyman ID:', id);
      if (id) {
        setHandymanId(id);
      }
    } catch (err) {
      console.error('Error loading handyman ID:', err);
    }
  };

  // Format address from coordinates
  const formatAddress = async (lat, lng) => {
    try {
      console.log(`Fetching address for coordinates: ${lat}, ${lng}`);
      const geoRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const geoData = await geoRes.json();
      console.log('Geocoding response:', geoData);
      
      const addr = geoData.address || {};
      const city = addr.city || addr.town || addr.village || '';
      const area =
        addr.suburb ||
        addr.neighbourhood ||
        addr.hamlet ||
        addr.village ||
        addr.town ||
        addr.county ||
        '';
      const postalCode = addr.postcode || '';

      const formatted = [city, area, postalCode].filter(Boolean).join(', ');
      return formatted || 'Unknown Location';
    } catch (err) {
      console.error('Reverse geocode failed:', err);
      return 'Unknown Location';
    }
  };

  // Fetch and format addresses for all requests
  useEffect(() => {
    const fetchAllAddresses = async () => {
      const newAddresses = {};
      
      for (const request of requests) {
        if (request.Location?.Latitude && request.Location?.Longitude && !formattedAddresses[request.RequestId]) {
          const formatted = await formatAddress(request.Location.Latitude, request.Location.Longitude);
          newAddresses[request.RequestId] = formatted;
        }
      }
      
      if (Object.keys(newAddresses).length > 0) {
        setFormattedAddresses(prev => ({ ...prev, ...newAddresses }));
      }
    };

    if (requests.length > 0) {
      fetchAllAddresses();
    }
  }, [requests]);

  useEffect(() => {
    if (handymanId) {
      fetchProjectRequests();
    }
  }, [handymanId]);

  const fetchProjectRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('=== FETCHING PROJECT REQUESTS ===');
      console.log('API URL:', `${BASE_URL}/ProjectApi/GetHandymanProjectRequests/${handymanId}`);
      
      const response = await axios.get(
        `${BASE_URL}/ProjectApi/GetHandymanProjectRequests/${handymanId}`
      );
      
      console.log('API Response Status:', response.status);
      console.log('API Response Data:', JSON.stringify(response.data, null, 2));
      
      setRequests(response.data);
      console.log('Total requests loaded:', response.data.length);
    } catch (err) {
      console.error('=== ERROR FETCHING PROJECT REQUESTS ===');
      console.error('Error:', err);
      console.error('Error Response:', err.response?.data);
      setError(err.message);
      Alert.alert('Error', 'Failed to fetch project requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requestId) => {
    Alert.alert(
      'Confirm Accept',
      'Are you sure you want to accept this project request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: async () => {
            setProcessingId(requestId);
            try {
              console.log('=== ACCEPTING PROJECT REQUEST ===');
              console.log('Request ID:', requestId);
              console.log('API URL:', `${BASE_URL}/ProjectApi/AcceptProjectRequest/${requestId}`);
              
              const response = await axios.post(
                `${BASE_URL}/ProjectApi/AcceptProjectRequest/${requestId}`
              );

              console.log('Accept Response Status:', response.status);
              console.log('Accept Response Data:', response.data);

              Alert.alert('Success', response.data.Message || 'Project request accepted successfully!');
              await fetchProjectRequests();
            } catch (err) {
              console.error('=== ERROR ACCEPTING REQUEST ===');
              console.error('Error:', err);
              console.error('Error Response:', err.response?.data);
              Alert.alert('Error', err.response?.data?.Message || 'Failed to accept project request');
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const handleReject = async (requestId) => {
    Alert.alert(
      'Confirm Reject',
      'Are you sure you want to reject this project request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            setProcessingId(requestId);
            try {
              console.log('=== REJECTING PROJECT REQUEST ===');
              console.log('Request ID:', requestId);
              console.log('API URL:', `${BASE_URL}/ProjectApi/RejectProjectRequest/${requestId}`);
              
              const response = await axios.post(
                `${BASE_URL}/ProjectApi/RejectProjectRequest/${requestId}`
              );

              console.log('Reject Response Status:', response.status);
              console.log('Reject Response Data:', response.data);

              Alert.alert('Success', response.data.Message || 'Project request rejected successfully!');
              await fetchProjectRequests();
            } catch (err) {
              console.error('=== ERROR REJECTING REQUEST ===');
              console.error('Error:', err);
              console.error('Error Response:', err.response?.data);
              Alert.alert('Error', err.response?.data?.Message || 'Failed to reject project request');
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const clearAllFilters = () => {
    setSearchCustomer('');
    setSearchService('');
    setSortBy('date-desc');
    setFilterStatus('all');
    setPriceRange({ min: '', max: '' });
  };

  // Filter and Sort Logic
  const getFilteredAndSortedRequests = () => {
    let filtered = [...requests];

    // Filter by customer name
    if (searchCustomer.trim()) {
      filtered = filtered.filter(req => 
        req.Customer.Name.toLowerCase().includes(searchCustomer.toLowerCase())
      );
    }

    // Filter by service name
    if (searchService.trim()) {
      filtered = filtered.filter(req =>
        req.SubServices.some(service =>
          service.Name.toLowerCase().includes(searchService.toLowerCase())
        )
      );
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(req => 
        req.Status.toLowerCase() === filterStatus.toLowerCase()
      );
    }

    // Filter by price range
    if (priceRange.min !== '') {
      filtered = filtered.filter(req => 
        req.TotalEstimatedCost >= parseFloat(priceRange.min)
      );
    }
    if (priceRange.max !== '') {
      filtered = filtered.filter(req => 
        req.TotalEstimatedCost <= parseFloat(priceRange.max)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return new Date(b.RequestTime) - new Date(a.RequestTime);
        case 'date-asc':
          return new Date(a.RequestTime) - new Date(b.RequestTime);
        case 'price-desc':
          return b.TotalEstimatedCost - a.TotalEstimatedCost;
        case 'price-asc':
          return a.TotalEstimatedCost - b.TotalEstimatedCost;
        case 'name-asc':
          return a.Customer.Name.localeCompare(b.Customer.Name);
        case 'name-desc':
          return b.Customer.Name.localeCompare(a.Customer.Name);
        default:
          return 0;
      }
    });

    return filtered;
  };

  const filteredRequests = getFilteredAndSortedRequests();
  const activeFiltersCount = [
    searchCustomer,
    searchService,
    filterStatus !== 'all',
    priceRange.min,
    priceRange.max,
    sortBy !== 'date-desc'
  ].filter(Boolean).length;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Loading project requests...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <MaterialCommunityIcons name="alert-circle" size={64} color="#EF4444" />
        <Text style={styles.errorTitle}>Error</Text>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  const sortOptions = [
    { value: 'date-desc', label: 'Newest First' },
    { value: 'date-asc', label: 'Oldest First' },
    { value: 'price-desc', label: 'Highest Price' },
    { value: 'price-asc', label: 'Lowest Price' },
    { value: 'name-asc', label: 'Customer A-Z' },
    { value: 'name-desc', label: 'Customer Z-A' },
  ];

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'accepted', label: 'Accepted' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'completed', label: 'Completed' },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <MaterialCommunityIcons name="file-document-multiple" size={32} color="#3B82F6" />
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Project Requests</Text>
            <Text style={styles.headerSubtitle}>Manage incoming requests</Text>
          </View>
        </View>
        <View style={styles.headerBadge}>
          <MaterialCommunityIcons name="clock-outline" size={16} color="#3B82F6" />
          <Text style={styles.headerBadgeText}>{requests.length} Total</Text>
        </View>
      </View>

      {/* Search and Filter Controls */}
      <View style={styles.controlsSection}>
        {/* Search Inputs */}
        <View style={styles.searchContainer}>
          <MaterialCommunityIcons name="magnify" size={20} color="#6B7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by customer name..."
            value={searchCustomer}
            onChangeText={setSearchCustomer}
            placeholderTextColor="#9CA3AF"
          />
          {searchCustomer !== '' && (
            <TouchableOpacity onPress={() => setSearchCustomer('')}>
              <MaterialCommunityIcons name="close" size={20} color="#6B7280" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.searchContainer}>
          <MaterialCommunityIcons name="magnify" size={20} color="#6B7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by service name..."
            value={searchService}
            onChangeText={setSearchService}
            placeholderTextColor="#9CA3AF"
          />
          {searchService !== '' && (
            <TouchableOpacity onPress={() => setSearchService('')}>
              <MaterialCommunityIcons name="close" size={20} color="#6B7280" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Buttons */}
        <View style={styles.filterButtonsRow}>
          <TouchableOpacity
            style={[styles.filterToggleBtn, showFilters && styles.filterToggleBtnActive]}
            onPress={() => setShowFilters(!showFilters)}
          >
            <MaterialCommunityIcons name="filter-variant" size={18} color="#FFF" />
            <Text style={styles.filterToggleText}>Filters</Text>
            {activeFiltersCount > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sortBtn}
            onPress={() => setShowSortModal(true)}
          >
            <MaterialCommunityIcons name="sort" size={18} color="#3B82F6" />
            <Text style={styles.sortBtnText}>Sort</Text>
          </TouchableOpacity>
        </View>

        {/* Filter Panel */}
        {showFilters && (
          <View style={styles.filterPanel}>
            <TouchableOpacity
              style={styles.filterRow}
              onPress={() => setShowStatusModal(true)}
            >
              <Text style={styles.filterLabel}>Status</Text>
              <Text style={styles.filterValue}>
                {statusOptions.find(s => s.value === filterStatus)?.label}
              </Text>
              <MaterialCommunityIcons name="chevron-right" size={20} color="#6B7280" />
            </TouchableOpacity>

            <View style={styles.priceRangeContainer}>
              <Text style={styles.filterLabel}>Price Range (₨)</Text>
              <View style={styles.priceInputRow}>
                <TextInput
                  style={styles.priceInput}
                  placeholder="Min"
                  keyboardType="numeric"
                  value={priceRange.min}
                  onChangeText={(text) => setPriceRange({ ...priceRange, min: text })}
                  placeholderTextColor="#9CA3AF"
                />
                <Text style={styles.priceRangeSeparator}>-</Text>
                <TextInput
                  style={styles.priceInput}
                  placeholder="Max"
                  keyboardType="numeric"
                  value={priceRange.max}
                  onChangeText={(text) => setPriceRange({ ...priceRange, max: text })}
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            {activeFiltersCount > 0 && (
              <TouchableOpacity style={styles.clearFiltersBtn} onPress={clearAllFilters}>
                <MaterialCommunityIcons name="close" size={16} color="#EF4444" />
                <Text style={styles.clearFiltersText}>Clear All Filters</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Results Info */}
        <View style={styles.resultsInfo}>
          <Text style={styles.resultsText}>
            Showing <Text style={styles.resultsBold}>{filteredRequests.length}</Text> of{' '}
            <Text style={styles.resultsBold}>{requests.length}</Text> requests
          </Text>
        </View>
      </View>

      {/* Requests List */}
      <ScrollView style={styles.scrollView}>
        {filteredRequests.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>{requests.length === 0 ? '📭' : '🔍'}</Text>
            <Text style={styles.emptyTitle}>
              {requests.length === 0 ? 'No Project Requests' : 'No Matching Requests'}
            </Text>
            <Text style={styles.emptyText}>
              {requests.length === 0
                ? "You don't have any pending project requests"
                : 'Try adjusting your search or filters'}
            </Text>
            {requests.length > 0 && (
              <TouchableOpacity style={styles.clearFiltersMainBtn} onPress={clearAllFilters}>
                <Text style={styles.clearFiltersMainText}>Clear All Filters</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filteredRequests.map((request) => (
            <View key={request.RequestId} style={styles.requestCard}>
              {/* Card Header */}
              <View style={styles.cardHeader}>
                <View style={styles.requestIdContainer}>
                  <Text style={styles.requestIdLabel}>Request</Text>
                  <Text style={styles.requestIdValue}>#{request.RequestId}</Text>
                </View>
                <View style={styles.headerBadges}>
                  <View style={styles.projectBadge}>
                    <MaterialCommunityIcons name="briefcase" size={12} color="#FFF" />
                    <Text style={styles.projectBadgeText}>Project</Text>
                  </View>
                  {request.isUrgent && (
                    <View style={styles.urgentBadge}>
                      <MaterialCommunityIcons name="alert" size={12} color="#FFF" />
                      <Text style={styles.urgentBadgeText}>Urgent</Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Customer Section */}
              <View style={styles.cardSection}>
                <View style={styles.sectionTitle}>
                  <MaterialCommunityIcons name="account" size={18} color="#3B82F6" />
                  <Text style={styles.sectionTitleText}>Customer</Text>
                </View>
                <View style={styles.customerInfo}>
                  <View style={styles.customerAvatar}>
                    <Text style={styles.customerAvatarText}>
                      {request.Customer.Name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.customerDetails}>
                    <Text style={styles.customerName}>{request.Customer.Name}</Text>
                    <View style={styles.infoRow}>
                      <MaterialCommunityIcons name="phone" size={14} color="#6B7280" />
                      <Text style={styles.infoText}>{request.Customer.Phone || 'Not provided'}</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Location Section */}
              {request.Location?.Latitude && request.Location?.Longitude && (
                <View style={styles.cardSection}>
                  <View style={styles.sectionTitle}>
                    <MaterialCommunityIcons name="map-marker" size={18} color="#3B82F6" />
                    <Text style={styles.sectionTitleText}>Location</Text>
                  </View>
                  <Text style={styles.locationText}>
                    {formattedAddresses[request.RequestId] || 'Loading...'}
                  </Text>
                </View>
              )}

              {/* Schedule Section */}
              {request.VisitingDate && (
                <View style={styles.cardSection}>
                  <View style={styles.sectionTitle}>
                    <MaterialCommunityIcons name="calendar" size={18} color="#3B82F6" />
                    <Text style={styles.sectionTitleText}>Schedule</Text>
                  </View>
                  <Text style={styles.visitDate}>{request.VisitingDate}</Text>
                  <View style={styles.timeSlots}>
                    {request.VisitingSlots.slice(0, 2).map((slot) => (
                      <View key={slot.SlotId} style={styles.timeSlot}>
                        <Text style={styles.timeSlotText}>{slot.SlotLabel}</Text>
                      </View>
                    ))}
                    {request.VisitingSlots.length > 2 && (
                      <View style={styles.moreSlots}>
                        <Text style={styles.moreSlotsText}>+{request.VisitingSlots.length - 2}</Text>
                      </View>
                    )}
                  </View>
                </View>
              )}

              {/* Services Section */}
              <View style={styles.cardSection}>
                <View style={styles.sectionTitle}>
                  <MaterialCommunityIcons name="wrench" size={18} color="#3B82F6" />
                  <Text style={styles.sectionTitleText}>Services</Text>
                </View>
                {request.SubServices.slice(0, 2).map((service) => (
                  <View key={service.SubServiceId} style={styles.serviceItem}>
                    <Text style={styles.serviceName}>{service.Name}</Text>
                    <Text style={styles.servicePrice}>₨{service.Price?.toFixed(0)}</Text>
                  </View>
                ))}
                {request.SubServices.length > 2 && (
                  <Text style={styles.moreServices}>+{request.SubServices.length - 2} more</Text>
                )}
              </View>

              {/* Footer */}
              <View style={styles.cardFooter}>
                <View style={styles.totalCost}>
                  <Text style={styles.totalLabel}>Total</Text>
                  <Text style={styles.totalValue}>₨{request.TotalEstimatedCost.toFixed(0)}</Text>
                </View>
                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={styles.acceptBtn}
                    onPress={() => handleAccept(request.RequestId)}
                    disabled={processingId === request.RequestId}
                  >
                    <MaterialCommunityIcons name="check-circle" size={16} color="#FFF" />
                    <Text style={styles.btnText}>Accept</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.rejectBtn}
                    onPress={() => handleReject(request.RequestId)}
                    disabled={processingId === request.RequestId}
                  >
                    <MaterialCommunityIcons name="close-circle" size={16} color="#FFF" />
                    <Text style={styles.btnText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Sort Modal */}
      <Modal
        visible={showSortModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowSortModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Sort By</Text>
              <TouchableOpacity onPress={() => setShowSortModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#1F2937" />
              </TouchableOpacity>
            </View>
            {sortOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.modalOption,
                  sortBy === option.value && styles.modalOptionActive,
                ]}
                onPress={() => {
                  setSortBy(option.value);
                  setShowSortModal(false);
                }}
              >
                <Text
                  style={[
                    styles.modalOptionText,
                    sortBy === option.value && styles.modalOptionTextActive,
                  ]}
                >
                  {option.label}
                </Text>
                {sortBy === option.value && (
                  <MaterialCommunityIcons name="check" size={20} color="#3B82F6" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Status Modal */}
      <Modal
        visible={showStatusModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowStatusModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter by Status</Text>
              <TouchableOpacity onPress={() => setShowStatusModal(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#1F2937" />
              </TouchableOpacity>
            </View>
            {statusOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.modalOption,
                  filterStatus === option.value && styles.modalOptionActive,
                ]}
                onPress={() => {
                  setFilterStatus(option.value);
                  setShowStatusModal(false);
                }}
              >
                <Text
                  style={[
                    styles.modalOptionText,
                    filterStatus === option.value && styles.modalOptionTextActive,
                  ]}
                >
                  {option.label}
                </Text>
                {filterStatus === option.value && (
                  <MaterialCommunityIcons name="check" size={20} color="#3B82F6" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F9FAFB',
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerText: {
    marginLeft: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 2,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  headerBadgeText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  controlsSection: {
    backgroundColor: '#FFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1F2937',
  },
  filterButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  filterToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
  },
  filterToggleBtnActive: {
    backgroundColor: '#2563EB',
  },
  filterToggleText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  filterBadge: {
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  filterBadgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  sortBtnText: {
    color: '#3B82F6',
    fontSize: 15,
    fontWeight: '600',
  },
  filterPanel: {
    marginTop: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 16,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  filterValue: {
    flex: 1,
    textAlign: 'right',
    marginRight: 8,
    fontSize: 15,
    color: '#6B7280',
  },
  priceRangeContainer: {
    paddingVertical: 12,
  },
  priceInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 12,
  },
  priceInput: {
    flex: 1,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 15,
    color: '#1F2937',
  },
  priceRangeSeparator: {
    fontSize: 16,
    color: '#6B7280',
  },
  clearFiltersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 12,
    gap: 6,
  },
  clearFiltersText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '600',
  },
  resultsInfo: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  resultsText: {
    fontSize: 14,
    color: '#6B7280',
  },
  resultsBold: {
    fontWeight: '700',
    color: '#1F2937',
  },
  scrollView: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 60,
  },
  emptyIcon: {
    fontSize: 64,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 15,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  clearFiltersMainBtn: {
    backgroundColor: '#3B82F6',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginTop: 20,
  },
  clearFiltersMainText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  requestCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  requestIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  requestIdLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  requestIdValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#3B82F6',
  },
  headerBadges: {
    flexDirection: 'row',
    gap: 6,
  },
  projectBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    gap: 4,
  },
  projectBadgeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '600',
  },
  urgentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    gap: 4,
  },
  urgentBadgeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '600',
  },
  cardSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  sectionTitleText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  customerAvatarText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '700',
  },
  customerDetails: {
    marginLeft: 12,
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#6B7280',
  },
  locationText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  visitDate: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  timeSlots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  timeSlot: {
    backgroundColor: '#DBEAFE',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  timeSlotText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E40AF',
  },
  moreSlots: {
    backgroundColor: '#E5E7EB',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  moreSlotsText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  serviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  serviceName: {
    fontSize: 14,
    color: '#1F2937',
    flex: 1,
  },
  servicePrice: {
    fontSize: 15,
    fontWeight: '600',
    color: '#059669',
  },
  moreServices: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 4,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 16,
    marginTop: 8,
  },
  totalCost: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6B7280',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#059669',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  acceptBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
  },
  rejectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
  },
  btnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 34,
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
    fontWeight: '700',
    color: '#1F2937',
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalOptionActive: {
    backgroundColor: '#EFF6FF',
  },
  modalOptionText: {
    fontSize: 16,
    color: '#1F2937',
  },
  modalOptionTextActive: {
    fontWeight: '600',
    color: '#3B82F6',
  },
});