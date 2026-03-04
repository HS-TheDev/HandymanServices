import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import { BASE_URL } from '../../config/apiconfig';

export default function HandymanRescheduleBooking() {
  const navigation = useNavigation();
  const route = useRoute();
  const { booking } = route.params || {};

  // Check if booking data exists
  useEffect(() => {
    if (!booking) {
      Alert.alert('Error', 'No booking data found', [
        {
          text: 'OK',
          onPress: () => navigation.goBack()
        }
      ]);
    } else {
      // DEBUG: Log the booking structure to understand the data
      console.log('📋 BOOKING DATA STRUCTURE:', JSON.stringify(booking, null, 2));
      console.log('📅 DATE TIME SLOTS:', JSON.stringify(booking.dateTimeSlots, null, 2));
    }
  }, [booking, navigation]);

  const [dateTimeSlots, setDateTimeSlots] = useState([]);
  const [isInitializing, setIsInitializing] = useState(true);

  // Helper function to get day ID
  const getDayId = (dateStr) => {
    // Extract date part if it includes time
    const datePart = dateStr.includes(' ') ? dateStr.split(' ')[0] : dateStr;
    const date = new Date(datePart);
    const dayOfWeek = date.getDay();
    // Sunday=1, Monday=2, ..., Saturday=7
    return dayOfWeek + 1;
  };

  // Initialize and fetch slot IDs
  useEffect(() => {
    const initializeSlots = async () => {
      if (!booking?.dateTimeSlots) {
        console.warn('⚠️ No dateTimeSlots found in booking');
        setIsInitializing(false);
        return;
      }

      console.log('🔄 INITIALIZING SLOTS - Starting process...');

      try {
        // Map through existing slots and fetch slot_id for each
        const slotsWithIds = await Promise.all(
          booking.dateTimeSlots.map(async (dateSlot, dateIndex) => {
            console.log(`\n📆 Processing Date ${dateIndex + 1}:`, dateSlot.date);
            console.log(`   Existing slots:`, dateSlot.slots);

            const dayId = getDayId(dateSlot.date);
            console.log(`   Calculated dayId:`, dayId);
            
            try {
              // Fetch available slots for this date to get slot_id
              const apiUrl = `${BASE_URL}/RequestApi/AvailableSlots`;
              const params = {
                date: dateSlot.date,
                dayId: dayId,
                reqId: booking.id
              };
              
              console.log(`   🌐 Fetching from API:`, apiUrl);
              console.log(`   📤 Request params:`, params);

              const response = await axios.get(apiUrl, { params });
              
              console.log(`   ✅ API Response:`, response.data);

              const availableSlotsMap = response.data || [];
              
              // Map existing slots to include slot_id
              const slotsWithId = dateSlot.slots.map((slot, slotIndex) => {
                console.log(`\n      🔍 Matching slot ${slotIndex + 1}:`, slot);
                console.log(`         Looking for: ${slot.startTime} - ${slot.endTime}`);

                // Find matching slot by time
                // IMPORTANT: Check if the API returns slot_start/slot_end or startTime/endTime
                const matchingSlot = availableSlotsMap.find(
                  availSlot => {
                    const isMatch = 
                      availSlot.slot_start === slot.startTime && 
                      availSlot.slot_end === slot.endTime;
                    
                    if (isMatch) {
                      console.log(`         ✅ MATCH FOUND:`, availSlot);
                    }
                    
                    return isMatch;
                  }
                );

                if (!matchingSlot) {
                  console.warn(`         ⚠️ NO MATCH FOUND for ${slot.startTime} - ${slot.endTime}`);
                  console.warn(`         Available slots were:`, availableSlotsMap);
                }
                
                const resultSlot = {
                  ...slot,
                  slot_id: matchingSlot?.slot_id || slot.slot_id || null
                };

                console.log(`         📝 Result slot:`, resultSlot);
                
                return resultSlot;
              });

              console.log(`   ✅ All slots processed for date ${dateSlot.date}:`, slotsWithId);

              return {
                ...dateSlot,
                slots: slotsWithId
              };
            } catch (error) {
              console.error(`   ❌ Error fetching slots for date ${dateSlot.date}:`, error);
              console.error(`   Error response:`, error.response?.data);
              // Return original slots if fetch fails
              return dateSlot;
            }
          })
        );

        console.log('\n✅ ALL SLOTS INITIALIZED:', slotsWithIds);
        setDateTimeSlots(slotsWithIds);
      } catch (error) {
        console.error('❌ Error initializing slots:', error);
        setDateTimeSlots(booking?.dateTimeSlots || []);
      } finally {
        setIsInitializing(false);
        console.log('🏁 Initialization complete');
      }
    };

    initializeSlots();
  }, [booking]);

  // Track changes to be sent to backend
  const [pendingChanges, setPendingChanges] = useState({
    slotsToDelete: [], // Array of {dateIndex, slotIndex, date, slot_id}
    slotsToAdd: [], // Array of {date, slotIds: []}
    newDates: [] // Array of {date, slotIds: []}
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedDateIndex, setSelectedDateIndex] = useState(null);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [selectedSlotIds, setSelectedSlotIds] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  // New state for Add New Date modal
  const [isAddDateModalOpen, setIsAddDateModalOpen] = useState(false);
  const [newDateInput, setNewDateInput] = useState('');
  const [newDateAvailableSlots, setNewDateAvailableSlots] = useState([]);
  const [isLoadingNewDateSlots, setIsLoadingNewDateSlots] = useState(false);
  const [selectedNewDateSlotIds, setSelectedNewDateSlotIds] = useState([]);

  const handleDeleteSlot = (dateIndex, slotIndex) => {
    const dateSlot = dateTimeSlots[dateIndex];
    const slot = dateSlot.slots[slotIndex];

    console.log('\n🗑️ DELETE SLOT ATTEMPT');
    console.log('   Date Index:', dateIndex);
    console.log('   Slot Index:', slotIndex);
    console.log('   Date:', dateSlot.date);
    console.log('   Slot data:', slot);
    console.log('   Slot ID:', slot.slot_id);
    console.log('   Slot ID type:', typeof slot.slot_id);

    Alert.alert(
      'Delete Slot',
      'Are you sure you want to delete this time slot?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // Check if slot_id exists and is valid
            // FIXED: Check for both null and undefined
            if (!slot.slot_id || slot.slot_id === null || slot.slot_id === undefined) {
              console.error('❌ SLOT ID VALIDATION FAILED');
              console.error('   Full slot data:', JSON.stringify(slot, null, 2));
              console.error('   All slots for this date:', JSON.stringify(dateSlot.slots, null, 2));
              
              Alert.alert(
                'Error', 
                'Cannot delete: Slot ID is missing. This might be because:\n\n' +
                '1. The booking data from backend is incomplete\n' +
                '2. The slot times don\'t match available slots\n' +
                '3. Network error during initialization\n\n' +
                'Please go back and try again, or contact support if the issue persists.',
                [
                  {
                    text: 'Go Back',
                    onPress: () => navigation.goBack()
                  },
                  {
                    text: 'Try Refresh',
                    onPress: () => {
                      // Force re-initialization
                      setIsInitializing(true);
                      // Re-trigger the useEffect by updating a dependency
                      setDateTimeSlots([...dateTimeSlots]);
                    }
                  }
                ]
              );
              return;
            }

            const dateOnly = dateSlot.date.includes(' ')
              ? dateSlot.date.split(' ')[0]
              : dateSlot.date;

            console.log('✅ Proceeding with deletion');
            console.log('   Date (normalized):', dateOnly);
            console.log('   Slot ID to delete:', slot.slot_id);

            // Add to pending deletions
            setPendingChanges(prev => {
              const updated = {
                ...prev,
                slotsToDelete: [
                  ...prev.slotsToDelete,
                  {
                    dateIndex,
                    slotIndex,
                    date: dateOnly,
                    slot_id: slot.slot_id
                  }
                ]
              };
              console.log('📝 Updated pending changes:', updated);
              return updated;
            });

            // Update local state immediately for UI
            setDateTimeSlots(prev => {
              const updated = [...prev];
              updated[dateIndex].slots.splice(slotIndex, 1);

              if (updated[dateIndex].slots.length === 0) {
                console.log('⚠️ No more slots for this date, removing date entry');
                updated.splice(dateIndex, 1);
              }

              console.log('📝 Updated dateTimeSlots:', updated);
              return updated;
            });

            Alert.alert('Success', 'Slot marked for deletion. Click "Send Reschedule Request" to confirm.');
          }
        }
      ]
    );
  };

  const handleAddSlot = async (dateIndex) => {
    console.log('\n➕ ADD SLOT - Opening modal for date index:', dateIndex);
    
    setSelectedDateIndex(dateIndex);
    setSelectedSlotIds([]);
    setIsLoadingSlots(true);
    setIsModalOpen(true);

    const dateSlot = dateTimeSlots[dateIndex];
    const selectedDate = dateSlot.date;
    const dayId = getDayId(selectedDate);

    console.log('   Selected date:', selectedDate);
    console.log('   Day ID:', dayId);

    try {
      const apiUrl = `${BASE_URL}/RequestApi/AvailableSlots`;
      const params = {
        date: selectedDate,
        dayId: dayId,
        reqId: booking.id
      };

      console.log('🌐 Fetching available slots');
      console.log('   URL:', apiUrl);
      console.log('   Params:', params);

      const response = await axios.get(apiUrl, { params });

      console.log('✅ Available slots received:', response.data);
      setAvailableSlots(response.data || []);
    } catch (error) {
      console.error('❌ Error fetching available slots:', error);
      console.error('   Error response:', error.response?.data);
      Alert.alert('Error', 'Failed to load available time slots. Please try again.');
      setIsModalOpen(false);
    } finally {
      setIsLoadingSlots(false);
    }
  };

  const handleSlotCheckboxChange = (slotId) => {
    console.log('☑️ Checkbox toggled for slot ID:', slotId);
    
    setSelectedSlotIds(prev => {
      const updated = prev.includes(slotId)
        ? prev.filter(id => id !== slotId)
        : [...prev, slotId];
      
      console.log('   Updated selected slots:', updated);
      return updated;
    });
  };

  const handleSaveSelectedSlots = () => {
    console.log('\n💾 SAVE SELECTED SLOTS');
    console.log('   Selected slot IDs:', selectedSlotIds);

    if (selectedSlotIds.length === 0) {
      Alert.alert('Error', 'Please select at least one time slot');
      return;
    }

    const dateSlot = dateTimeSlots[selectedDateIndex];
    const selectedDate = dateSlot.date;

    console.log('   Date:', selectedDate);
    console.log('   Date index:', selectedDateIndex);

    // Add to pending additions
    setPendingChanges(prev => {
      const existingDateIndex = prev.slotsToAdd.findIndex(
        item => item.date === selectedDate
      );

      let updated;
      if (existingDateIndex >= 0) {
        // Date already exists, merge slot IDs
        console.log('   ℹ️ Date already in pending additions, merging slots');
        updated = { ...prev };
        updated.slotsToAdd = [...prev.slotsToAdd];
        updated.slotsToAdd[existingDateIndex].slotIds = [
          ...updated.slotsToAdd[existingDateIndex].slotIds,
          ...selectedSlotIds
        ];
      } else {
        // New date
        console.log('   ℹ️ Adding new date to pending additions');
        updated = {
          ...prev,
          slotsToAdd: [
            ...prev.slotsToAdd,
            { date: selectedDate, slotIds: selectedSlotIds }
          ]
        };
      }

      console.log('   Updated pending changes:', updated);
      return updated;
    });

    // Update local state with new slots for UI
    const selectedSlotObjects = availableSlots.filter(slot =>
      selectedSlotIds.includes(slot.slot_id)
    );

    console.log('   Selected slot objects:', selectedSlotObjects);

    setDateTimeSlots(prev => {
      const updated = [...prev];
      selectedSlotObjects.forEach(slot => {
        // Check if slot already exists
        const slotExists = updated[selectedDateIndex].slots.some(
          s => s.slot_id === slot.slot_id
        );

        if (!slotExists) {
          console.log('   ➕ Adding slot to UI:', slot);
          updated[selectedDateIndex].slots.push({
            startTime: slot.slot_start,
            endTime: slot.slot_end,
            slot_id: slot.slot_id // CRITICAL: Ensure slot_id is included
          });
        } else {
          console.log('   ⚠️ Slot already exists, skipping:', slot);
        }
      });
      
      console.log('   Updated dateTimeSlots:', updated);
      return updated;
    });

    Alert.alert('Success', `${selectedSlotIds.length} slot(s) marked for addition. Click "Send Reschedule Request" to confirm.`);
    closeModal();
  };

  const handleAddNewDate = () => {
    console.log('➕ ADD NEW DATE - Opening modal');
    setIsAddDateModalOpen(true);
    setNewDateInput('');
    setNewDateAvailableSlots([]);
    setSelectedNewDateSlotIds([]);
  };

  const handleFetchNewDateSlots = async () => {
    console.log('\n🔍 FETCH NEW DATE SLOTS');
    console.log('   Input date:', newDateInput);

    if (!newDateInput) {
      Alert.alert('Error', 'Please enter a date');
      return;
    }

    // Validate date format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(newDateInput)) {
      console.warn('   ⚠️ Invalid date format');
      Alert.alert('Error', 'Please enter date in YYYY-MM-DD format');
      return;
    }

    // Check if date is in the past
    const selectedDate = new Date(newDateInput);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      console.warn('   ⚠️ Date is in the past');
      Alert.alert('Error', 'Cannot select a date in the past');
      return;
    }

    setIsLoadingNewDateSlots(true);
    const dayId = getDayId(newDateInput);

    console.log('   Day ID:', dayId);

    try {
      const apiUrl = `${BASE_URL}/RequestApi/AvailableSlots`;
      const params = {
        date: newDateInput,
        dayId: dayId,
        reqId: booking.id
      };

      console.log('🌐 Fetching slots for new date');
      console.log('   URL:', apiUrl);
      console.log('   Params:', params);

      const response = await axios.get(apiUrl, { params });

      console.log('✅ Slots received:', response.data);
      setNewDateAvailableSlots(response.data || []);

      if (!response.data || response.data.length === 0) {
        Alert.alert('Info', 'No available slots found for this date');
      }
    } catch (error) {
      console.error('❌ Error fetching available slots for new date:', error);
      console.error('   Error response:', error.response?.data);
      Alert.alert('Error', 'Failed to load available time slots. Please try again.');
    } finally {
      setIsLoadingNewDateSlots(false);
    }
  };

  const handleNewDateSlotCheckboxChange = (slotId) => {
    console.log('☑️ New date checkbox toggled for slot ID:', slotId);
    
    setSelectedNewDateSlotIds(prev => {
      const updated = prev.includes(slotId)
        ? prev.filter(id => id !== slotId)
        : [...prev, slotId];
      
      console.log('   Updated selected slots:', updated);
      return updated;
    });
  };

  const handleSaveNewDate = () => {
    console.log('\n💾 SAVE NEW DATE');
    console.log('   Date:', newDateInput);
    console.log('   Selected slot IDs:', selectedNewDateSlotIds);

    if (selectedNewDateSlotIds.length === 0) {
      Alert.alert('Error', 'Please select at least one time slot');
      return;
    }

    // Add to pending new dates
    setPendingChanges(prev => {
      const updated = {
        ...prev,
        newDates: [
          ...prev.newDates,
          {
            date: newDateInput,
            slotIds: selectedNewDateSlotIds
          }
        ]
      };
      
      console.log('   Updated pending changes:', updated);
      return updated;
    });

    // Update local state with the new date and slots for UI
    const selectedSlotObjects = newDateAvailableSlots.filter(slot =>
      selectedNewDateSlotIds.includes(slot.slot_id)
    );

    console.log('   Selected slot objects:', selectedSlotObjects);

    const newDateSlot = {
      date: newDateInput,
      slots: selectedSlotObjects.map(slot => ({
        startTime: slot.slot_start,
        endTime: slot.slot_end,
        slot_id: slot.slot_id // CRITICAL: Ensure slot_id is included
      }))
    };

    console.log('   New date slot object:', newDateSlot);

    setDateTimeSlots(prev => {
      const updated = [...prev, newDateSlot];
      console.log('   Updated dateTimeSlots:', updated);
      return updated;
    });

    Alert.alert('Success', `New date marked for addition with ${selectedNewDateSlotIds.length} slot(s). Click "Send Reschedule Request" to confirm.`);
    closeAddDateModal();
  };

  const closeAddDateModal = () => {
    console.log('❌ Closing add new date modal');
    setIsAddDateModalOpen(false);
    setNewDateInput('');
    setNewDateAvailableSlots([]);
    setSelectedNewDateSlotIds([]);
  };

  const handleSaveChanges = async () => {
    console.log('\n💾 SAVE ALL CHANGES TO BACKEND');
    console.log('📊 Current state:');
    console.log('   Date time slots:', dateTimeSlots);
    console.log('   Pending changes:', pendingChanges);

    if (dateTimeSlots.length === 0) {
      Alert.alert('Error', 'Please add at least one date with time slots.');
      return;
    }

    const hasChanges =
      pendingChanges.slotsToDelete.length > 0 ||
      pendingChanges.slotsToAdd.length > 0 ||
      pendingChanges.newDates.length > 0;

    if (!hasChanges) {
      console.log('ℹ️ No changes detected');
      Alert.alert('Info', 'No changes to save.');
      return;
    }

    Alert.alert(
      'Confirm Reschedule',
      `You have:\n` +
      `- ${pendingChanges.slotsToDelete.length} slot(s) to delete\n` +
      `- ${pendingChanges.slotsToAdd.length} existing date(s) with new slots\n` +
      `- ${pendingChanges.newDates.length} new date(s) to add\n\n` +
      `Are you sure you want to send the reschedule request?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            setIsSaving(true);
            console.log('🚀 Starting backend operations...');

            try {
              // 1. Delete slots
              console.log('\n🗑️ STEP 1: Deleting slots');
              for (let i = 0; i < pendingChanges.slotsToDelete.length; i++) {
                const deletion = pendingChanges.slotsToDelete[i];
                console.log(`   Deleting slot ${i + 1}/${pendingChanges.slotsToDelete.length}:`, deletion);
                
                const deleteUrl = `${BASE_URL}/RequestApi/DeleteRequestSlot`;
                const deleteParams = {
                  reqId: booking.id,
                  serviceDate: deletion.date,
                  slotId: deletion.slot_id
                };

                console.log('   URL:', deleteUrl);
                console.log('   Params:', deleteParams);

                await axios.delete(deleteUrl, { params: deleteParams });
                console.log('   ✅ Deleted successfully');
              }

              // 2. Add slots to existing dates
              console.log('\n➕ STEP 2: Adding slots to existing dates');
              for (let i = 0; i < pendingChanges.slotsToAdd.length; i++) {
                const addition = pendingChanges.slotsToAdd[i];
                console.log(`   Adding to date ${i + 1}/${pendingChanges.slotsToAdd.length}:`, addition);
                
                const slotsToAdd = addition.slotIds.map(slotId => ({
                  ServiceDate: addition.date,
                  SlotId: slotId
                }));

                console.log('   Slots to add:', slotsToAdd);

                const addUrl = `${BASE_URL}/RequestApi/UpdateRequestSlots`;
                console.log('   URL:', addUrl);

                await axios.post(
                  addUrl,
                  slotsToAdd,
                  {
                    params: {
                      reqId: booking.id,
                    }
                  }
                );
                console.log('   ✅ Added successfully');
              }

              // 3. Add new dates with slots
              console.log('\n📅 STEP 3: Adding new dates');
              for (let i = 0; i < pendingChanges.newDates.length; i++) {
                const newDate = pendingChanges.newDates[i];
                console.log(`   Adding new date ${i + 1}/${pendingChanges.newDates.length}:`, newDate);

                const newDateData = {
                  ServiceDate: newDate.date,
                  SlotIds: newDate.slotIds
                };

                console.log('   Data:', newDateData);

                const newDateUrl = `${BASE_URL}/RequestApi/AddNewDate`;
                console.log('   URL:', newDateUrl);

                await axios.post(
                  newDateUrl,
                  newDateData,
                  {
                    params: {
                      reqId: booking.id
                    }
                  }
                );
                console.log('   ✅ Added successfully');
              }

              // 4. Update status to "Reschedule"
              console.log('\n📝 STEP 4: Updating request status');
              const statusUrl = `${BASE_URL}/RequestApi/UpdateRequestStatus`;
              const statusParams = {
                reqId: booking.id,
                reschby: "Handyman"
              };

              console.log('   URL:', statusUrl);
              console.log('   Params:', statusParams);

              await axios.put(statusUrl, null, { params: statusParams });
              console.log('   ✅ Status updated successfully');

              console.log('\n✅ ALL OPERATIONS COMPLETED SUCCESSFULLY');
              Alert.alert('Success', 'Reschedule request sent successfully!');

              // Clear pending changes
              setPendingChanges({
                slotsToDelete: [],
                slotsToAdd: [],
                newDates: []
              });

              navigation.goBack();
            } catch (error) {
              console.error('\n❌ ERROR DURING SAVE OPERATION');
              console.error('   Error:', error);
              console.error('   Error response:', error.response?.data);
              console.error('   Error status:', error.response?.status);
              
              Alert.alert(
                'Error', 
                error.response?.data?.message || 
                error.response?.data?.Message || 
                'Failed to send reschedule request. Please try again.'
              );
            } finally {
              setIsSaving(false);
            }
          }
        }
      ]
    );
  };

  const formatDate = (dateStr) => {
    const datePart = dateStr.includes(' ') ? dateStr.split(' ')[0] : dateStr;
    const date = new Date(datePart);
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const closeModal = () => {
    console.log('❌ Closing available slots modal');
    setIsModalOpen(false);
    setAvailableSlots([]);
    setSelectedDateIndex(null);
    setSelectedSlotIds([]);
  };

  if (!booking) {
    return null;
  }

  // Show loading while fetching slot IDs
  if (isInitializing) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F6FBFF' }}>
        <ActivityIndicator size="large" color="#667eea" />
        <Text style={{ marginTop: 12, fontSize: 15, color: '#6c757d' }}>Loading booking details...</Text>
      </View>
    );
  }

  const hasChanges =
    pendingChanges.slotsToDelete.length > 0 ||
    pendingChanges.slotsToAdd.length > 0 ||
    pendingChanges.newDates.length > 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#212529" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Reschedule Booking</Text>
          <Text style={styles.headerSubtitle}>Modify your booking dates and times</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Booking Info */}
        <View style={styles.bookingInfoContainer}>
          <View style={styles.infoItem}>
            <MaterialCommunityIcons name="calendar" size={20} color="#667eea" />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Booking ID</Text>
              <Text style={styles.infoValue}>{booking.id || 'N/A'}</Text>
            </View>
          </View>
        </View>

        {/* Pending Changes Badge */}
        {hasChanges && (
          <View style={styles.pendingChangesContainer}>
            <Text style={styles.pendingChangesText}>
              <Text style={styles.pendingChangesBold}>Pending Changes: </Text>
              {pendingChanges.slotsToDelete.length} deletion(s), {pendingChanges.slotsToAdd.length} addition(s) to existing dates, {pendingChanges.newDates.length} new date(s)
            </Text>
          </View>
        )}

        {/* Content Header */}
        <View style={styles.contentHeader}>
          <Text style={styles.sectionTitle}>Schedule Management</Text>
          <TouchableOpacity onPress={handleAddNewDate} style={styles.addDateButton}>
            <MaterialCommunityIcons name="plus" size={18} color="#FFFFFF" />
            <Text style={styles.addDateButtonText}>Add New Date</Text>
          </TouchableOpacity>
        </View>

        {/* Date Slots */}
        {dateTimeSlots.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="calendar-blank" size={64} color="#667eea" />
            <Text style={styles.emptyStateTitle}>No dates scheduled</Text>
            <Text style={styles.emptyStateText}>Click "Add New Date" to add your first schedule</Text>
          </View>
        ) : (
          <View style={styles.dateSlotsContainer}>
            {dateTimeSlots.map((dateSlot, dateIndex) => (
              <View key={dateIndex} style={styles.dateSlotCard}>
                {/* Date Header */}
                <View style={styles.dateHeader}>
                  <View style={styles.dateLabel}>
                    <MaterialCommunityIcons name="calendar" size={20} color="#667eea" />
                    <Text style={styles.dateText}>{formatDate(dateSlot.date)}</Text>
                  </View>
                  <TouchableOpacity onPress={() => handleAddSlot(dateIndex)} style={styles.addSlotButton}>
                    <MaterialCommunityIcons name="plus" size={16} color="#FFFFFF" />
                    <Text style={styles.addSlotButtonText}>Add Slot</Text>
                  </TouchableOpacity>
                </View>

                {/* Time Slots */}
                <View style={styles.timeSlotsList}>
                  {dateSlot.slots.map((slot, slotIndex) => (
                    <View key={slotIndex} style={styles.timeSlotItem}>
                      <View style={styles.timeSlotInfo}>
                        <MaterialCommunityIcons name="clock-outline" size={18} color="#667eea" />
                        <Text style={styles.timeSlotText}>
                          {slot.startTime} - {slot.endTime}
                        </Text>
                        {/* DEBUG: Show slot_id in development */}
                        {__DEV__ && (
                          <Text style={{ fontSize: 10, color: '#999', marginLeft: 8 }}>
                            (ID: {slot.slot_id || 'NULL'})
                          </Text>
                        )}
                      </View>
                      <TouchableOpacity
                        onPress={() => handleDeleteSlot(dateIndex, slotIndex)}
                        style={styles.deleteButton}
                      >
                        <MaterialCommunityIcons name="delete" size={18} color="#E53935" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Action Buttons */}
        {dateTimeSlots.length > 0 && (
          <View style={styles.actionButtons}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSaveChanges}
              style={[
                styles.saveButton,
                (!hasChanges || isSaving) && styles.saveButtonDisabled
              ]}
              disabled={isSaving || !hasChanges}
            >
              <Text style={styles.saveButtonText}>
                {isSaving ? 'Sending...' : 'Send Reschedule Request'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Available Slots Modal (for existing dates) */}
      <Modal
        visible={isModalOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Available Time Slots</Text>
              <TouchableOpacity onPress={closeModal} style={styles.modalCloseButton}>
                <MaterialCommunityIcons name="close" size={24} color="#212529" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {isLoadingSlots ? (
                <View style={styles.modalLoading}>
                  <ActivityIndicator size="large" color="#667eea" />
                  <Text style={styles.loadingText}>Loading available slots...</Text>
                </View>
              ) : availableSlots.length === 0 ? (
                <View style={styles.modalEmpty}>
                  <MaterialCommunityIcons name="clock-outline" size={48} color="#999" />
                  <Text style={styles.modalEmptyTitle}>No Available Slots</Text>
                  <Text style={styles.modalEmptyText}>
                    All time slots for this date are currently booked.
                  </Text>
                </View>
              ) : (
                <>
                  <View style={styles.slotsGrid}>
                    {availableSlots.map((slot) => (
                      <TouchableOpacity
                        key={slot.slot_id}
                        style={[
                          styles.slotCheckboxLabel,
                          selectedSlotIds.includes(slot.slot_id) && styles.slotCheckboxLabelSelected
                        ]}
                        onPress={() => handleSlotCheckboxChange(slot.slot_id)}
                      >
                        <MaterialCommunityIcons
                          name={selectedSlotIds.includes(slot.slot_id) ? "checkbox-marked" : "checkbox-blank-outline"}
                          size={20}
                          color={selectedSlotIds.includes(slot.slot_id) ? "#667eea" : "#999"}
                        />
                        <MaterialCommunityIcons name="clock-outline" size={16} color="#667eea" />
                        <Text style={styles.slotCheckboxText}>
                          {slot.slot_start} - {slot.slot_end}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TouchableOpacity
                    onPress={handleSaveSelectedSlots}
                    disabled={selectedSlotIds.length === 0}
                    style={[
                      styles.saveSelectedButton,
                      selectedSlotIds.length === 0 && styles.saveSelectedButtonDisabled
                    ]}
                  >
                    <Text style={styles.saveSelectedButtonText}>
                      Add Selected ({selectedSlotIds.length})
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Add New Date Modal */}
      <Modal
        visible={isAddDateModalOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={closeAddDateModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Date</Text>
              <TouchableOpacity onPress={closeAddDateModal} style={styles.modalCloseButton}>
                <MaterialCommunityIcons name="close" size={24} color="#212529" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Date Input */}
              <View style={styles.dateInputContainer}>
                <Text style={styles.dateInputLabel}>Select Date (YYYY-MM-DD)</Text>
                <View style={styles.dateInputRow}>
                  <TextInput
                    style={styles.dateInput}
                    value={newDateInput}
                    onChangeText={setNewDateInput}
                    placeholder="e.g., 2026-01-15"
                    placeholderTextColor="#999"
                  />
                  <TouchableOpacity
                    onPress={handleFetchNewDateSlots}
                    disabled={!newDateInput || isLoadingNewDateSlots}
                    style={[
                      styles.checkAvailabilityButton,
                      (!newDateInput || isLoadingNewDateSlots) && styles.checkAvailabilityButtonDisabled
                    ]}
                  >
                    <Text style={styles.checkAvailabilityButtonText}>
                      {isLoadingNewDateSlots ? 'Loading...' : 'Check Availability'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Loading or Empty State */}
              {isLoadingNewDateSlots ? (
                <View style={styles.modalLoading}>
                  <ActivityIndicator size="large" color="#667eea" />
                  <Text style={styles.loadingText}>Loading available slots...</Text>
                </View>
              ) : newDateAvailableSlots.length === 0 && newDateInput ? (
                <View style={styles.modalEmpty}>
                  <MaterialCommunityIcons name="clock-outline" size={48} color="#999" />
                  <Text style={styles.modalEmptyTitle}>No Available Slots</Text>
                  <Text style={styles.modalEmptyText}>
                    No time slots are available for the selected date.
                  </Text>
                </View>
              ) : newDateAvailableSlots.length > 0 ? (
                <>
                  <View style={styles.slotsGrid}>
                    {newDateAvailableSlots.map((slot) => (
                      <TouchableOpacity
                        key={slot.slot_id}
                        style={[
                          styles.slotCheckboxLabel,
                          selectedNewDateSlotIds.includes(slot.slot_id) && styles.slotCheckboxLabelSelected
                        ]}
                        onPress={() => handleNewDateSlotCheckboxChange(slot.slot_id)}
                      >
                        <MaterialCommunityIcons
                          name={selectedNewDateSlotIds.includes(slot.slot_id) ? "checkbox-marked" : "checkbox-blank-outline"}
                          size={20}
                          color={selectedNewDateSlotIds.includes(slot.slot_id) ? "#667eea" : "#999"}
                        />
                        <MaterialCommunityIcons name="clock-outline" size={16} color="#667eea" />
                        <Text style={styles.slotCheckboxText}>
                          {slot.slot_start} - {slot.slot_end}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TouchableOpacity
                    onPress={handleSaveNewDate}
                    disabled={selectedNewDateSlotIds.length === 0}
                    style={[
                      styles.saveSelectedButton,
                      selectedNewDateSlotIds.length === 0 && styles.saveSelectedButtonDisabled
                    ]}
                  >
                    <Text style={styles.saveSelectedButtonText}>
                      Add Date with {selectedNewDateSlotIds.length} Slot(s)
                    </Text>
                  </TouchableOpacity>
                </>
              ) : null}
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
    backgroundColor: '#F6FBFF',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#212529',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6c757d',
    marginTop: 2,
  },
  bookingInfoContainer: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 20,
    borderRadius: 15,
    elevation: 4,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  infoTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#6c757d',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#212529',
  },
  pendingChangesContainer: {
    marginHorizontal: 20,
    marginBottom: 15,
    padding: 12,
    backgroundColor: '#fff3cd',
    borderWidth: 1,
    borderColor: '#ffc107',
    borderRadius: 8,
  },
  pendingChangesText: {
    fontSize: 14,
    color: '#856404',
  },
  pendingChangesBold: {
    fontWeight: '700',
  },
  contentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#212529',
  },
  addDateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#667eea',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 6,
  },
  addDateButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 12,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 6,
    textAlign: 'center',
  },
  dateSlotsContainer: {
    paddingHorizontal: 20,
  },
  dateSlotCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    elevation: 4,
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 2,
    borderBottomColor: '#E0E0E0',
  },
  dateLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212529',
    marginLeft: 8,
    flex: 1,
  },
  addSlotButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#667eea',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 4,
  },
  addSlotButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 13,
    marginLeft: 4,
  },
  timeSlotsList: {
    gap: 10,
  },
  timeSlotItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 8,
  },
  timeSlotInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  timeSlotText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#212529',
    marginLeft: 8,
  },
  deleteButton: {
    padding: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 15,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#E53935',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  saveButton: {
    flex: 2,
    backgroundColor: '#667eea',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  modalHeader: {
    backgroundColor: '#667eea',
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
  modalCloseButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  modalLoading: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: '#6c757d',
  },
  modalEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  modalEmptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginTop: 12,
  },
  modalEmptyText: {
    fontSize: 14,
    color: '#666',
    marginTop: 6,
    textAlign: 'center',
  },
  slotsGrid: {
    gap: 10,
    marginBottom: 20,
  },
  slotCheckboxLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 14,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    gap: 10,
  },
  slotCheckboxLabelSelected: {
    backgroundColor: '#EEF2FF',
    borderColor: '#667eea',
  },
  slotCheckboxText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#212529',
    flex: 1,
  },
  saveSelectedButton: {
    backgroundColor: '#667eea',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveSelectedButtonDisabled: {
    opacity: 0.5,
  },
  saveSelectedButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },
  dateInputContainer: {
    marginBottom: 20,
  },
  dateInputLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 8,
  },
  dateInputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  dateInput: {
    flex: 1,
    padding: 12,
    borderWidth: 2,
    borderColor: '#dee2e6',
    borderRadius: 8,
    fontSize: 15,
    color: '#212529',
  },
  checkAvailabilityButton: {
    backgroundColor: '#667eea',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
  },
  checkAvailabilityButtonDisabled: {
    opacity: 0.5,
  },
  checkAvailabilityButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
});