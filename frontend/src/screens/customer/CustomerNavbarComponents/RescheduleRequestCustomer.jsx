import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, ActivityIndicator, Alert } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { BASE_URL } from '../../../config/apiconfig';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function RescheduleRequestCustomer() {
  const navigation = useNavigation();
  const route = useRoute();
  const [rescheduleData, setRescheduleData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchRescheduleRequest();
  }, []);

  const fetchRescheduleRequest = async () => {
    try {
      const customerId = await AsyncStorage.getItem('customerId');
      if (!customerId) {
        Alert.alert('Error', 'Customer ID not found. Please login again.');
        navigation.goBack();
        return;
      }

      const response = await axios.get(
        `${BASE_URL}/RequestApi/RescheduleRequest/customerId?customerId=${customerId}`
      );

      // Find the specific booking if bookingId is passed
      const bookingId = route.params?.bookingId;
      if (bookingId && response.data.length > 0) {
        const specificBooking = response.data.find(booking => booking.id === bookingId);
        setRescheduleData(specificBooking || response.data[0]);
      } else {
        setRescheduleData(response.data[0]);
      }
    } catch (error) {
      console.error('Error fetching reschedule request:', error);
      Alert.alert('Error', 'Failed to load reschedule request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptReschedule = async () => {
    Alert.alert(
      'Accept Reschedule',
      'Are you sure you want to accept this reschedule request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: async () => {
            setProcessing(true);
            try {
              // Replace with your actual API endpoint for accepting reschedule
              const response = await axios.post(
                `${BASE_URL}/BookingApi/AcceptReschedule/${rescheduleData.id}`
              );

              if (response.status === 200) {
                Alert.alert('Success', 'Reschedule request accepted successfully!', [
                  { text: 'OK', onPress: () => navigation.goBack() }
                ]);
              } else {
                Alert.alert('Error', response.data.message || 'Failed to accept reschedule');
              }
            } catch (error) {
              console.error('Error accepting reschedule:', error);
              Alert.alert('Error', 'Failed to accept reschedule. Please try again.');
            } finally {
              setProcessing(false);
            }
          }
        }
      ]
    );
  };

  const handleRejectReschedule = async () => {
    Alert.alert(
      'Reject Reschedule',
      'Are you sure you want to reject this reschedule request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            setProcessing(true);
            try {
              // Replace with your actual API endpoint for rejecting reschedule
              const response = await axios.post(
                `${BASE_URL}/BookingApi/RejectReschedule/${rescheduleData.id}`
              );

              if (response.status === 200) {
                Alert.alert('Success', 'Reschedule request rejected.', [
                  { text: 'OK', onPress: () => navigation.goBack() }
                ]);
              } else {
                Alert.alert('Error', response.data.message || 'Failed to reject reschedule');
              }
            } catch (error) {
              console.error('Error rejecting reschedule:', error);
              Alert.alert('Error', 'Failed to reject reschedule. Please try again.');
            } finally {
              setProcessing(false);
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#9C27B0" />
        <Text style={styles.loadingText}>Loading reschedule request...</Text>
      </View>
    );
  }

  if (!rescheduleData) {
    return (
      <View style={styles.errorContainer}>
        <MaterialCommunityIcons name="calendar-alert" size={64} color="#E53935" />
        <Text style={styles.errorTitle}>No Reschedule Request Found</Text>
        <Text style={styles.errorText}>This booking doesn't have any reschedule requests.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reschedule Request</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Alert Banner */}
        <View style={styles.alertBanner}>
          <MaterialCommunityIcons name="calendar-refresh" size={24} color="#9C27B0" />
          <View style={styles.alertTextContainer}>
            <Text style={styles.alertTitle}>Reschedule Request Pending</Text>
            <Text style={styles.alertText}>
              The handyman has requested to reschedule this booking. Please review the new proposed schedule below.
            </Text>
          </View>
        </View>

        {/* Handyman Info Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Handyman Information</Text>
          <View style={styles.handymanInfo}>
            <Image
              source={
                rescheduleData.user?.img
                  ? { uri: `data:${rescheduleData.user.imageContentType};base64,${rescheduleData.user.img}` }
                  : require("../../../../assets/images/default_avatar.png")
              }
              style={styles.profileImage}
            />
            <View style={styles.handymanDetails}>
              <Text style={styles.handymanName}>{rescheduleData.user?.name || 'Handyman'}</Text>
              <Text style={styles.serviceName}>{rescheduleData.servicename}</Text>
            </View>
          </View>
        </View>

        {/* Location Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Service Location</Text>
          <View style={styles.locationRow}>
            <MaterialCommunityIcons name="map-marker" size={22} color="#9C27B0" />
            <Text style={styles.locationText}>{rescheduleData.location}</Text>
          </View>
        </View>

        {/* Services & Pricing Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Services & Pricing</Text>
          {rescheduleData.subservices.map((service, index) => (
            <View key={index} style={styles.serviceRow}>
              <View style={styles.serviceInfo}>
                <MaterialCommunityIcons name="check-circle" size={18} color="#2ECC71" />
                <Text style={styles.serviceName}>{service.name}</Text>
              </View>
              <Text style={styles.servicePrice}>Rs {service.price}</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalAmount}>
              Rs {rescheduleData.subservices.reduce((sum, s) => sum + s.price, 0)}
            </Text>
          </View>
        </View>

        {/* Proposed Schedule Card */}
        <View style={styles.card}>
          <View style={styles.scheduleHeader}>
            <MaterialCommunityIcons name="calendar-clock" size={24} color="#9C27B0" />
            <Text style={styles.cardTitle}>Proposed New Schedule</Text>
          </View>
          {rescheduleData.dateTimeSlots?.map((dateSlot, dateIndex) => (
            <View key={dateIndex} style={styles.dateGroup}>
              <View style={styles.dateHeader}>
                <MaterialCommunityIcons name="calendar" size={20} color="#9C27B0" />
                <Text style={styles.dateText}>{dateSlot.date}</Text>
              </View>
              <View style={styles.slotsContainer}>
                {dateSlot.slots?.map((slot, slotIndex) => (
                  <View key={slotIndex} style={styles.timeSlot}>
                    <MaterialCommunityIcons name="clock-outline" size={16} color="#9C27B0" />
                    <Text style={styles.timeText}>
                      {slot.startTime} - {slot.endTime}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.rejectBtn]}
            onPress={handleRejectReschedule}
            disabled={processing}
          >
            {processing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <MaterialCommunityIcons name="close-circle" size={20} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>Reject</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.acceptBtn]}
            onPress={handleAcceptReschedule}
            disabled={processing}
          >
            {processing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <MaterialCommunityIcons name="check-circle" size={20} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>Accept</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Bottom Spacing */}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6FBFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F6FBFF',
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
    backgroundColor: '#F6FBFF',
    padding: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 16,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#27B0F7',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#9C27B0',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    elevation: 4,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  scrollView: {
    flex: 1,
  },

  // Alert Banner
  alertBanner: {
    flexDirection: 'row',
    backgroundColor: '#F3E5F5',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#9C27B0',
    elevation: 2,
  },
  alertTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#7B1FA2',
    marginBottom: 4,
  },
  alertText: {
    fontSize: 13,
    color: '#6A1B9A',
    lineHeight: 18,
  },

  // Cards
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },

  // Handyman Info
  handymanInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 10,
  },
  profileImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#9C27B0',
  },
  handymanDetails: {
    flex: 1,
  },
  handymanName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  serviceName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9C27B0',
  },

  // Location
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3E5F5',
    padding: 12,
    borderRadius: 10,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    color: '#334155',
    marginLeft: 8,
    fontWeight: '600',
  },

  // Services
  serviceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#F8FAFC',
    marginBottom: 8,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#9C27B0',
  },
  serviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  servicePrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#9C27B0',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 2,
    borderTopColor: '#E2E8F0',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '800',
    color: '#9C27B0',
  },

  // Schedule
  scheduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateGroup: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 2,
    borderBottomColor: '#E2E8F0',
  },
  dateText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#9C27B0',
    marginLeft: 8,
  },
  slotsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#9C27B0',
  },
  timeText: {
    color: '#9C27B0',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },

  // Action Buttons
  actionContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    elevation: 4,
    gap: 8,
  },
  acceptBtn: {
    backgroundColor: '#2ECC71',
  },
  rejectBtn: {
    backgroundColor: '#E53935',
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});