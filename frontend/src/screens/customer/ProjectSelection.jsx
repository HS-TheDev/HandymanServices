import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Platform } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import axios from 'axios';
import { BASE_URL } from '../../config/apiconfig';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProjectSelection() {
  const navigation = useNavigation();
  const route = useRoute();
  const { requestData, customerId } = route.params || {};

  const [days, setDays] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selectedSlots, setSelectedSlots] = useState({});
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    console.log('=== PROJECT SELECTION PAGE - RECEIVED DATA ===');
    console.log('Full route.params:', route.params);
    console.log('Request Data:', requestData);
    console.log('Customer ID:', customerId);
    if (requestData) {
      console.log('Request ID:', requestData.RequestId);
      console.log('Service IDs:', requestData.ServiceIds);
      console.log('Handyman Info:', requestData.Handyman);
      console.log('Location:', requestData.Location);
      console.log('Sub Services:', requestData.SubServices);
      console.log('Hours:', requestData.Hours);
      console.log('Total Estimated Cost:', requestData.TotalEstimatedCost);
      console.log('Visiting Slots:', requestData.VisitingSlots);
      console.log('Visiting Date:', requestData.VisitingDate);
      console.log('Is Urgent:', requestData.IsUrgent);
    } else {
      console.log('❌ No request data received, redirecting back...');
    }
    console.log('=============================================');
  }, [requestData, customerId, route.params]);

  useEffect(() => {
    fetchScheduleData();
  }, []);

  useEffect(() => {
    if (!requestData) {
      navigation.goBack();
    }
  }, [requestData, navigation]);

  const fetchScheduleData = async () => {
    setIsLoading(true);
    try {
      const daysRes = await axios.get(`${BASE_URL}/HandymanApi/GetDays`);
      setDays(daysRes.data);
      console.log('Days loaded:', daysRes.data);
      const slotsRes = await axios.get(`${BASE_URL}/HandymanApi/GetSlots`);
      setSlots(slotsRes.data);
      console.log('Slots loaded:', slotsRes.data);
    } catch (err) {
      console.error('Error fetching schedule:', err);
      setError('Failed to load schedule data');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSlot = (slotId, dayId) => {
    const key = `${slotId}-${dayId}`;
    setSelectedSlots(prev => {
      const updated = { ...prev, [key]: !prev[key] };
      console.log('Slot toggled:', { slotId, dayId, key, isSelected: updated[key] });
      return updated;
    });
    if (error) setError('');
  };

  const toggleColumn = (dayId) => {
    const columnKeys = slots.map(slot => `${slot.slot_id}-${dayId}`);
    const allSelected = columnKeys.every(key => selectedSlots[key]);
    setSelectedSlots(prev => {
      const newSelected = { ...prev };
      columnKeys.forEach(key => {
        newSelected[key] = !allSelected;
      });
      console.log('Column toggled:', { dayId, allSelected: !allSelected });
      return newSelected;
    });
    if (error) setError('');
  };

  const toggleRow = (slotId) => {
    const rowKeys = days.map(day => `${slotId}-${day.day_id}`);
    const allSelected = rowKeys.every(key => selectedSlots[key]);
    setSelectedSlots(prev => {
      const newSelected = { ...prev };
      rowKeys.forEach(key => {
        newSelected[key] = !allSelected;
      });
      console.log('Row toggled:', { slotId, allSelected: !allSelected });
      return newSelected;
    });
    if (error) setError('');
  };

  const getSelectedSlotIds = () => {
    const slotIds = [];
    Object.entries(selectedSlots).forEach(([key, isSelected]) => {
      if (isSelected) {
        const [slotId] = key.split('-').map(Number);
        if (!slotIds.includes(slotId)) {
          slotIds.push(slotId);
        }
      }
    });
    console.log('Selected Slot IDs:', slotIds);
    return slotIds;
  };

  const calculateTotalCost = () => {
    if (!requestData || !requestData.SubServices || !requestData.Hours) return 0;
    const totalPricePerHour = requestData.SubServices.reduce((sum, service) => sum + (service.Price || 0), 0);
    return totalPricePerHour * requestData.Hours;
  };

  const handleSubmit = async () => {
    if (!selectedDate) {
      setError('Please select a completion date');
      return;
    }
    const slotIds = getSelectedSlotIds();
    if (slotIds.length === 0) {
      setError('Please select at least one time slot');
      return;
    }
    setIsSubmitting(true);
    setError('');
    try {
      const scheduleDates = [];
      Object.entries(selectedSlots).forEach(([key, isSelected]) => {
        if (isSelected) {
          const [slotId, dayId] = key.split('-').map(Number);
          scheduleDates.push({
            day_id: dayId,
            slotId: slotId
          });
        }
      });
      const formattedDate = selectedDate.toISOString().split('T')[0];
      const schedulingPayload = {
        CustomerID: customerId,
        HandymanID: requestData.Handyman.Id,
        ServiceIds: requestData.ServiceIds || [],
        SubServiceIds: requestData.SubServices.map(s => s.SubServiceId),
        ScheduleDates: scheduleDates,
        TotalHours: requestData.Hours,
        StartDate: formattedDate
      };
      console.log('=== CALLING SCHEDULING API ===');
      console.log('API URL:', `${BASE_URL}/ProjectApi/GetAvailableHandymenProject`);
      console.log('Scheduling Payload:', schedulingPayload);
      const response = await axios.post(
        `${BASE_URL}/ProjectApi/GetAvailableHandymenProject`,
        schedulingPayload
      );
      console.log('Scheduling API Response:', response.data);
      console.log('Response Status:', response.status);
      if (response.status === 200 && response.data.Handymen && response.data.Handymen.length > 0) {
        console.log('✅ Handyman is available for the selected schedule');
        navigation.navigate('AvailableResults', {
          schedulingResult: response.data,
          requestData: requestData,
          selectedDate: formattedDate,
          selectedSlots: selectedSlots
        });
      } else {
        console.error('❌ Handyman not available:', response.data.Message);
        setError(response.data.Message || 'Handyman is not available for the selected schedule');
      }
    } catch (err) {
      console.error('❌ Error calling scheduling API:', err);
      setError('An error occurred while checking availability. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onDateChange = (event, selectedDateValue) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDateValue) {
      setSelectedDate(selectedDateValue);
      if (error) setError('');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#27B0F7" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!requestData) {
    return null;
  }

  const selectedCount = Object.values(selectedSlots).filter(Boolean).length;
  const totalCost = calculateTotalCost();

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={20} color="#27B0F7" />
          <Text style={styles.backButtonText}>Back to Requests</Text>
        </TouchableOpacity>

        <View style={styles.titleSection}>
          <Text style={styles.title}>Select Work Completion Details</Text>
          <Text style={styles.titleSubtitle}>Choose the date and time slots when the work was started</Text>
          <View style={styles.titleDecoration}>
            <View style={styles.decorationLine} />
            <View style={styles.decorationDot} />
            <View style={styles.decorationLine} />
          </View>
        </View>

        {error !== '' && (
          <View style={styles.errorContainer}>
            <MaterialCommunityIcons name="alert-circle" size={18} color="#991B1B" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.label}>
            <MaterialCommunityIcons name="calendar" size={18} color="#27B0F7" />
            <Text style={styles.labelText}>Work Start Date</Text>
          </View>
          <TouchableOpacity style={styles.dateInput} onPress={() => setShowDatePicker(true)}>
            <Text style={styles.dateText}>{selectedDate.toDateString()}</Text>
            <MaterialCommunityIcons name="calendar" size={20} color="#6B7280" />
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={selectedDate}
              mode="date"
              display="default"
              minimumDate={new Date()}
              onChange={onDateChange}
            />
          )}
          <Text style={styles.dateHint}>Select today or any upcoming date for work completion</Text>
        </View>

        <View style={styles.scheduleSection}>
          <View style={styles.scheduleHeader}>
            <Text style={styles.scheduleTitle}>Select Time Slots When Work Done</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>
                {selectedCount} slot{selectedCount !== 1 ? 's' : ''} selected
              </Text>
            </View>
          </View>

          <ScrollView horizontal style={styles.gridScrollView} showsHorizontalScrollIndicator={true}>
            <View style={styles.grid}>
              <View style={styles.gridRow}>
                <View style={styles.gridCorner} />
                {days.map(day => (
                  <TouchableOpacity
                    key={day.day_id}
                    style={styles.gridDayHeader}
                    onPress={() => toggleColumn(day.day_id)}
                  >
                    <Text style={styles.gridDayHeaderText}>{day.day_name}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {slots.map(slot => (
                <View key={slot.slot_id} style={styles.gridRow}>
                  <TouchableOpacity
                    style={styles.gridTimeLabel}
                    onPress={() => toggleRow(slot.slot_id)}
                  >
                    <Text style={styles.gridTimeLabelText}>{slot.slot_label}</Text>
                  </TouchableOpacity>
                  {days.map(day => {
                    const key = `${slot.slot_id}-${day.day_id}`;
                    const isSelected = selectedSlots[key];
                    return (
                      <TouchableOpacity
                        key={key}
                        style={[styles.gridSlot,isSelected && styles.gridSlotSelected]}
                        onPress={() => toggleSlot(slot.slot_id, day.day_id)}
                      >
                        {isSelected && <MaterialCommunityIcons name="check" size={16} color="#FFFFFF" />}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
            disabled={isSubmitting}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.submitButton,isSubmitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            <MaterialCommunityIcons name="check" size={18} color="#FFFFFF" />
            <Text style={styles.submitButtonText}>
              {isSubmitting ? "Submitting..." : "Confirm & Submit"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:{flex:1,backgroundColor:'#F6FBFF'},
  loadingContainer:{flex:1,justifyContent:'center',alignItems:'center',backgroundColor:'#F6FBFF'},
  loadingText:{marginTop:16,fontSize:16,color:'#6B7280',fontWeight:'600'},
  scrollView:{flex:1},
  backButton:{flexDirection:'row',alignItems:'center',gap:8,padding:16,paddingBottom:8},
  backButtonText:{color:'#27B0F7',fontSize:14,fontWeight:'600'},
  titleSection:{paddingHorizontal:20,paddingBottom:20,backgroundColor:'#FFFFFF',marginBottom:15},
  title:{fontSize:24,fontWeight:'700',color:'#1F2937',marginBottom:8},
  titleSubtitle:{fontSize:14,color:'#6B7280',marginBottom:16},
  titleDecoration:{flexDirection:'row',alignItems:'center',gap:8},
  decorationLine:{flex:1,height:2,backgroundColor:'#E5E7EB'},
  decorationDot:{width:8,height:8,borderRadius:4,backgroundColor:'#27B0F7'},
  errorContainer:{flexDirection:'row',alignItems:'center',gap:8,backgroundColor:'#FEE2E2',borderWidth:1,borderColor:'#FCA5A5',borderRadius:8,padding:12,marginHorizontal:20,marginBottom:15},
  errorText:{flex:1,color:'#991B1B',fontSize:14},
  section:{backgroundColor:'#FFFFFF',marginHorizontal:20,marginBottom:15,padding:20,borderRadius:15,elevation:4},
  label:{flexDirection:'row',alignItems:'center',gap:8,marginBottom:10},
  labelText:{fontSize:15,fontWeight:'600',color:'#374151'},
  dateInput:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',backgroundColor:'#F8FAFC',borderRadius:10,paddingHorizontal:14,paddingVertical:14,borderWidth:1,borderColor:'#E5E7EB'},
  dateText:{fontSize:15,color:'#1F2937'},
  dateHint:{fontSize:13,color:'#6B7280',marginTop:8,fontStyle:'italic'},
  scheduleSection:{backgroundColor:'#FFFFFF',marginHorizontal:20,marginBottom:15,padding:20,borderRadius:15,elevation:4},
  scheduleHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:15},
  scheduleTitle:{fontSize:16,fontWeight:'700',color:'#1F2937',flex:1},
  countBadge:{backgroundColor:'#EFF6FF',paddingVertical:6,paddingHorizontal:12,borderRadius:8,borderWidth:2,borderColor:'#93C5FD'},
  countBadgeText:{color:'#27B0F7',fontSize:12,fontWeight:'700'},
  gridScrollView:{maxHeight:400},
  grid:{},
  gridRow:{flexDirection:'row'},
  gridCorner:{width:80,height:50,backgroundColor:'#F8FAFC',borderWidth:1,borderColor:'#E5E7EB',justifyContent:'center',alignItems:'center'},
  gridDayHeader:{width:100,height:50,backgroundColor:'#EFF6FF',borderWidth:1,borderColor:'#93C5FD',justifyContent:'center',alignItems:'center'},
  gridDayHeaderText:{fontSize:13,fontWeight:'700',color:'#27B0F7'},
  gridTimeLabel:{width:80,height:50,backgroundColor:'#F8FAFC',borderWidth:1,borderColor:'#E5E7EB',justifyContent:'center',alignItems:'center',paddingHorizontal:4},
  gridTimeLabelText:{fontSize:11,fontWeight:'600',color:'#374151',textAlign:'center'},
  gridSlot:{width:100,height:50,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:'#E5E7EB',justifyContent:'center',alignItems:'center'},
  gridSlotSelected:{backgroundColor:'#27B0F7',borderColor:'#27B0F7'},
  buttonRow:{flexDirection:'row',gap:12,marginHorizontal:20,marginTop:10,marginBottom:30},
  cancelButton:{flex:1,backgroundColor:'#F3F4F6',paddingVertical:14,borderRadius:10,alignItems:'center'},
  cancelButtonText:{color:'#374151',fontSize:15,fontWeight:'600'},
  submitButton:{flex:2,flexDirection:'row',alignItems:'center',justifyContent:'center',backgroundColor:'#27B0F7',paddingVertical:14,borderRadius:10,gap:6},
  submitButtonDisabled:{backgroundColor:'#CBD5E1'},
  submitButtonText:{color:'#FFFFFF',fontSize:15,fontWeight:'600'}
});