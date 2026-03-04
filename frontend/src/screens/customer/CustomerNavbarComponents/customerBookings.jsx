import React, { useEffect, useState, useMemo, use } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, ActivityIndicator, Modal } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { BASE_URL } from '../../../config/apiconfig';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CustomerBookings() {
  const navigation = useNavigation();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [dayFilter, setDayFilter] = useState('All');

 const [isFavorite, setIsFavorite] = useState(false);
  const [isFavoriting, setIsFavoriting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });


  //const[isFavorite,setIsFavorite]=useState(false);

  const statusOptions = ['All', 'ongoing', 'schedule', 'completed', 'cancelled'];
  const dayOptions = ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const getCustomerIdFromStorage = async () => {
  try {
    const customerId = await AsyncStorage.getItem('customerId');
    return customerId;
  } catch (error) {
    console.error('Error getting customerId:', error);
    return null;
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

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
  try {
    const customerId = await AsyncStorage.getItem('customerId');
    if (!customerId) {
      setLoading(false);
      return;
    }
    
    const response = await axios.get(
      `${BASE_URL}/BookingApi/Customer/customerId?customerId=${customerId}`
    );
    
    const bookingsData = response.data;
    
    
    // DEBUG: Log the first booking to see its structure
      if (bookingsData.length > 0) {
        //setIsFavorite(bookingsData.user.isFavorite);
        console.log('=== BOOKING STRUCTURE DEBUG ===');
        console.log('All bookings:', (bookingsData));
        console.log('First booking:', JSON.stringify(bookingsData[0], null, 2));
        console.log('Available keys:', Object.keys(bookingsData[0]));
        console.log('User object:', bookingsData[0].user);
        console.log('==============================');
        const reqIds = bookingsData.map(b => b.id);

        const ratingStatusResponse = await axios.post(
          `${BASE_URL}/BookingApi/GetBatchRatingStatus`,
          { ReqIds: reqIds }
        );
        
        const bookingsWithRatingStatus = bookingsData.map(booking => {
          const ratingStatus = ratingStatusResponse.data.ratingStatuses.find(
            rs => rs.reqId === booking.id
          );
          
          return {
            ...booking,
            rating: {
              canRateHandyman: ratingStatus?.canRateHandyman || false,
              hasCustomerRating: ratingStatus?.hasCustomerRating || false,
              hasHandymanRating: ratingStatus?.hasHandymanRating || false,
              customerCanRate: ratingStatus?.customerCanRate || false
            }
          };
        });
        
        setBookings(bookingsWithRatingStatus);
      } else {
        setBookings(bookingsData);
      }
    } catch (err) {
      console.log('Customer Bookings Fetch Error:', err);
    } finally {
      setLoading(false);
    }
  };

const handleFavoriteHandyman =  async (bookings) => {
  console.log("Favorite tapped");
    if (!bookings.id) {
      console.log("No Booking Id");
      setMessage({ type: 'error', text: 'Booking Id is missing from Route Params' });
      return;
    }

    setIsFavoriting(true);

    try {
      // Call the AddFav endpoint with req_id
      console.log("Item revieved in handleFavoriteHandyman",bookings);
      if(!bookings.user.isFavorite){
        console.log("Already favorite, trying to Un favorite");
      const response = await axios.post(
        `${BASE_URL}/BookingApi/AddFav/req_id?req_id=${bookings.id}`
      );

      console.log('Favorite added successfully:', response.data);
      setIsFavorite(true); // Can only add, not remove in this implementation
      
      setMessage({ 
        type: 'success', 
        text: `${handymanName} added to favorites!`
      });

      // Clear message after 3 seconds
      setTimeout(() => {
        setMessage({ type: '', text: '' });
      }, 3000);
    }
    else
      {
        console.log(`${bookings.customerId} is trying to remove favorite ${bookings.user.HandymanId}`);
        const response = await axios.post(
        `${BASE_URL}/BookingApi/RemoveFav?handymanId=${bookings.user.HandymanId}&customerId=${bookings.customerId}`
      );

      console.log('Favorite removed successfully:', response.data);
      setIsFavorite(false); // Can only add, not remove in this implementation
      
      setMessage({ 
        type: 'success', 
        text: `${bookings.user.name} removed favorites!`
      });

      }

    } 
    catch (err) {
      console.error('Error adding favorite:', err);
      
      let errorMessage = 'Failed to add favorite. Please try again.';
      
      if (err.response?.status === 409) {
        errorMessage = 'Handyman already in favorites';
        setIsFavorite(true); // Update UI state to match server state
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      }
      setMessage({ type: 'error', text: errorMessage });
      
      // Clear error message after 3 seconds
      setTimeout(() => {
        setMessage({ type: '', text: '' });
      }, 3000);
    } finally {
      setIsFavoriting(false);
    }
};

  const filteredBookings = useMemo(() => {
    return bookings.filter(booking => {
      const matchesStatus = statusFilter === 'All' || booking.status.toLowerCase() === statusFilter;
      const bookingDate = new Date(booking.dateTimeSlots?.[0]?.date);
      const bookingDay = bookingDate.toLocaleDateString('en-US', { weekday: 'long' });
      const matchesDay = dayFilter === 'All' || bookingDay === dayFilter;
      return matchesStatus && matchesDay;
    });
  }, [statusFilter, dayFilter, bookings]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (statusFilter !== 'All') count++;
    if (dayFilter !== 'All') count++;
    return count;
  }, [statusFilter, dayFilter]);

  const clearAllFilters = () => {
    setStatusFilter('All');
    setDayFilter('All');
  };

  const getStatusColor = (status) => {
  const statusLower = status.toLowerCase();
  if (statusLower === "completed") return "#2ECC71";
  if (statusLower === "ongoing") return "#F9A825";
  if (statusLower === "schedule") return "#3498DB";
  if (statusLower === "cancelled") return "#E53935";
  if (statusLower === "reschedule") return "#9C27B0"; // Purple for reschedule
  return "#E53935";
};
 
  const getStatusIcon = (status) => {
  const statusLower = status.toLowerCase();
  switch (statusLower) {
    case 'ongoing': return '⚡';
    case 'schedule': return '⏳';
    case 'completed': return '✅';
    case 'cancelled': return '❌';
    case 'reschedule': return '🔄'; // New icon for reschedule
    default: return '📋';
  }
};



