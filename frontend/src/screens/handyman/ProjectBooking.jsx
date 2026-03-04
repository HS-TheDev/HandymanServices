import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, ActivityIndicator, Modal, TextInput, Alert } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { BASE_URL } from '../../config/apiconfig';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const defaultUserImage = require('../../../assets/images/default_avatar.png');

export default function ProjectBooking() {
  const navigation = useNavigation();
  const [bookings, setBookings] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [dayFilter, setDayFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(true);
  const [sortOrder, setSortOrder] = useState('newest');
  const [isHoursModalOpen, setIsHoursModalOpen] = useState(false);
  const [selectedVisitBooking, setSelectedVisitBooking] = useState(null);
  const [hoursInput, setHoursInput] = useState('');
  const [processingId, setProcessingId] = useState(null);

  const geocodingCache = useRef({});
  const geocodingAttempts = useRef({});
  const activeGeocodingRequests = useRef(new Map());

  const statusOptions = ['All', 'visit scheduled', 'visitongoing', 'customerwait'];
  const dayOptions = ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const sortOptions = [
    { value: 'newest', label: 'Newest First', icon: '🆕' },
    { value: 'oldest', label: 'Oldest First', icon: '⏳' }
  ];

  const [handymanId, setHandymanId] = useState(null);

  useEffect(() => {
    loadHandymanId();
  }, []);

  const loadHandymanId = async () => {
    try {
      const id = await AsyncStorage.getItem('handymanId');
      setHandymanId(id);
    } catch (error) {
      console.error('Error loading handymanId:', error);
    }
  };

  const getGeocodingData = useCallback(async (location) => {
    if (!location || !location.includes(',')) {
      return { city: '', area: '', postalCode: '' };
    }
    if (geocodingCache.current[location]) {
      return geocodingCache.current[location];
    }
    if (!isOnline) {
      return { city: '', area: '', postalCode: '' };
    }
    if (geocodingAttempts.current[location] >= 3) {
      return { city: '', area: '', postalCode: '' };
    }
    if (activeGeocodingRequests.current.has(location)) {
      try {
        return await activeGeocodingRequests.current.get(location);
      } catch (err) {
        return { city: '', area: '', postalCode: '' };
      }
    }
    const [lat, lon] = location.split(',').map(x => x.trim());
    const geocodingPromise = (async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);
        const geoRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
          { 
            signal: controller.signal,
            headers: {
              'User-Agent': 'HandymanBookingApp/1.0'
            }
          }
        );
        clearTimeout(timeoutId);
        if (!geoRes.ok) {
          throw new Error(`Geocoding request failed with status ${geoRes.status}`);
        }
        const geoData = await geoRes.json();
        const addr = geoData.address || {};
        const result = {
          city: addr.city || addr.town || addr.village || '',
          area: addr.suburb || addr.neighbourhood || addr.hamlet || addr.village || addr.town || addr.county || '',
          postalCode: addr.postcode || ''
        };
        geocodingCache.current[location] = result;
        geocodingAttempts.current[location] = 0;
        return result;
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.warn('Reverse geocode failed:', err.message);
        }
        geocodingAttempts.current[location] = (geocodingAttempts.current[location] || 0) + 1;
        return { city: '', area: '', postalCode: '' };
      } finally {
        activeGeocodingRequests.current.delete(location);
      }
    })();
    activeGeocodingRequests.current.set(location, geocodingPromise);
    return geocodingPromise;
  }, [isOnline]);

  const processProjectBookingData = useCallback((data) => {
    return data.map(b => {
      let userImageUrl = null;
      if (b.Customer.img && b.Customer.imageContentType) {
        userImageUrl = `data:${b.Customer.imageContentType};base64,${b.Customer.img}`;
      } else if (b.Customer.imagePath) {
        userImageUrl = `${BASE_URL}/${b.Customer.imagePath}`;
      }
      const rawLocation = b.Location ? `${b.Location.Latitude},${b.Location.Longitude}` : null;
      return {
        id: b.RequestId,
        status: b.Status.toLowerCase(),
        servicename: b.SubServices.length > 0 ? b.SubServices[0].Name : 'Project Service',
        services: b.SubServices.map(s => ({
          serviceName: s.Name,
          subService: s.Name,
          price: 0
        })),
        date: b.VisitingDate || b.RequestTime,
        time: b.VisitingSlots && b.VisitingSlots.length > 0 ? b.VisitingSlots.map(s => s.SlotLabel).join(', ') : '',
        location: 'Loading...',
        rawLocation: rawLocation,
        customer: {
          id: b.Customer.CustomerId || b.Customer.Id,
          name: b.Customer.Name,
          img: userImageUrl,
          phone: b.Customer.Phone || "Not provided"
        },
        totalCost: b.TotalEstimatedCost || 0,
        visitingDate: b.VisitingDate,
        visitingSlots: b.VisitingSlots || [],
        isGeocoded: false,
        createdAt: b.RequestTime || b.VisitingDate
      };
    });
  }, []);

  const geocodeBookingsInBackground = useCallback(async (bookingsToGeocode) => {
    const batchSize = 2;
    for (let i = 0; i < bookingsToGeocode.length; i += batchSize) {
      const batch = bookingsToGeocode.slice(i, i + batchSize);
      await Promise.all(batch.map(async (booking) => {
        if (booking.isGeocoded || !booking.rawLocation || !booking.rawLocation.includes(',')) {
          return;
        }
        const { city, area, postalCode } = await getGeocodingData(booking.rawLocation);
        let locationString = `${city}, ${area}, ${postalCode}`.replace(/^,\s|\s,\s$|,\s,/g, ', ').trim();
        if (!locationString || locationString === ', ,') {
          locationString = booking.rawLocation || 'Location not available';
        }
        setBookings(prev => 
          prev.map(b => 
            b.id === booking.id 
              ? { ...b, location: locationString, isGeocoded: true }
              : b
          )
        );
      }));
      if (i + batchSize < bookingsToGeocode.length) {
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    }
  }, [getGeocodingData]);

  const fetchProjectBookings = useCallback(async () => {
    if (!handymanId) return;
    try {
      setIsLoading(true);
      const response = await axios.get(`${BASE_URL}/ProjectApi/GetHandymanProjectBooking/${handymanId}`);
      const processedBookings = processProjectBookingData(response.data);
      setBookings(processedBookings);
      setIsLoading(false);
      if (isOnline) {
        geocodeBookingsInBackground(processedBookings);
      }
    } catch (err) {
      console.error('Failed to fetch project bookings:', err);
      setIsLoading(false);
    }
  }, [handymanId, processProjectBookingData, geocodeBookingsInBackground, isOnline]);

  useEffect(() => {
    if (handymanId) {
      fetchProjectBookings();
      const interval = setInterval(fetchProjectBookings, 30000);
      return () => clearInterval(interval);
    }
  }, [fetchProjectBookings, handymanId]);

  const filteredBookings = useMemo(() => {
    let filtered = bookings.filter(booking => {
      const isProjectVisitStatus = booking.status === 'visit scheduled' || booking.status === 'visitongoing' || booking.status === 'customerwait';
      if (!isProjectVisitStatus) return false;
      const matchesStatus = statusFilter === 'All' || booking.status === statusFilter;
      const bookingDate = new Date(booking.date);
      const bookingDay = bookingDate.toLocaleDateString('en-US', { weekday: 'long' });
      const matchesDay = dayFilter === 'All' || bookingDay === dayFilter;
      const matchesSearch = searchQuery === '' || 
        booking.customer.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesDay && matchesSearch;
    });
    const sorted = [...filtered].sort((a, b) => {
      const dateA = new Date(a.createdAt || a.date);
      const dateB = new Date(b.createdAt || b.date);
      if (sortOrder === 'newest') {
        return dateB - dateA;
      } else {
        return dateA - dateB;
      }
    });
    return sorted;
  }, [statusFilter, dayFilter, searchQuery, bookings, sortOrder]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (statusFilter !== 'All') count++;
    if (dayFilter !== 'All') count++;
    if (searchQuery !== '') count++;
    return count;
  }, [statusFilter, dayFilter, searchQuery]);

  const stats = useMemo(() => {
    const totalBookings = bookings.length;
    const visitScheduled = bookings.filter(b => b.status === 'visit scheduled').length;
    const visitOngoing = bookings.filter(b => b.status === 'visitongoing').length;
    const completed = bookings.filter(b => b.status === 'completed').length;
    const customerWait = bookings.filter(b => b.status === 'customerwait').length;
    return { totalBookings, visitScheduled, visitOngoing, completed, customerWait };
  }, [bookings]);

  const clearAllFilters = () => {
    setStatusFilter('All');
    setDayFilter('All');
    setSearchQuery('');
  };

  const handleViewRegularBookings = () => {
    navigation.navigate('HandymanBookings');
  };

  const handleStartVisit = async (requestId) => {
    Alert.alert(
      "Start Visit",
      "Are you sure you want to start this visit?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Start",
          onPress: async () => {
            setProcessingId(requestId);
            try {
              const response = await axios.post(`${BASE_URL}/ProjectApi/StartProjectVisit/${requestId}`);
              if (response.status === 200) {
                Alert.alert("Success", response.data.message || "Visit started successfully!");
                await fetchProjectBookings();
              } else {
                Alert.alert("Error", response.data.message || "Failed to start visit");
              }
            } catch (err) {
              console.error("Error starting visit:", err);
              Alert.alert("Error", "An error occurred while starting the visit");
            } finally {
              setProcessingId(null);
            }
          }
        }
      ]
    );
  };

  const handleFinishVisit = async (requestId) => {
    Alert.alert(
      "Finish Visit",
      "Are you sure you want to finish this visit?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Finish",
          onPress: async () => {
            setProcessingId(requestId);
            try {
              const response = await axios.post(`${BASE_URL}/Booking/Finish`, { id: requestId });
              if (response.status === 200) {
                Alert.alert("Success", response.data.message || "Visit finished successfully!");
                await fetchProjectBookings();
              } else {
                Alert.alert("Error", response.data.message || "Failed to finish visit");
              }
            } catch (err) {
              console.error("Error finishing visit:", err);
              Alert.alert("Error", "An error occurred while finishing the visit");
            } finally {
              setProcessingId(null);
            }
          }
        }
      ]
    );
  };

  const handleCancel = async (reqId) => {
    Alert.alert(
      "Cancel Booking",
      "Are you sure you want to cancel this booking?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes",
          onPress: async () => {
            try {
              setBookings((prev) => prev.filter((b) => b.id !== reqId));
              const response = await axios.delete(`${BASE_URL}/RequestApi/DeleteBooking/${reqId}`);
              console.log(response.data.message);
              await fetchProjectBookings();
            } catch (err) {
              console.error("Error deleting request:", err);
              Alert.alert("Error", "Failed to cancel the booking. Please try again.");
              await fetchProjectBookings();
            }
          }
        }
      ]
    );
  };

  const openHoursModal = (booking) => {
    setSelectedVisitBooking(booking);
    setHoursInput('');
    setIsHoursModalOpen(true);
  };

  const closeHoursModal = () => {
    setIsHoursModalOpen(false);
    setTimeout(() => {
      setSelectedVisitBooking(null);
      setHoursInput('');
    }, 200);
  };

  const handleRequestHours = async () => {
    if (!hoursInput || parseFloat(hoursInput) <= 0) {
      Alert.alert("Invalid Input", "Please enter a valid number of hours");
      return;
    }
    setProcessingId(selectedVisitBooking.id);
    try {
      const response = await axios.post(`${BASE_URL}/ProjectApi/SubmitHours`, {
        requestId: selectedVisitBooking.id,
        hours: parseFloat(hoursInput)
      });
      if (response.status === 200) {
        Alert.alert("Success", response.data.message || `Hours submitted successfully! (${hoursInput} hours)`);
        closeHoursModal();
        await fetchProjectBookings();
      } else {
        Alert.alert("Error", response.data.message || "Failed to submit hours");
      }
    } catch (err) {
      console.error("Error submitting hours:", err);
      Alert.alert("Error", "An error occurred while submitting hours");
    } finally {
      setProcessingId(null);
    }
  };

  const openDetailsModal = (booking) => {
    setSelectedBooking(booking);
    setIsModalOpen(true);
  };

  const closeDetailsModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedBooking(null), 200);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'visitongoing': return '🔄';
      case 'visit scheduled': return '📅';
      case 'customerwait': return '⏰';
      case 'ongoing': return '⚡';
      case 'scheduled': return '⏳';
      case 'completed': return '✅';
      case 'cancelled': return '❌';
      default: return '📋';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'visitongoing': return '#F9A825';
      case 'visit scheduled': return '#3498DB';
      case 'customerwait': return '#FF9800';
      case 'ongoing': return '#F9A825';
      case 'scheduled': return '#3498DB';
      case 'completed': return '#2ECC71';
      case 'cancelled': return '#E53935';
      default: return '#9E9E9E';
    }
  };

  const getStatusDisplayText = (status) => {
    if (status === 'customerwait') {
      return 'Waiting Response';
    }
    return status;
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#27B0F7" />
        <Text style={styles.loadingText}>Loading project bookings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.headerLeft}>
          <MaterialCommunityIcons name="calendar-check" size={28} color="#27B0F7" />
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Project Bookings</Text>
            <Text style={styles.headerSubtitle}>Manage your project visits</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.viewRegularBtn} onPress={handleViewRegularBookings}>
            <Text style={styles.projectIcon}>📋</Text>
            <Text style={styles.viewRegularText}>Regular</Text>
          </TouchableOpacity>
          <View style={styles.totalBadge}>
            <MaterialCommunityIcons name="calendar-check" size={16} color="#27B0F7" />
            <Text style={styles.totalText}>{stats.totalBookings}</Text>
          </View>
        </View>
      </View>

      <View style={styles.filterSection}>
        <View style={styles.filterHeader}>
          <TouchableOpacity
            style={[styles.filterToggleBtn,showFilters && styles.filterToggleBtnActive]}
            onPress={() => setShowFilters(!showFilters)}
          >
            <MaterialCommunityIcons name="filter-variant" size={18} color="#FFFFFF" />
            <Text style={styles.filterToggleText}>Filters</Text>
            {activeFiltersCount > 0 && (
              <View style={styles.filterCount}>
                <Text style={styles.filterCountText}>{activeFiltersCount}</Text>
              </View>
            )}
          </TouchableOpacity>
          {activeFiltersCount > 0 && (
            <TouchableOpacity style={styles.clearFiltersBtn} onPress={clearAllFilters}>
              <MaterialCommunityIcons name="close" size={16} color="#E53935" />
              <Text style={styles.clearFiltersText}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.searchBarContainer}>
          <View style={styles.searchInputWrapper}>
            <MaterialCommunityIcons name="magnify" size={18} color="#6B7280" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by customer name..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery !== '' && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <MaterialCommunityIcons name="close" size={18} color="#6B7280" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.sortBarContainer}>
          <View style={styles.sortLabel}>
            <Text style={styles.sortIcon}>🔄</Text>
            <Text style={styles.sortLabelText}>Sort By:</Text>
          </View>
          <View style={styles.sortOptions}>
            {sortOptions.map(option => (
              <TouchableOpacity
                key={option.value}
                style={[styles.sortBtn,sortOrder === option.value && styles.sortBtnActive]}
                onPress={() => setSortOrder(option.value)}
              >
                <Text style={styles.sortOptionIcon}>{option.icon}</Text>
                <Text style={styles.sortBtnText}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {showFilters && (
          <View style={styles.filterContent}>
            <View style={styles.filterGroup}>
              <Text style={styles.filterTitle}>Status</Text>
              <View style={styles.filterOptions}>
                {statusOptions.map(status => (
                  <TouchableOpacity
                    key={status}
                    style={[styles.filterBtn,statusFilter === status && styles.filterBtnActive]}
                    onPress={() => setStatusFilter(status)}
                  >
                    <Text style={styles.filterIcon}>{getStatusIcon(status)}</Text>
                    <Text style={styles.filterBtnText}>{getStatusDisplayText(status)}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.filterGroup}>
              <Text style={styles.filterTitle}>Day of Week</Text>
              <View style={styles.filterOptions}>
                {dayOptions.map(day => (
                  <TouchableOpacity
                    key={day}
                    style={[styles.filterBtn,styles.dayBtn,dayFilter === day && styles.filterBtnActive]}
                    onPress={() => setDayFilter(day)}
                  >
                    <Text style={styles.filterBtnText}>{day}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}
      </View>

      {activeFiltersCount > 0 && (
        <View style={styles.resultsSummary}>
          <Text style={styles.resultsSummaryText}>
            Showing <Text style={styles.resultsBold}>{filteredBookings.length}</Text> of <Text style={styles.resultsBold}>{bookings.length}</Text> bookings
            {statusFilter !== 'All' && <Text> • Status: <Text style={styles.resultsBold}>{getStatusDisplayText(statusFilter)}</Text></Text>}
            {dayFilter !== 'All' && <Text> • Day: <Text style={styles.resultsBold}>{dayFilter}</Text></Text>}
            {searchQuery && <Text> • Search: <Text style={styles.resultsBold}>{searchQuery}</Text></Text>}
          </Text>
        </View>
      )}

      <ScrollView style={styles.scrollView}>
        {filteredBookings.length === 0 ? (
          <View style={styles.noResults}>
            <Text style={styles.noResultsIcon}>😔</Text>
            <Text style={styles.noResultsTitle}>No project bookings found</Text>
            <Text style={styles.noResultsText}>Try adjusting your filters</Text>
            {activeFiltersCount > 0 && (
              <TouchableOpacity style={styles.clearFiltersMainBtn} onPress={clearAllFilters}>
                <Text style={styles.clearFiltersMainText}>Clear all filters</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filteredBookings.map((booking) => (
            <View style={styles.bookingCard} key={booking.id}>
              <View style={styles.bookingHeaderSection}>
                <View style={styles.bookingServiceTags}>
                  {booking.services.slice(0, 2).map((service, idx) => (
                    <View key={idx} style={styles.bookingServiceTag}>
                      <Text style={styles.bookingServiceTagText}>{service.serviceName}</Text>
                    </View>
                  ))}
                  {booking.services.length > 2 && (
                    <View style={styles.bookingServiceTag}>
                      <Text style={styles.bookingServiceTagText}>+{booking.services.length - 2}</Text>
                    </View>
                  )}
                </View>
                <View style={[styles.bookingStatusBadge,{backgroundColor: getStatusColor(booking.status)}]}>
                  <Text style={styles.statusIcon}>{getStatusIcon(booking.status)}</Text>
                  <Text style={styles.statusText}>{getStatusDisplayText(booking.status)}</Text>
                </View>
              </View>

              <View style={styles.bookingUserProfile}>
                <View style={styles.bookingProfileHeader}>
                  <View style={styles.bookingUserAvatar}>
                    {booking.customer.img ? (
                      <Image
                        source={{ uri: booking.customer.img }}
                        style={styles.bookingUserImg}
                        defaultSource={defaultUserImage}
                      />
                    ) : (
                      <View style={styles.bookingUserInitial}>
                        <Text style={styles.bookingUserInitialText}>
                          {booking.customer.name.charAt(0).toUpperCase()}
                        </Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.bookingUserInfoWrapper}>
                    <Text style={styles.bookingUserName}>{booking.customer.name}</Text>
                    <View style={styles.bookingUserLocationRow}>
                      <Text style={styles.bookingUserLocationIcon}>📍</Text>
                      <Text style={styles.bookingUserLocationText}>
                        {booking.location || 'Location not available'}
                        {!booking.isGeocoded && booking.rawLocation && booking.rawLocation.includes(',') && '...'}
                      </Text>
                    </View>
                  </View>
                </View>

                {booking.visitingDate && (
                  <View style={styles.projectScheduleInfo}>
                    <Text style={styles.projectScheduleDate}>
                      📅 Visit Date: {booking.visitingDate}
                    </Text>
                    <View style={styles.projectScheduleSlots}>
                      {booking.visitingSlots.slice(0, 3).map((slot) => (
                        <View key={slot.SlotId} style={styles.projectScheduleSlot}>
                          <Text style={styles.projectScheduleSlotText}>{slot.SlotLabel}</Text>
                        </View>
                      ))}
                      {booking.visitingSlots.length > 3 && (
                        <View style={styles.projectScheduleSlotMore}>
                          <Text style={styles.projectScheduleSlotMoreText}>
                            +{booking.visitingSlots.length - 3}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                )}

                {booking.totalCost > 0 && (
                  <View style={styles.totalCostContainer}>
                    <Text style={styles.totalCostLabel}>Total Cost</Text>
                    <Text style={styles.totalCostValue}>
                      ₨{booking.totalCost.toFixed(0)}
                    </Text>
                  </View>
                )}

                <TouchableOpacity
                  style={styles.bookingViewDetailsBtn}
                  onPress={() => openDetailsModal(booking)}
                >
                  <MaterialCommunityIcons name="eye" size={16} color="#FFFFFF" />
                  <Text style={styles.bookingViewDetailsText}>View Full Details</Text>
                </TouchableOpacity>

                <View style={styles.bookingActionButtons}>
                  {booking.status === 'visit scheduled' && (
                    <>
                      <TouchableOpacity
                        onPress={() => handleStartVisit(booking.id)}
                        disabled={processingId === booking.id}
                        style={styles.bookingStartBtn}
                      >
                        <MaterialCommunityIcons name="check-circle" size={14} color="#FFFFFF" />
                        <Text style={styles.bookingStartBtnText}>Start Visit</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleCancel(booking.id)}
                        disabled={processingId === booking.id}
                        style={styles.bookingCancelBtn}
                      >
                        <MaterialCommunityIcons name="close" size={14} color="#FFFFFF" />
                        <Text style={styles.bookingCancelBtnText}>Cancel</Text>
                      </TouchableOpacity>
                    </>
                  )}
                  
                  {booking.status === 'visitongoing' && (
                    <>
                      <TouchableOpacity
                        onPress={() => handleCancel(booking.id)}
                        disabled={processingId === booking.id}
                        style={styles.bookingCancelBtn}
                      >
                        <MaterialCommunityIcons name="close" size={14} color="#FFFFFF" />
                        <Text style={styles.bookingCancelBtnText}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => openHoursModal(booking)}
                        disabled={processingId === booking.id}
                        style={styles.bookingEnterDetailsBtn}
                      >
                        <MaterialCommunityIcons name="clock-outline" size={14} color="#FFFFFF" />
                        <Text style={styles.bookingEnterDetailsBtnText}>Enter Details</Text>
                      </TouchableOpacity>
                    </>
                  )}
                  
                  {booking.status === 'customerwait' && (
                    <TouchableOpacity
                      disabled
                      style={styles.bookingWaitingBtn}
                    >
                      <MaterialCommunityIcons name="clock-outline" size={14} color="#6B7280" />
                      <Text style={styles.bookingWaitingBtnText}>Waiting Response</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Modal visible={isModalOpen} transparent={true} animationType="fade" onRequestClose={closeDetailsModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Project Booking Details</Text>
              <TouchableOpacity onPress={closeDetailsModal} style={styles.modalCloseBtn}>
                <MaterialCommunityIcons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {selectedBooking && (
                <>
                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>💼 Service Details</Text>
                    <View style={styles.modalPricingList}>
                      {selectedBooking.services.map((service, index) => (
                        <View key={index} style={styles.modalPricingItem}>
                          <Text style={styles.modalPricingName}>{service.subService}</Text>
                          <Text style={styles.modalPricingValue}>Project Service</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  {selectedBooking.visitingDate && (
                    <View style={styles.modalSection}>
                      <Text style={styles.modalSectionTitle}>Visit Schedule</Text>
                      <View style={styles.modalDatesContainer}>
                        <View style={styles.modalDateGroup}>
                          <Text style={styles.modalDateValue}>{selectedBooking.visitingDate}</Text>
                          <View style={styles.modalTimeSlots}>
                            {selectedBooking.visitingSlots.map((slot) => (
                              <View key={slot.SlotId} style={styles.modalTimeSlot}>
                                <MaterialCommunityIcons name="clock-outline" size={14} color="#FFFFFF" />
                                <Text style={styles.modalTimeText}>{slot.SlotLabel}</Text>
                              </View>
                            ))}
                          </View>
                        </View>
                      </View>
                    </View>
                  )}

                  {selectedBooking.totalCost > 0 && (
                    <View style={styles.modalSection}>
                      <Text style={styles.modalSectionTitle}>Cost Estimate</Text>
                      <Text style={styles.modalCostValue}>₨{selectedBooking.totalCost.toFixed(0)}</Text>
                    </View>
                  )}
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={isHoursModalOpen} transparent={true} animationType="fade" onRequestClose={closeHoursModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Enter Work Details</Text>
              <TouchableOpacity onPress={closeHoursModal} style={styles.modalCloseBtn}>
                <MaterialCommunityIcons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              {selectedVisitBooking && (
                <View style={styles.hoursModalContent}>
                  <View style={styles.hoursInfoSection}>
                    <View style={styles.hoursInfoItem}>
                      <Text style={styles.hoursInfoLabel}>Customer:</Text>
                      <Text style={styles.hoursInfoValue}>{selectedVisitBooking.customer.name}</Text>
                    </View>
                    <View style={styles.hoursInfoItem}>
                      <Text style={styles.hoursInfoLabel}>Service:</Text>
                      <Text style={styles.hoursInfoValue}>{selectedVisitBooking.servicename}</Text>
                    </View>
                  </View>

                  <View style={styles.hoursInputSection}>
                    <View style={styles.hoursInputLabel}>
                      <MaterialCommunityIcons name="clock-outline" size={18} color="#27B0F7" />
                      <Text style={styles.hoursInputLabelText}>Number of Hours Worked</Text>
                    </View>
                    <TextInput
                      style={styles.hoursInputField}
                      keyboardType="decimal-pad"
                      placeholder="Enter hours (e.g., 2.5)"
                      value={hoursInput}
                      onChangeText={setHoursInput}
                    />
                  </View>

                  <TouchableOpacity
                    onPress={handleRequestHours}
                    disabled={processingId === selectedVisitBooking.id || !hoursInput}
                    style={[styles.hoursRequestBtn,(!hoursInput || processingId === selectedVisitBooking.id) && styles.hoursRequestBtnDisabled]}
                  >
                    <Text style={styles.hoursRequestBtnText}>
                      {processingId === selectedVisitBooking.id ? 'Submitting...' : 'Request'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:{flex:1,backgroundColor:'#F6FBFF'},
  loadingContainer:{flex:1,justifyContent:'center',alignItems:'center',backgroundColor:'#F6FBFF'},
  loadingText:{marginTop:16,fontSize:16,color:'#6B7280',fontWeight:'600'},
  headerContainer:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingHorizontal:20,paddingTop:20,paddingBottom:10,backgroundColor:'#FFFFFF',borderBottomWidth:1,borderBottomColor:'#E5E7EB'},
  headerLeft:{flexDirection:'row',alignItems:'center',flex:1},
  headerTextContainer:{marginLeft:12},
  headerTitle:{fontSize:24,fontWeight:'700',color:'#0F172A'},
  headerSubtitle:{fontSize:13,color:'#6B7280',marginTop:2},
  headerRight:{flexDirection:'row',alignItems:'center',gap:10},
  viewRegularBtn:{flexDirection:'row',alignItems:'center',backgroundColor:'#27B0F7',paddingVertical:8,paddingHorizontal:14,borderRadius:8,gap:6},
  projectIcon:{fontSize:14},
  viewRegularText:{color:'#FFFFFF',fontSize:13,fontWeight:'700'},
  totalBadge:{flexDirection:'row',alignItems:'center',gap:6,backgroundColor:'#EFF6FF',paddingVertical:8,paddingHorizontal:12,borderRadius:10,borderWidth:2,borderColor:'#27B0F7'},
  totalText:{color:'#27B0F7',fontWeight:'700',fontSize:13},
  filterSection:{backgroundColor:'#FFFFFF',marginHorizontal:20,marginVertical:15,borderRadius:15,elevation:4},
  filterHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',padding:15,borderBottomWidth:1,borderBottomColor:'#F1F5F9'},
  filterToggleBtn:{flexDirection:'row',alignItems:'center',gap:8,backgroundColor:'#27B0F7',paddingVertical:10,paddingHorizontal:16,borderRadius:10},
  filterToggleBtnActive:{backgroundColor:'#27B0F7'},
  filterToggleText:{color:'#FFFFFF',fontWeight:'700',fontSize:14},
  filterCount:{backgroundColor:'#E53935',borderRadius:10,minWidth:20,height:20,alignItems:'center',justifyContent:'center',marginLeft:6},
  filterCountText:{color:'#FFFFFF',fontSize:11,fontWeight:'700'},
  clearFiltersBtn:{flexDirection:'row',alignItems:'center',gap:6,backgroundColor:'#FEE2E2',paddingVertical:8,paddingHorizontal:14,borderRadius:8,borderWidth:1,borderColor:'#FCA5A5'},
  clearFiltersText:{color:'#E53935',fontWeight:'700',fontSize:13},
  searchBarContainer:{padding:15},
  searchInputWrapper:{flexDirection:'row',alignItems:'center',backgroundColor:'#F8FAFC',borderRadius:10,paddingHorizontal:12,paddingVertical:10,gap:8},
  searchInput:{flex:1,fontSize:14,color:'#1F2937'},
  sortBarContainer:{paddingHorizontal:15,paddingBottom:15},
  sortLabel:{flexDirection:'row',alignItems:'center',gap:6,marginBottom:10},
  sortIcon:{fontSize:14},
  sortLabelText:{fontSize:14,fontWeight:'600',color:'#374151'},
  sortOptions:{flexDirection:'row',gap:8},
  sortBtn:{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:6,backgroundColor:'#F8FAFC',paddingVertical:10,paddingHorizontal:12,borderRadius:8,borderWidth:2,borderColor:'#E5E7EB'},
  sortBtnActive:{backgroundColor:'#27B0F7',borderColor:'#27B0F7'},
  sortOptionIcon:{fontSize:14},
  sortBtnText:{fontSize:13,fontWeight:'600',color:'#374151'},
  filterContent:{padding:15,backgroundColor:'#F8FAFC'},
  filterGroup:{marginBottom:20},
  filterTitle:{fontSize:15,fontWeight:'700',color:'#1F2937',marginBottom:12},
  filterOptions:{flexDirection:'row',flexWrap:'wrap',gap:8},
  filterBtn:{flexDirection:'row',alignItems:'center',gap:6,backgroundColor:'#FFFFFF',borderWidth:2,borderColor:'#E2E8F0',borderRadius:8,paddingVertical:8,paddingHorizontal:14},
  filterBtnActive:{backgroundColor:'#27B0F7',borderColor:'#27B0F7'},
  filterIcon:{fontSize:12},
  filterBtnText:{fontSize:13,fontWeight:'600',color:'#64748B'},
  dayBtn:{minWidth:75,justifyContent:'center'},
  resultsSummary:{backgroundColor:'#EFF6FF',marginHorizontal:20,marginBottom:10,padding:14,borderRadius:12,borderWidth:2,borderColor:'#93C5FD'},
  resultsSummaryText:{fontSize:14,color:'#27B0F7',fontWeight:'600'},
  resultsBold:{fontWeight:'800',color:'#27B0F7'},
  scrollView:{flex:1},
  noResults:{alignItems:'center',justifyContent:'center',padding:40,marginHorizontal:20,marginTop:20,backgroundColor:'#FFFFFF',borderRadius:15,borderWidth:2,borderStyle:'dashed',borderColor:'#CBD5E1'},
  noResultsIcon:{fontSize:64,marginBottom:12},
  noResultsTitle:{fontSize:18,fontWeight:'700',color:'#1F2937',marginTop:12},
  noResultsText:{fontSize:14,color:'#6B7280',marginTop:6,marginBottom:16},
  clearFiltersMainBtn:{backgroundColor:'#27B0F7',paddingVertical:10,paddingHorizontal:20,borderRadius:10},
  clearFiltersMainText:{color:'#FFFFFF',fontWeight:'700',fontSize:14},
  bookingCard:{backgroundColor:'#FFFFFF',margin:10,marginHorizontal:20,padding:20,borderRadius:15,elevation:4},
  bookingHeaderSection:{marginBottom:15},
  bookingServiceTags:{flexDirection:'row',flexWrap:'wrap',gap:6,marginBottom:10},
  bookingServiceTag:{backgroundColor:'#EFF6FF',paddingVertical:6,paddingHorizontal:12,borderRadius:8,borderWidth:1,borderColor:'#93C5FD'},
  bookingServiceTagText:{fontSize:12,fontWeight:'600',color:'#27B0F7'},
  bookingStatusBadge:{flexDirection:'row',alignItems:'center',gap:4,paddingVertical:6,paddingHorizontal:12,borderRadius:12,alignSelf:'flex-start'},
  statusIcon:{fontSize:12,color:'#FFFFFF'},
  statusText:{color:'#FFFFFF',fontWeight:'700',fontSize:11},
  bookingUserProfile:{marginTop:10},
  bookingProfileHeader:{flexDirection:'row',alignItems:'center',marginBottom:15},
  bookingUserAvatar:{width:60,height:60,borderRadius:30,overflow:'hidden',borderWidth:2,borderColor:'#E5E7EB'},
  bookingUserImg:{width:'100%',height:'100%'},
  bookingUserInitial:{width:'100%',height:'100%',justifyContent:'center',alignItems:'center',backgroundColor:'#00A3E0'},
  bookingUserInitialText:{color:'#FFFFFF',fontSize:24,fontWeight:'700'},
  bookingUserInfoWrapper:{marginLeft:12,flex:1},
  bookingUserName:{fontSize:18,fontWeight:'700',color:'#1F2937'},
  bookingUserLocationRow:{flexDirection:'row',alignItems:'center',marginTop:4},
  bookingUserLocationIcon:{fontSize:14,marginRight:4},
  bookingUserLocationText:{fontSize:13,color:'#6B7280',flex:1},
  projectScheduleInfo:{backgroundColor:'#F0F9FF',padding:12,borderRadius:10,marginBottom:12},
  projectScheduleDate:{fontSize:14,color:'#6B7280',marginBottom:8,fontWeight:'600'},
  projectScheduleSlots:{flexDirection:'row',flexWrap:'wrap',gap:6},
  projectScheduleSlot:{backgroundColor:'#27B0F7',paddingVertical:6,paddingHorizontal:12,borderRadius:6},
  projectScheduleSlotText:{color:'#FFFFFF',fontSize:12,fontWeight:'600'},
  projectScheduleSlotMore:{backgroundColor:'#E5E7EB',paddingVertical:6,paddingHorizontal:12,borderRadius:6},
  projectScheduleSlotMoreText:{color:'#374151',fontSize:12,fontWeight:'600'},
  totalCostContainer:{marginTop:12,paddingTop:12,borderTopWidth:1,borderTopColor:'#E5E7EB',flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  totalCostLabel:{fontSize:14,color:'#6B7280',fontWeight:'600'},
  totalCostValue:{fontSize:18,color:'#059669',fontWeight:'700'},
  bookingViewDetailsBtn:{flexDirection:'row',alignItems:'center',justifyContent:'center',backgroundColor:'#27B0F7',paddingVertical:12,borderRadius:10,marginTop:12,gap:6},
  bookingViewDetailsText:{color:'#FFFFFF',fontSize:14,fontWeight:'600'},
  bookingActionButtons:{flexDirection:'row',gap:10,marginTop:12},
  bookingStartBtn:{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',backgroundColor:'#4CAF50',paddingVertical:12,borderRadius:10,gap:6},
  bookingStartBtnText:{color:'#FFFFFF',fontSize:14,fontWeight:'600'},
  bookingCancelBtn:{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',backgroundColor:'#E53935',paddingVertical:12,borderRadius:10,gap:6},
  bookingCancelBtnText:{color:'#FFFFFF',fontSize:14,fontWeight:'600'},
  bookingEnterDetailsBtn:{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',backgroundColor:'#FF9800',paddingVertical:12,borderRadius:10,gap:6},
  bookingEnterDetailsBtnText:{color:'#FFFFFF',fontSize:14,fontWeight:'600'},
  bookingWaitingBtn:{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',backgroundColor:'#E5E7EB',paddingVertical:12,borderRadius:10,gap:6},
  bookingWaitingBtnText:{color:'#6B7280',fontSize:14,fontWeight:'600'},
  modalOverlay:{flex:1,backgroundColor:'rgba(0,0,0,0.5)',justifyContent:'center',alignItems:'center',padding:20},
  modalContent:{backgroundColor:'#FFFFFF',borderRadius:16,width:'100%',maxHeight:'85%'},
  modalHeader:{backgroundColor:'#27B0F7',flexDirection:'row',justifyContent:'space-between',alignItems:'center',padding:20,borderTopLeftRadius:16,borderTopRightRadius:16},
  modalTitle:{color:'#FFFFFF',fontSize:18,fontWeight:'700'},
  modalCloseBtn:{padding:4},
  modalBody:{padding:20},
  modalSection:{marginBottom:20},
  modalSectionTitle:{fontSize:16,fontWeight:'700',color:'#1F2937',marginBottom:12},
  modalPricingList:{gap:12},
  modalPricingItem:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:8,borderBottomWidth:1,borderBottomColor:'#F3F4F6'},
  modalPricingName:{fontSize:14,color:'#374151',fontWeight:'600'},
  modalPricingValue:{fontSize:14,color:'#6B7280'},
  modalDatesContainer:{gap:16},
  modalDateGroup:{backgroundColor:'#F5F5F5',borderRadius:12,padding:16,borderWidth:1,borderColor:'#E0E0E0'},
  modalDateValue:{fontSize:16,fontWeight:'700',color:'#333',marginBottom:12},
  modalTimeSlots:{flexDirection:'row',flexWrap:'wrap',gap:8},
  modalTimeSlot:{flexDirection:'row',alignItems:'center',backgroundColor:'#27B0F7',paddingVertical:8,paddingHorizontal:14,borderRadius:8,gap:6},
  modalTimeText:{color:'#FFFFFF',fontSize:14,fontWeight:'500'},
  modalCostValue:{fontSize:24,fontWeight:'700',color:'#059669',textAlign:'center',paddingVertical:20},
  hoursModalContent:{padding:10},
  hoursInfoSection:{gap:12,marginBottom:20},
  hoursInfoItem:{flexDirection:'row',justifyContent:'space-between',paddingVertical:8,borderBottomWidth:1,borderBottomColor:'#F3F4F6'},
  hoursInfoLabel:{fontSize:14,color:'#6B7280',fontWeight:'600'},
  hoursInfoValue:{fontSize:14,color:'#1F2937',fontWeight:'700'},
  hoursInputSection:{marginBottom:20},
  hoursInputLabel:{flexDirection:'row',alignItems:'center',gap:8,marginBottom:10},
  hoursInputLabelText:{fontSize:14,fontWeight:'600',color:'#374151'},
  hoursInputField:{backgroundColor:'#F8FAFC',borderRadius:10,paddingHorizontal:14,paddingVertical:12,fontSize:15,borderWidth:1,borderColor:'#E5E7EB'},
  hoursRequestBtn:{backgroundColor:'#27B0F7',paddingVertical:14,borderRadius:10,alignItems:'center'},
  hoursRequestBtnDisabled:{backgroundColor:'#CBD5E1'},
  hoursRequestBtnText:{color:'#FFFFFF',fontSize:16,fontWeight:'700'}
});