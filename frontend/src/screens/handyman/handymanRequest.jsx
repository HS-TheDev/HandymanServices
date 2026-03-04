import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, ActivityIndicator, Modal } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { BASE_URL } from '../../config/apiconfig';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HandymanRequest() {

  const navigation = useNavigation();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timers, setTimers] = useState({});
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const parseTimeToSeconds = (timeString) => {
    if (!timeString) return 0;
    const [mm, ss] = timeString.split(":").map(Number);
    return mm * 60 + ss;
  };

  const formatSeconds = (seconds) => {
    const mm = Math.floor(seconds / 60).toString().padStart(2, '0');
    const ss = (seconds % 60).toString().padStart(2, '0');
    return `${mm}:${ss}`;
  };

  const openScheduleModal = (request) => {
    setSelectedRequest(request);
    setIsModalOpen(true);
  };

  const closeScheduleModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedRequest(null), 200);
  };

  /** ACCEPT REQUEST + REFRESH IMMEDIATELY */
  const handleAccept = async (reqId) => {
    try {
      const response = await axios.post(
        `${BASE_URL}/RequestApi/AcceptRequest/${reqId}`
      );

      console.log("ACCEPT RESPONSE:", response.data);
      navigation.navigate('HandymanBookings');

      // Force refresh after accept
      fetchRequests();

    } catch (error) {
      console.log("ACCEPT ERROR:", error);
    }
  };
  
  const handleReject = async (reqId) => {
    try {
      const response = await axios.delete(
        `${BASE_URL}/RequestApi/DeleteRequest/${reqId}`
      );
      console.log("REJECT RESPONSE:", response.data);

      // Force refresh after reject
      fetchRequests();

    } catch (error) {
      console.log("REJECT ERROR:", error);
    }
  }

  /** FETCH REQUESTS ON SCREEN OPEN */
  useEffect(() => {
    fetchRequests();
  }, []);

  /** AUTO REFRESH EVERY 2 SECONDS */
  useEffect(() => {
    const autoRefresh = setInterval(() => {
      fetchRequests();
    }, 2000);

    return () => clearInterval(autoRefresh);
  }, []);

  /** TIMER COUNTDOWN */
  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prev) => {
        const updated = {};
        Object.keys(prev).forEach((id) => {
          updated[id] = prev[id] > 0 ? prev[id] - 1 : 0;
        });
        return updated;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const fetchRequests = async () => {
    try {
      const handymanId = await AsyncStorage.getItem("handymanId");
      console.log('Fetching requests...');
      const response = await axios.get(
        `${BASE_URL}/RequestApi/ValidRequests?handymanId=${handymanId}`
      );

      setRequests(response.data);

      const initialTimers = {};
      response.data.forEach((req) => {
        initialTimers[req.id] = parseTimeToSeconds(req.remainingTime);
      });

      setTimers(initialTimers);

    } catch (error) {
      console.log('API Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#4AB5FF" />
      </View>
    );
  }
  
  if (requests.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: '#F5F5F5', padding: 20 }}>

        {/* Back Button */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{
            position: 'absolute',
            top: 20,
            left: 20,
            padding: 6,
            zIndex: 5,
          }}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={30}
            color="#0096FF"
          />
        </TouchableOpacity>

        {/* Empty State */}
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <MaterialCommunityIcons
            name="inbox-remove-outline"
            size={64}
            color="#4AB5FF"
          />
          <Text style={{ marginTop: 12, fontSize: 18, color: '#333', fontWeight: '600' }}>
            No Requests available
          </Text>
          <Text style={{ marginTop: 6, fontSize: 14, color: '#666' }}>
            You're all caught up 🎉
          </Text>
        </View>

      </View>
    );
  }

  return (
    <View style={styles.container}>
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {requests.length === 0 ? "No Requests Available" : "Requests"}
        </Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView>
        {requests.map((item) => (
          <View key={item.id} style={styles.card}>
            
            {/* URGENT BADGE */}
            {item.isUrgent && (
              <View style={styles.urgentBadge}>
                <MaterialCommunityIcons name="lightning-bolt" size={16} color="#FFFFFF" />
                <Text style={styles.urgentBadgeText}>URGENT REQUEST</Text>
              </View>
            )}

            {/* USER INFO */}
            <View style={styles.row}>
              {item.user?.img ? (
                <Image source={{ uri: item.user.img }} style={styles.avatar} />
              ) : (
                <View style={styles.avatar} />
              )}

              <View style={styles.info}>
                <Text style={styles.name}>{item.user?.name}</Text>
                <View style={styles.locationRow}>
                  <MaterialCommunityIcons name="map-marker" size={14} color="#4A4A4A" />
                  <Text style={styles.locationText}>{item.location}</Text>
                </View>
              </View>
            </View>

            {/* SERVICES */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Services Requested:</Text>
              
              {item.subservices?.map((sub, index) => (
                <View key={index} style={styles.serviceItemContainer}>
                  <View style={styles.serviceNameRow}>
                    <MaterialCommunityIcons name="wrench" size={16} color="#4AB5FF" />
                    <Text style={styles.serviceName}>{sub.name}</Text>
                  </View>
                  
                  <View style={styles.priceContainer}>
                    {/* Original Price */}
                    {sub.originalPrice !== null && (
                      <View style={styles.priceRow}>
                        <Text style={styles.priceLabel}>Your Price:</Text>
                        <Text style={[
                          styles.priceValue,
                          sub.offeredPrice !== null && styles.strikethrough
                        ]}>
                          Rs. {sub.originalPrice.toFixed(2)}
                        </Text>
                      </View>
                    )}
                    
                    {/* Offered Price (only if not null) */}
                    {sub.offeredPrice !== null && (
                      <View style={styles.offeredPriceRow}>
                        <MaterialCommunityIcons name="tag" size={14} color="#4CAF50" />
                        <Text style={styles.offeredLabel}>Customer Offer:</Text>
                        <Text style={styles.offeredValue}>
                          Rs. {sub.offeredPrice.toFixed(2)}
                        </Text>
                      </View>
                    )}

                    {/* Urgent Indicator */}
                    {sub.isUrgent && (
                      <View style={styles.urgentPriceNote}>
                        <MaterialCommunityIcons name="information" size={12} color="#FF9800" />
                        <Text style={styles.urgentPriceText}>2x rate applies</Text>
                      </View>
                    )}
                  </View>
                </View>
              ))}
            </View>

            {/* COMPACT SCHEDULE SUMMARY */}
            <View style={styles.section}>
              {item.dateTimeSlots && item.dateTimeSlots.length > 0 ? (
                <View style={styles.scheduleCompact}>
                  <View style={styles.scheduleSummaryRow}>
                    <MaterialCommunityIcons name="calendar" size={16} color="#4AB5FF" />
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

            {/* TIMER */}
            <View style={styles.timeRow}>
              <MaterialCommunityIcons name="clock-outline" size={18} color="#4A4A4A" />
              <Text style={styles.timeText}>
                Remaining Time: {formatSeconds(timers[item.id] || 0)}
              </Text>
            </View>

            {/* BUTTONS */}
            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.rejectBtn} onPress={() => handleReject(item.id)}>
                <MaterialCommunityIcons name="close" size={18} color="#FFFFFF" />
                <Text style={styles.btnText}>Reject</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.acceptBtn} onPress={() => handleAccept(item.id)}>
                <MaterialCommunityIcons name="check" size={18} color="#FFFFFF" />
                <Text style={styles.btnText}>Accept</Text>
              </TouchableOpacity>
            </View>

          </View>
        ))}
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
              <Text style={styles.modalTitle}>Requested Schedule</Text>
              <TouchableOpacity onPress={closeScheduleModal} style={styles.modalCloseBtn}>
                <MaterialCommunityIcons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Modal Body */}
            <ScrollView style={styles.modalBody}>
              {selectedRequest && (
                <>
                  <View style={styles.modalRequestInfo}>
                    <Text style={styles.modalServiceName}>{selectedRequest.servicename}</Text>
                    <Text style={styles.modalServiceSubtitle}>Customer's preferred dates and time slots</Text>
                  </View>

                  <View style={styles.modalDatesContainer}>
                    {selectedRequest.dateTimeSlots?.map((dateSlot, dateIndex) => (
                      <View key={dateIndex} style={styles.modalDateGroup}>
                        <View style={styles.modalDateHeader}>
                          <MaterialCommunityIcons name="calendar" size={18} color="#4AB5FF" />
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
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: {
    backgroundColor: '#4ECAEF',
    paddingVertical: 18,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: 'bold' },
  card: {
    backgroundColor: '#FFFFFF',
    margin: 15,
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  urgentBadge: {
    backgroundColor: '#DC2626',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 12,
    gap: 6,
  },
  urgentBadgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 55, height: 55, borderRadius: 40, backgroundColor: '#D8D8D8' },
  info: { marginLeft: 12, flex: 1 },
  name: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  locationText: { marginLeft: 6, color: '#666', fontSize: 13, flex: 1 },

  section: { marginTop: 15 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  
  // Service Item with Prices
  serviceItemContainer: {
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#4AB5FF',
  },
  serviceNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  serviceName: {
    marginLeft: 8,
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  priceContainer: {
    marginLeft: 24,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  priceLabel: {
    fontSize: 13,
    color: '#666',
    marginRight: 8,
  },
  priceValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  strikethrough: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  offeredPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginTop: 4,
  },
  offeredLabel: {
    fontSize: 13,
    color: '#2E7D32',
    marginLeft: 6,
    marginRight: 8,
    fontWeight: '600',
  },
  offeredValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1B5E20',
  },
  urgentPriceNote: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  urgentPriceText: {
    fontSize: 11,
    color: '#F57C00',
    fontStyle: 'italic',
  },

  // Compact Schedule Summary
  scheduleCompact: {
    marginTop: 8,
    backgroundColor: '#F0F9FF',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#4AB5FF',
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
    backgroundColor: '#4AB5FF',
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

  timeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  timeText: { marginLeft: 6, fontSize: 15, color: '#4A4A4A' },

  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18 },
  rejectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E53935',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 15,
  },
  acceptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 15,
  },
  btnText: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold', marginLeft: 6 },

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
    backgroundColor: '#4AB5FF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalCloseBtn: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  modalRequestInfo: {
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#E0E0E0',
  },
  modalServiceName: {
    fontSize: 18,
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
    backgroundColor: '#4AB5FF',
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