const handleViewRescheduleRequest = (booking) => {
  navigation.navigate('RescheduleRequestCustomer', {
    bookingId: booking.id,
    handymanName: booking.user?.name || 'Handyman',
    serviceName: booking.servicename,
  });
};

  const handleCancelBooking = async (bookingId) => {
    try {
      const res = await axios.post(`${BASE_URL}/BookingApi/CancelBooking/${bookingId}`);
      if (res.status === 200) {
        setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: "Cancelled" } : b));
        alert("Booking cancelled successfully!");
      } else {
        alert(res.data.message || "Failed to cancel booking");
      }
    } catch (err) {
      console.error("Error cancelling booking:", err);
      alert("API call failed while cancelling booking.");
    }
  };

  const handleRateHandyman = (booking) => {
    navigation.navigate('RateHandyman', {
      handymanName: booking.user.name,
      bookingId: booking.id,
      subservices: booking.subservices, 
    });
  };

  // const handleReportHandyman = (booking) => {
  //   navigation.navigate('ReportHandyman', {
  //     handymanName: booking.user.name,
  //     handymanId: booking.user.id,
  //     bookingId: booking.id,
  //     serviceName: booking.servicename,
  //   });
  // };

  const handleReportHandyman = async (booking) => {
  // Get customerId from AsyncStorage
  const customerId = await getCustomerIdFromStorage();
  
  // Debug: Log the booking object to see its structure
  console.log('Booking object for report:', booking);
  console.log('User object:', booking.user);
  console.log('Booking ID:', booking.id);
  
  // Determine the correct handymanId field
  // Common possibilities: booking.handymanId, booking.handyman_id, booking.userId, booking.user_id
  const handymanId = booking.user.HandymanId;
  
  console.log('Extracted handymanId:', handymanId);
  console.log('CustomerId from storage:', customerId);
  
  if (!handymanId) {
    Alert.alert('Error', 'Unable to identify handyman. Please try again.');
    return;
  }
  
  if (!customerId) {
    Alert.alert('Error', 'Unable to identify customer. Please login again.');
    return;
  }
  
  navigation.navigate('ReportHandyman', {
    handymanName: booking.user?.name || 'Handyman',
    handymanId: handymanId,
    bookingId: booking.id,
    serviceName: booking.servicename,
    customerId: customerId,
  });
};

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#27B0F7" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.headerContainer}>
        <Text style={styles.header}>My Bookings</Text>
        <View style={styles.totalBadge}>
          <MaterialCommunityIcons name="calendar-check" size={16} color="#27B0F7" />
          <Text style={styles.totalText}>{bookings.length} Total</Text>
        </View>
      </View>

      {/* FILTER SECTION */}
      <View style={styles.filterSection}>
        <View style={styles.filterHeader}>
          <TouchableOpacity
            style={[styles.filterToggleBtn, showFilters && styles.filterToggleBtnActive]}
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

        {showFilters && (
          <View style={styles.filterContent}>
            <View style={styles.filterGroup}>
              <Text style={styles.filterTitle}>Status</Text>
              <View style={styles.filterOptions}>
                {statusOptions.map(status => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.filterBtn,
                      statusFilter === status && styles.filterBtnActive
                    ]}
                    onPress={() => setStatusFilter(status)}
                  >
                    <Text style={styles.filterIcon}>{getStatusIcon(status)}</Text>
                    <Text style={[
                      styles.filterBtnText,
                      statusFilter === status && styles.filterBtnTextActive
                    ]}>
                      {status}
                    </Text>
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
                    style={[
                      styles.filterBtn,
                      styles.dayBtn,
                      dayFilter === day && styles.filterBtnActive
                    ]}
                    onPress={() => setDayFilter(day)}
                  >
                    <Text style={[
                      styles.filterBtnText,
                      dayFilter === day && styles.filterBtnTextActive
                    ]}>
                      {day}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Results Summary */}
      {activeFiltersCount > 0 && (
        <View style={styles.resultsSummary}>
          <Text style={styles.resultsSummaryText}>
            Showing <Text style={styles.resultsBold}>{filteredBookings.length}</Text> of <Text style={styles.resultsBold}>{bookings.length}</Text> bookings
            {statusFilter !== 'All' && <Text> • Status: <Text style={styles.resultsBold}>{statusFilter}</Text></Text>}
            {dayFilter !== 'All' && <Text> • Day: <Text style={styles.resultsBold}>{dayFilter}</Text></Text>}
          </Text>
        </View>
      )}

      <ScrollView>
        {filteredBookings.length === 0 ? (
          <View style={styles.noResults}>
            <MaterialCommunityIcons name="inbox-remove-outline" size={64} color="#27B0F7" />
            <Text style={styles.noResultsTitle}>No bookings found</Text>
            <Text style={styles.noResultsText}>Try adjusting your filters</Text>
            {activeFiltersCount > 0 && (
              <TouchableOpacity style={styles.clearFiltersMainBtn} onPress={clearAllFilters}>
                <Text style={styles.clearFiltersMainText}>Clear all filters</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          filteredBookings.map((item) => (
            <View key={item.id} style={styles.card}>
              {/* Status Badge */}
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                <Text style={styles.statusBadgeText}>{item.status}</Text>
              </View>

              {/* Handyman Info Row */}
              <View style={styles.handymanRow}>
                <Image 
                  source={
                    item.user?.img 
                      ? { uri: `data:${item.user.imageContentType};base64,${item.user.img}` }
                      : require("../../../../assets/images/default_avatar.png")
                  } 
                  style={styles.profileImg} 
                />
                <View style={styles.infoColumn}>
                  <Text style={styles.handymanName}>{item.user?.name || 'Handyman'}</Text>
                  <Text style={styles.serviceName}>{item.servicename}</Text>
                  {/* {item.user.isFavorite &&<MaterialCommunityIcons name="heart" size={14} color="#d32f2f" />} */}
                </View>
                <View style={styles.rightMeta}> 
                  <TouchableOpacity onPress={()=>{handleFavoriteHandyman(item)}}>
                      {item.user.isFavorite && (
                                <View style={styles.favoritePill}>
                                  <MaterialCommunityIcons name="heart" size={14} color="#d32f2f" />
                                </View>
                              )}
                              </TouchableOpacity>
                            </View> 
              </View>

              {/* Action Buttons */}
              <View style={styles.actionRow}>
                {item.status.toLowerCase() === 'schedule' && (
                  <>
                    <TouchableOpacity 
                      style={styles.detailsBtn} 
                      onPress={() => openDetailsModal(item)}
                    >
                      <MaterialCommunityIcons name="file-document-outline" size={16} color="#27B0F7" />
                      <Text style={styles.detailsBtnText}>Details</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={styles.cancelBtn} 
                      onPress={() => handleCancelBooking(item.id)}
                    >
                      <Text style={styles.cancelBtnText}>Cancel</Text>
                    </TouchableOpacity>
                  </>
                )}

                {item.status.toLowerCase() === 'ongoing' && (
                  <>
                    <TouchableOpacity 
                      style={styles.detailsBtn} 
                      onPress={() => openDetailsModal(item)}
                    >
                      <MaterialCommunityIcons name="file-document-outline" size={16} color="#27B0F7" />
                      <Text style={styles.detailsBtnText}>Details</Text>
                    </TouchableOpacity>
                    <View style={styles.ongoingBadge}>
                      <Text style={styles.ongoingText}>In Progress</Text>
                    </View>
                  </>
                )}

                {item.status.toLowerCase() === 'completed' && (
                  <>
                  
                    <TouchableOpacity 
                      style={styles.detailsBtn} 
                      onPress={() => openDetailsModal(item)}
                    >
                      <MaterialCommunityIcons name="file-document-outline" size={16} color="#27B0F7" />
                      <Text style={styles.detailsBtnText}>Details</Text>
                    </TouchableOpacity>
                    {item.rating?.customerCanRate && (
                      <TouchableOpacity 
                        style={styles.rateBtn} 
                        onPress={() => handleRateHandyman(item)}
                      >
                        <MaterialCommunityIcons name="star" size={16} color="#FFFFFF" />
                        <Text style={styles.rateBtnText}>Rate</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity 
                      style={styles.reportBtn} 
                      onPress={() => handleReportHandyman(item)}
                    >
                      <MaterialCommunityIcons name="alert-circle-outline" size={16} color="#E53935" />
                      <Text style={styles.reportBtnText}>Report</Text>
                    </TouchableOpacity>
                  </>
                )}

                {item.status.toLowerCase() === 'reschedule' && (
                  <>
                    <TouchableOpacity 
                      style={styles.detailsBtn} 
                      onPress={() => openDetailsModal(item)}
                    >
                      <MaterialCommunityIcons name="file-document-outline" size={16} color="#27B0F7" />
                      <Text style={styles.detailsBtnText}>Details</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={styles.rescheduleBtn} 
                      onPress={() => handleViewRescheduleRequest(item)}
                    >
                      <MaterialCommunityIcons name="calendar-refresh" size={16} color="#FFFFFF" />
                      <Text style={styles.rescheduleBtnText}>View Request</Text>
                    </TouchableOpacity>
                  </>
                )}

                {item.status.toLowerCase() === 'cancelled' && (
                  <TouchableOpacity 
                    style={[styles.detailsBtn, { flex: 1 }]} 
                    onPress={() => openDetailsModal(item)}
                  >
                    <MaterialCommunityIcons name="file-document-outline" size={16} color="#27B0F7" />
                    <Text style={styles.detailsBtnText}>View Details</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* DETAILS MODAL */}
      <Modal
        visible={isModalOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={closeDetailsModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Booking Details</Text>
              <TouchableOpacity onPress={closeDetailsModal} style={styles.modalCloseBtn}>
                <MaterialCommunityIcons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {selectedBooking && (
                <>
                  {/* Handyman Info */}
                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Handyman</Text>
                    <View style={styles.modalHandymanInfo}>
                      <Image 
                        source={
                          selectedBooking.user?.img 
                            ? { uri: `data:${selectedBooking.user.imageContentType};base64,${selectedBooking.user.img}` }
                            : require("../../../../assets/images/default_avatar.png")
                        } 
                        style={styles.modalProfileImg} 
                      />
                      <View>
                        <Text style={styles.modalHandymanName}>{selectedBooking.user?.name || 'Handyman'}</Text>
                        <Text style={styles.modalServiceName}>{selectedBooking.servicename}</Text>
                      </View>
                    </View>
                  </View>

                  {/* Location */}
                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Location</Text>
                    <View style={styles.modalLocationRow}>
                      <MaterialCommunityIcons name="map-marker" size={20} color="#27B0F7" />
                      <Text style={styles.modalLocationText}>{selectedBooking.location}</Text>
                    </View>
                  </View>

                  {/* Services & Pricing */}
                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Services & Pricing</Text>
                    {selectedBooking.subservices.map((s, index) => (
                      <View key={index} style={styles.modalSubserviceRow}>
                        <Text style={styles.modalSubserviceName}>{s.name}</Text>
                        <Text style={styles.modalSubservicePrice}>Rs {s.price}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Schedule */}
                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Schedule</Text>
                    {selectedBooking.dateTimeSlots?.map((dateSlot, dateIndex) => (
                      <View key={dateIndex} style={styles.modalDateGroup}>
                        <View style={styles.modalDateHeader}>
                          <MaterialCommunityIcons name="calendar" size={18} color="#27B0F7" />
                          <Text style={styles.modalDateValue}>{dateSlot.date}</Text>
                        </View>
                        <View style={styles.modalTimeSlots}>
                          {dateSlot.slots?.map((slot, slotIndex) => (
                            <View key={slotIndex} style={styles.modalTimeSlot}>
                              <MaterialCommunityIcons name="clock-outline" size={14} color="#FFFFFF" />
                              <Text style={styles.modalTimeText}>
                                {slot.startTime} - {slot.endTime}
                              </Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    ))}
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// STYLES WILL BE PROVIDED IN PART 2
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6FBFF",
  },
  
  // Header
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  header: {
    fontSize: 26,
    fontWeight: "700",
    color: "#0F172A",
  },
  totalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#27B0F7',
  },
  totalText: {
    color: '#27B0F7',
    fontWeight: '700',
    fontSize: 13,
  },

 rightMeta: {
    width: 40,
    alignItems: "flex-end",
  },
  favoritePill: {
    backgroundColor: "rgba(211,47,47,0.1)",
    padding: 8,
    borderRadius: 12,
  },

  
  // Filter Section
  filterSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginVertical: 15,
    borderRadius: 15,
    elevation: 4,
    overflow: 'hidden',
  },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  filterToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#27B0F7',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  filterToggleBtnActive: {
    backgroundColor: '#1e40af',
  },
  filterToggleText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  filterCount: {
    backgroundColor: '#E53935',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  filterCountText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  clearFiltersBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEE2E2',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  clearFiltersText: {
    color: '#E53935',
    fontWeight: '700',
    fontSize: 13,
  },
  filterContent: {
    padding: 15,
    backgroundColor: '#F8FAFC',
  },
  filterGroup: {
    marginBottom: 20,
  },
  filterTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 12,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  filterBtnActive: {
    backgroundColor: '#27B0F7',
    borderColor: '#27B0F7',
  },
  filterIcon: {
    fontSize: 12,
  },
  filterBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'capitalize',
  },
  filterBtnTextActive: {
    color: '#FFFFFF',
  },
  dayBtn: {
    minWidth: 75,
    justifyContent: 'center',
  },
  
  // Results Summary
  resultsSummary: {
    backgroundColor: '#EFF6FF',
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#93C5FD',
  },
  resultsSummaryText: {
    fontSize: 14,
    color: '#1E40AF',
    fontWeight: '600',
  },
  resultsBold: {
    fontWeight: '800',
    color: '#1D4ED8',
  },
  
  // No Results
  noResults: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
  },
  noResultsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 12,
  },
  noResultsText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 6,
    marginBottom: 16,
  },
  clearFiltersMainBtn: {
    backgroundColor: '#27B0F7',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  clearFiltersMainText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  
  // ============================================
  // COMPACT CARD STYLES
  // ============================================
  card: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginVertical: 8,
    padding: 12,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  
  statusBadge: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  statusBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  
  handymanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  profileImg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  infoColumn: {
    flex: 1,
  },
  handymanName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 2,
  },
  serviceName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#27B0F7',
  },
  
  // Action Buttons Row
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  
  detailsBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1.5,
    borderColor: '#27B0F7',
  },
  detailsBtnText: {
    color: '#27B0F7',
    fontSize: 13,
    fontWeight: '700',
  },
  
  cancelBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E53935',
    paddingVertical: 10,
    borderRadius: 8,
  },
  cancelBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  
  ongoingBadge: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9A825',
    paddingVertical: 10,
    borderRadius: 8,
  },
  ongoingText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  
  rateBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9A825',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 4,
  },
  rateBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  
  reportBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1.5,
    borderColor: '#FCA5A5',
  },
  reportBtnText: {
    color: '#E53935',
    fontSize: 13,
    fontWeight: '700',
  },

  
  // ============================================
  // MODAL STYLES
  // ============================================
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
    maxHeight: '85%',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  modalHeader: {
    backgroundColor: '#27B0F7',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  
  // Modal Sections
  modalSection: {
    marginBottom: 24,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  
  // Handyman Info in Modal
  modalHandymanInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 10,
  },
  modalProfileImg: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  modalHandymanName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  modalServiceName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#27B0F7',
  },
  
  // Location in Modal
  modalLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    padding: 12,
    borderRadius: 10,
    gap: 8,
  },
  modalLocationText: {
    flex: 1,
    fontSize: 14,
    color: '#334155',
    lineHeight: 20,
  },
  
  // Subservices in Modal
  modalSubserviceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#F8FAFC',
    marginBottom: 8,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#27B0F7',
  },
  modalSubserviceName: {
    fontSize: 14,
    color: '#334155',
    fontWeight: '600',
    flex: 1,
  },
  modalSubservicePrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#27B0F7',
  },
  
  // Schedule in Modal
  modalDateGroup: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalDateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: '#CBD5E1',
  },
  modalDateValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#27B0F7',
    marginLeft: 8,
  },
  modalTimeSlots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  modalTimeSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#27B0F7',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    gap: 4,
  },
  modalTimeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  rescheduleBtn: {
  flex: 1,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#9C27B0',
  paddingVertical: 10,
  borderRadius: 8,
  gap: 4,
},
rescheduleBtnText: {
  color: '#FFFFFF',
  fontSize: 13,
  fontWeight: '700',
},

});