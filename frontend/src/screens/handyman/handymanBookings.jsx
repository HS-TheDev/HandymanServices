import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, ActivityIndicator, Modal } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { BASE_URL } from '../../config/apiconfig';
import { useNavigation } from '@react-navigation/native';
import asyncStorage from '@react-native-async-storage/async-storage';

export default function HandymanBookings() {
  const navigation = useNavigation();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [dayFilter, setDayFilter] = useState('All');
  const [customerImages, setCustomerImages] = useState({});

  const statusOptions = ['All', 'ongoing', 'schedule', 'completed'];
  const dayOptions = ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const openScheduleModal = (booking) => {
    setSelectedBooking(booking);
    setIsModalOpen(true);
  };

  const closeScheduleModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedBooking(null), 200);
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const userId = await asyncStorage.getItem('userId');
      console.log("USER ID IN BOOKINGS:", userId);
      const handymanId = await axios.get(`${BASE_URL}/UserApi/GetHandymanIdByUserId`, { params: { userId } });
      console.log("HANDYMAN ID IN BOOKINGS:", handymanId.data.handyman_id);
      const res = await axios.get(`${BASE_URL}/BookingApi/handymanId?handymanId=${handymanId.data.handyman_id}`);

      console.log("BOOKINGS DATA:", res.data);
      setBookings(res.data);
      
      // Fetch images for all customers
      fetchCustomerImages(res.data);
    } catch (err) {
      console.log("Error fetching bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerImages = async (bookingsData) => {
    const images = {};
    
    for (const booking of bookingsData) {
      try {
        // Assuming each booking has a customerId field
        // If it's nested in user object, use booking.user.customerId
        const customerId = booking.user?.CustomerId || booking.customerId;
        console.log("Customer ID for PrfImage:",customerId);
        
        if (customerId && !images[customerId]) {
          const response = await axios.get(
            `${BASE_URL}/Profile/CustomerProfile/customerId?customerId=${customerId}`
          );
        console.log("API resposne for PrfImage:",response);


          const profile = response.data.CustomerProfile;

          if (profile && profile.userimage) {
            images[customerId] = {
              data: profile.userimage,
              type: profile.image_content_type,
            };
          }
        }
      } catch (error) {
        console.error(`Error fetching image for customer ${booking.user?.name}:`, error);
      }
    }
    
    setCustomerImages(images);
  };

  const getCustomerImageSource = (booking) => {
    const customerId = booking.user?.CustomerId || booking.customerId;
    //console.log("CustomerId", customerId);
    const imageData = customerImages[customerId];
  //  console.log("Image Data", imageData)
    
    if (imageData && imageData.data) {
      return {
        uri: `data:${imageData.type || 'image/jpeg'};base64,${imageData.data}`
      };
    }
    
    return require("../../../assets/images/default_avatar.png");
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
    return "#E53935";
  };
 
  const getStatusIcon = (status) => {
    const statusLower = status.toLowerCase();
    switch (statusLower) {
      case 'ongoing': return '⚡';
      case 'schedule': return '⏳';
      case 'completed': return '✅';
      default: return '📋';
    }
  };

  const handleStart = async (reqId) => {
    try {
      const res = await axios.post(`${BASE_URL}/BookingApi/StartBooking/${reqId}`);
      if (res.status === 200) {
        setBookings(prev => prev.map(b => b.id === reqId ? { ...b, status: "Ongoing" } : b));
        alert("Booking started successfully!");
      } else {
        alert(res.data.message || "Failed to start booking");
      }
    } catch (err) {
      console.error("Error starting booking:", err);
      alert("API call failed while starting booking.");
    }
  };

  const handleFinish = async (id) => {
    console.log("Finishing booking:", id);

    try {
      const res = await axios.post(`${BASE_URL}/BookingApi/FinishBooking/${id}`);

      console.log("API Response:", res.data);

      if (res.status !== 200) {
        alert("Failed to complete booking. Try again.");
        return;
      }

      if (!res.data || res.data.newStatus !== "Completed") {
        alert(res.data?.message || "Unexpected response from server.");
        return;
      }

      const updatedBookings = bookings.map(booking =>
        booking.id === id ? { ...booking, status: "Completed" } : booking
      );

      setBookings(updatedBookings);
      alert("Booking completed successfully!");

      const selectedBooking = bookings.find(b => b.id === id);

      if (!selectedBooking) {
        console.warn("Booking not found in state for navigation.");
        return;
      }

      navigation.navigate("RateCustomer", {
        customerName: selectedBooking.user.name,
        bookingId: id,
      });

    } catch (error) {
      console.error("Error finishing booking:", error);

      if (error.response) {
        alert(error.response.data?.message || "Server error occurred.");
      } else {
        alert("Network error. Please check your connection.");
      }
    }
  };

  const handleCancel = async (reqId) => {
    try {
      const res = await axios.post(`${BASE_URL}/BookingApi/CancelBooking/${reqId}`);
      if (res.status === 200) {
        setBookings(prev => prev.map(b => b.id === reqId ? { ...b, status: "Cancelled" } : b));
        alert("Booking cancelled successfully!");
      } else {
        alert(res.data.message || "Failed to cancel booking");
      }
    } catch (err) {
      console.error("Error cancelling booking:", err);
      alert("API call failed while cancelling booking.");
    }
  };

  const handleReSchedule = (booking) => {
  // Pass the entire booking object instead of individual properties
  navigation.navigate("HandymanRescheduleBooking", {
    booking: booking
  });
};
  

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#2F80ED" />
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
            {/* Status Filter */}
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

            {/* Day Filter */}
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
            <MaterialCommunityIcons name="inbox-remove-outline" size={64} color="#2F80ED" />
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
              <View style={[styles.statusWrapper, { backgroundColor: getStatusColor(item.status) }]}>
                <Text style={styles.statusIcon}>{getStatusIcon(item.status)}</Text>
                <Text style={styles.statusText}>{item.status}</Text>
              </View>

              {/* Row: Image + Name + Location */}
              <View style={styles.row}>
                <Image 
                  source={getCustomerImageSource(item)} 
                  style={styles.profileImg} 
                />
                <View style={{ marginLeft: 10 }}>
                  <Text style={styles.name}>{item.user.name}</Text>
                  <View style={styles.row}>
                    <MaterialCommunityIcons name="map-marker" size={16} color="#7d7d7d" />
                    <Text style={styles.address}>{item.location}</Text>
                  </View>
                </View>
              </View>

              {/* Services */}
              {item.subservices.map((s, index) => (
                <View key={index} style={styles.rowBetween}>
                  <Text style={styles.normal}>{s.name}</Text>
                  <Text style={styles.price}>Rs {s.price}</Text>
                </View>
              ))}

              {/* Compact Schedule Summary */}
              <View style={styles.scheduleSection}>
                <Text style={styles.title}>Scheduled Slots:</Text>
                {item.dateTimeSlots && item.dateTimeSlots.length > 0 ? (
                  <View style={styles.scheduleCompact}>
                    <View style={styles.scheduleSummaryRow}>
                      <MaterialCommunityIcons name="calendar" size={16} color="#27B0F7" />
                      <Text style={styles.scheduleDate}>
                        {item.dateTimeSlots[0].date}
                        {item.dateTimeSlots.length > 1 && (
                          <Text style={styles.moreDatesIndicator}>
                            {' '}+{item.dateTimeSlots.length - 1} more
                          </Text>
                        )}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.viewScheduleBtn}
                      onPress={() => openScheduleModal(item)}
                    >
                      <MaterialCommunityIcons name="calendar-clock" size={16} color="#FFFFFF" />
                      <Text style={styles.viewScheduleText}>View Full Schedule</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <Text style={styles.noScheduleText}>No dates available</Text>
                )}
              </View>

              <View style={styles.line} />

              {/* Dynamic Buttons Based on Status */}
              <View style={styles.buttonRow}>
                {item.status.toLowerCase() === 'schedule' && (
                  <>
                    <TouchableOpacity style={styles.cancelBtn} onPress={() => handleCancel(item.id)}>
                      <Text style={styles.btnText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.startBtn} onPress={() => handleStart(item.id)}>
                      <Text style={styles.btnText}>Start</Text>
                    </TouchableOpacity>
                  </>
                )}
                {item.status.toLowerCase() === 'ongoing' && (
                  <TouchableOpacity style={styles.finishBtn} onPress={() => handleFinish(item.id)}>
                    <Text style={styles.btnText}>Finish</Text>
                  </TouchableOpacity>
                )}
                {item.status.toLowerCase() === 'completed' && (
                  <View style={styles.completedBtn}>
                    <Text style={styles.completedText}>Completed</Text>
                  </View>
                )}
              </View>

              {item.status.toLowerCase() === 'schedule' && (
                <TouchableOpacity style={styles.rescheduleBtn} onPress={() => handleReSchedule(item)}>
                  <Text style={styles.rescheduleText}>Reschedule</Text>
                </TouchableOpacity>
              )}
            </View>
          ))
        )}
      </ScrollView>

      {/* SCHEDULE MODAL */}
      <Modal
        visible={isModalOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={closeScheduleModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Booking Schedule Details</Text>
              <TouchableOpacity onPress={closeScheduleModal} style={styles.modalCloseBtn}>
                <MaterialCommunityIcons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Modal Body */}
            <ScrollView style={styles.modalBody}>
              {selectedBooking && (
                <>
                  <View style={styles.modalBookingInfo}>
                    <Text style={styles.modalServiceName}>
                      {selectedBooking.subservices.map(s => s.name).join(', ')}
                    </Text>
                    <Text style={styles.modalServiceSubtitle}>Customer's scheduled slots</Text>
                  </View>

                  <View style={styles.modalDatesContainer}>
                    {selectedBooking.dateTimeSlots?.map((dateSlot, dateIndex) => (
                      <View key={dateIndex} style={styles.modalDateGroup}>
                        <View style={styles.modalDateHeader}>
                          <MaterialCommunityIcons name="calendar" size={18} color="#2F80ED" />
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6FBFF",
  },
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
    backgroundColor: '#27B0F7',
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
    color: '#27B0F7',
    fontWeight: '600',
  },
  resultsBold: {
    fontWeight: '800',
    color: '#27B0F7',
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
  
  card: {
    backgroundColor: "#fff",
    margin: 20,
    padding: 20,
    borderRadius: 15,
    elevation: 4,
    position: "relative",
  },
  statusWrapper: {
    position: "absolute",
    right: 15,
    top: 15,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statusIcon: {
    fontSize: 12,
    color: '#fff',
  },
  statusText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 11,
  },
  profileImg: {
    width: 60,
    height: 60,
    borderRadius: 40,
    //borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  name: {
    fontSize: 18,
    fontWeight: "700",
  },
  address: {
    color: "#7d7d7d",
    marginLeft: 3,
  },
  title: {
    marginTop: 15,
    fontSize: 16,
    fontWeight: "700",
  },
  normal: {
    marginLeft: 5,
    fontSize: 15,
  },
  price: {
    color: "#27B0F7",
    fontWeight: "700",
    fontSize: 16,
  },
  total: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: "700",
    color: "#27B0F7",
  },
  
  // Schedule Section
  scheduleSection: {
    marginTop: 5,
  },
  scheduleCompact: {
    marginTop: 8,
    backgroundColor: '#F0F9FF',
    padding: 12,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#27B0F7',
  },
  scheduleSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  scheduleDate: {
    marginLeft: 8,
    fontSize: 15,
    color: '#333',
    fontWeight: '600',
  },
  moreDatesIndicator: {
    fontSize: 13,
    color: '#4CAF50',
    fontWeight: '500',
  },
  viewScheduleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#27B0F7',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 6,
  },
  viewScheduleText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  noScheduleText: {
    marginTop: 8,
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  
  line: {
    height: 1,
    backgroundColor: "#ddd",
    marginVertical: 20,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  cancelBtn: {
    backgroundColor: "#E53935",
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 12,
  },
  startBtn: {
    backgroundColor: "#4CAF50",
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 12,
  },
  finishBtn: {
    backgroundColor: "#27B0F7",
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 12,
  },
  completedBtn: {
    backgroundColor: "#E5E7EB",
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 12,
  },
  btnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  completedText: {
    color: "#4B5563",
    fontWeight: "700",
    fontSize: 16,
  },
 rescheduleBtn: {
  backgroundColor: "#FF9800",
  paddingVertical: 12,
  paddingHorizontal: 16,
  borderRadius: 12,
  marginTop: 15,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
},
rescheduleText: {
  color: "#fff",
  fontSize: 16,
  textAlign: "center",
  fontWeight: "700",
},
  
  // Modal Styles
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
    fontWeight: 'bold',
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  modalBookingInfo: {
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#E0E0E0',
  },
  modalServiceName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 6,
  },
  modalServiceSubtitle: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  modalDatesContainer: {
    gap: 16,
  },
  modalDateGroup: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  modalDateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: '#D0D0D0',
  },
  modalDateValue: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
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
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    gap: 6,
  },
  modalTimeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
});