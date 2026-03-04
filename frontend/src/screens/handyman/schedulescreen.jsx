import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import ProfileContainer from '../../components/profilecontainer';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../config/apiconfig';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { useNavigation } from '@react-navigation/native';

export default function ScheduleScreen() {
  const navigation = useNavigation();
  const [handymanId, setHandymanId] = useState('');
  const [handymanData, setHandymanData] = useState({});
  const [days, setDays] = useState([]);
  const [slots, setSlots] = useState([]);
  const [selected, setSelected] = useState({});
  const [existing, setExisting] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchScheduleData();
  }, []);

  const fetchScheduleData = async () => {
    try {
      setIsLoading(true);
      const userId = (await AsyncStorage.getItem('userId'));
      const hid = (await AsyncStorage.getItem('handymanId')) ;

      const resSlots = await axios.get(`${BASE_URL}/UserApi/GetSlots`);
      console.log('Slots data:', resSlots.data);

      // Fetch using Axios
      const [daysRes, schedulesRes, handymanResponse] = await Promise.all([
        axios.get(`${BASE_URL}/UserApi/GetDays`),
        axios.get(`${BASE_URL}/HandymanSchedule/GetSchedules`, {
          params: { userId },
        }),
        axios.get(`${BASE_URL}/UserApi/GetHandymanIdByUserId`,{params: { userId }})
      ]);

      const daysData = daysRes.data;
      const schedulesData = schedulesRes.data;
      setHandymanData(handymanResponse.data);

      // Store handyman id
      if (schedulesData.length > 0) setHandymanId(schedulesData[0].h_id);
      else setHandymanId(hid);

      setDays(daysData);

      setSlots(resSlots.data);

      // Mark selected slots
      const selectedMap = {};
      schedulesData.forEach((s) => {
        const key = `${s.slot_id}-${s.day_id}`;
        selectedMap[key] = true;
      });
      setSelected(selectedMap);
      setExisting(selectedMap);
    } catch (error) {
      console.log('Error loading schedule:', error);
      Alert.alert('Error', 'Could not load schedule.');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSlot = (slotId, dayId) => {
    const key = `${slotId}-${dayId}`;
    setSelected((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Toggle entire column (day)
  const toggleDay = (dayId) => {
    setSelected((prev) => {
      // determine if all selected for this day
      let allSelected = true;
      for (const s of slots) {
        const key = `${s.slot_id}-${dayId}`;
        if (!prev[key]) {
          allSelected = false;
          break;
        }
      }
      const next = { ...prev };
      for (const s of slots) {
        const key = `${s.slot_id}-${dayId}`;
        next[key] = !allSelected; // if all selected -> deselect all, else select all
      }
      return next;
    });
  };

  // Toggle entire row (slot)
  const toggleRow = (slotId) => {
    setSelected((prev) => {
      // determine if all selected in this row
      let allSelected = true;
      for (const d of days) {
        const key = `${slotId}-${d.day_id}`;
        if (!prev[key]) {
          allSelected = false;
          break;
        }
      }
      const next = { ...prev };
      for (const d of days) {
        const key = `${slotId}-${d.day_id}`;
        next[key] = !allSelected;
      }
      return next;
    });
  };

  const isDaySelected = (dayId) => {
    // Returns true if at least one slot is selected in that column
    for (const s of slots) {
      if (selected[`${s.slot_id}-${dayId}`]) return true;
    }
    return false;
  };

  const isRowSelected = (slotId) => {
    // Returns true if at least one day selected in that row
    for (const d of days) {
      if (selected[`${slotId}-${d.day_id}`]) return true;
    }
    return false;
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      const toAdd = [];
      const toDelete = [];

      // Detect changes
      Object.keys(selected).forEach((key) => {
        if (selected[key] && !existing[key]) toAdd.push(key);
      });
      Object.keys(existing).forEach((key) => {
        if (existing[key] && !selected[key]) toDelete.push(key);
      });

      if (toAdd.length === 0 && toDelete.length === 0) {
        Alert.alert('Info', 'No changes made');
        return;
      }

      // Add slots
      for (const key of toAdd) {
        const [slot_id, day_id] = key.split('-').map(Number);
        await axios.post(`${BASE_URL}/HandymanSchedule/AddSchedule`, {
          handyman_id: handymanData.handyman_id,
          slot_id,
          day_id,
          status: 1,
        });
      }

      // Delete slots
      for (const key of toDelete) {
        const [slot_id, day_id] = key.split('-').map(Number);
        await axios.delete(`${BASE_URL}/HandymanSchedule/DeleteSchedule`, {
          data: { handyman_id: handymanData.handyman_id, slot_id, day_id },
        });
      }

      setExisting({ ...selected });
      Alert.alert('Success', 'Schedule updated successfully!');
    } catch (error) {
      console.log('Save error:', error);
      Alert.alert('Error', 'Failed to update schedule.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#F97316" />
        <Text style={{ color: '#475569', marginTop: 10 }}>Loading schedule...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Maintain Your Schedule</Text>

        {/* Legend */}
        {/* <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#F97316' }]} />
            <Text style={styles.legendText}>Selected</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E2E8F0' }]} />
            <Text style={styles.legendText}>Available</Text>
          </View>
        </View> */}

        {/* Days Header */}
        {/* SCROLLABLE HEADER + GRID */}
<ScrollView horizontal showsHorizontalScrollIndicator={false}>
  <View>
    {/* Days Header */}
    <View style={styles.daysRow}>
      <View style={styles.timeLabelCell} />
      {days.map((day) => {
        const short = day.day_name.charAt(0);
        const daySelected = isDaySelected(day.day_id);
        return (
          <TouchableOpacity
            key={day.day_id}
            style={[styles.dayButton, daySelected && styles.dayButtonSelected]}
            activeOpacity={0.8}
            onPress={() => toggleDay(day.day_id)}
          >
            <Text style={[styles.dayLabel, daySelected && styles.dayLabelSelected]}>
              {short}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>


        {/* Time Slot Grid */}
        <View style={styles.grid}>
          {slots.map((slot) => (
            <View key={slot.slot_id} style={styles.row}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.timeLabelWrapper, isRowSelected(slot.slot_id) && styles.timeLabelWrapperSelected]}
                onPress={() => toggleRow(slot.slot_id)}
              >
                <Text
                  style={[styles.timeLabel, isRowSelected(slot.slot_id) && styles.timeLabelSelected]}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {slot.slot_label}
                </Text>
              </TouchableOpacity>

              {days.map((day) => {
                const key = `${slot.slot_id}-${day.day_id}`;
                const isSelected = !!selected[key];
                return (
                  <TouchableOpacity
                    key={key}
                    style={[styles.cell, isSelected && styles.cellSelected]}
                    onPress={() => toggleSlot(slot.slot_id, day.day_id)}
                    disabled={isSaving}
                    activeOpacity={0.85}
                  >
                    {isSelected ? <MaterialIcons name="check" size={18} color="#fff" /> : <View style={styles.emptyCell} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
        </View>
</ScrollView>

        <TouchableOpacity
          onPress={handleSave}
          style={[styles.saveButton, isSaving && { opacity: 0.6 }]}
          disabled={isSaving}
        >
          <Text style={styles.saveText}>{isSaving ? 'Saving...' : 'Save'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const commonShadow = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  android: {
    elevation: 3,
  },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6FBFF' },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F6FBFF',
  },
  content: {
    paddingHorizontal: wp(4),
    paddingTop: hp(2),
    paddingBottom: hp(4),
  },
  title: {
    fontSize: wp(5),
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: hp(1.5),
    color: '#0F172A',
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: hp(1.2),
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: wp(2),
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    color: '#475569',
    fontSize: wp(3.2),
  },

  daysRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(1),
    // paddingLeft: wp(0),
    paddingLeft: -10,
  },
  timeLabelCell: {
    width: wp(26),
  },
  dayButton: {
    width: wp(10),
    height: wp(10),
    marginHorizontal: wp(0.5),
    borderRadius: wp(3),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  dayButtonSelected: {
    backgroundColor: '#FEE6DA',
    borderRadius: 10,
    ...commonShadow,
  },
  dayLabel: {
    textAlign: 'center',
    fontSize: wp(4),
    fontWeight: '700',
    color: '#334155',
  },
  dayLabelSelected: {
    color: '#F97316',
  },

  grid: {
    marginTop: hp(0.5),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(1.1),
  },
  timeLabelWrapper: {
    width: wp(26),
    paddingVertical: hp(1),
    paddingHorizontal: wp(3),
    borderRadius: 12,
    backgroundColor: '#fff',
    marginRight: wp(1),
    justifyContent: 'center',
    ...commonShadow,
  },
  timeLabelWrapperSelected: {
    backgroundColor: '#FFF6ED',
    borderColor: '#FBD2B0',
    borderWidth: 1,
  },
  timeLabel: {
    fontSize: wp(3.6),
    fontWeight: '600',
    color: '#334155',
    // ensure single line
    includeFontPadding: false,
  },
  timeLabelSelected: {
    color: '#F97316',
  },

  cell: {
    width: wp(9),
    height: wp(9),
    borderWidth: 1,
    borderColor: '#E6EEF7',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: wp(0.7),
    backgroundColor: '#fff',
    ...commonShadow,
  },
  emptyCell: {
    width: 10,
    height: 10,
  },
  cellSelected: {
    backgroundColor: '#F97316',
    borderColor: '#F97316',
  },

  saveButton: {
    backgroundColor: '#F97316',
    paddingVertical: hp(1.5),
    borderRadius: 30,
    alignItems: 'center',
    marginTop: hp(3),
    alignSelf: 'center',
    width: wp(34),
    elevation: 5,
    ...commonShadow,
  },
  saveText: {
    color: '#fff',
    fontSize: wp(4),
    fontWeight: '700',
  },
});