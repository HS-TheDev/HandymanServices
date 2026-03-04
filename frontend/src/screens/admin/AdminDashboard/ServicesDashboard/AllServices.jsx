import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Image,
  Alert,
  StatusBar,
  TextInput,
  Modal,
} from 'react-native';
import axios from 'axios';
import LinearGradient from 'react-native-linear-gradient';
import getServiceIcon from '../../../../../assets/serviceicon';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { BASE_URL } from '../../../../config/apiconfig';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';

export default function AllServices() {
  const navigation = useNavigation();
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedSubServices, setSelectedSubServices] = useState([]);
  const [services, setServices] = useState([]);
  const [availableServices, setAvailableServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [showSubServices, setShowSubServices] = useState(false);
  const [subServices, setSubServices] = useState([]);
  const [saving, setSaving] = useState(false);

  // Modal state for editing base price
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [newBasePrice, setNewBasePrice] = useState('');

  useEffect(() => {
    const fetchAllServices = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${BASE_URL}/ServiceApi/GetService`);
        if (res.data?.status === 'success') {
          const arr = res.data.data?.services || [];
          setAvailableServices(arr);
          setShowAll(true);
          setSelectedServices([]);
        }
      } catch (err) {
        console.error('Error fetching all services:', err);
        Alert.alert('Error', 'Unable to fetch services.');
      } finally {
        setLoading(false);
      }
    };
    fetchAllServices();
  }, []);

  const toggleSelectService = (item) => {
    setSelectedServices((prev) => {
      const exists = prev.find((x) => x.id === item.id);
      if (exists) return prev.filter((x) => x.id !== item.id);
      return [...prev, item];
    });
  };

  const toggleSelectSubService = (item) => {
    setSelectedSubServices((prev) => {
      const exists = prev.find((x) => x.id === item.sub_service_id);
      if (exists) return prev.filter((x) => x.id !== item.sub_service_id);
      return [...prev, { id: item.sub_service_id }];
    });
  };

  const handleNext = async () => {
    if (selectedServices.length === 0) {
      Alert.alert('No services selected', 'Please select at least one service.');
      return;
    }

    const serviceNames = selectedServices.map((s) => s.service_name || s.title);
    try {
      setSaving(true);
      const res = await axios.get(`${BASE_URL}/SubServiceApi/GetSubService`, {
        params: { service: serviceNames },
      });

      if (res.data?.data) {
        const allSubServices = res.data.data.flatMap((item) => item.subServices);
        setSubServices(allSubServices);
        setSelectedSubServices([]); // clear subservice selection
        setShowSubServices(true);
        setShowAll(false);
      } else {
        Alert.alert('No Subservices Found', 'No subservices available.');
      }
    } catch (err) {
      console.error('Error fetching subservices:', err);
      Alert.alert('Error', 'Failed to load subservices.');
    } finally {
      setSaving(false);
    }
  };

  // ✅ Function to open modal
  const openEditModal = (item) => {
    setEditItem(item);
    setNewBasePrice(item.base_price?.toString() || '');
    setEditModalVisible(true);
  };

  // ✅ Function to update base price
  // const handleUpdateBasePrice = async () => {
  //   if (!newBasePrice || isNaN(Number(newBasePrice))) {
  //     Alert.alert('Invalid Input', 'Please enter a valid base price.');
  //     return;
  //   }

  //   try {
  //     setSaving(true);
  //     const res = await axios.put(`${BASE_URL}/SubServiceApi/UpdateSubservicePrice/${editItem.sub_service_id}/admin`, {
  //       base_price: Number(newBasePrice),
  //     });

  //     if (res.data?.status === true || res.data?.status === 'success') {
  //       console.log('Base price updated successfully', res.data.data);
  //       // Update local state
  //       setSubServices((prev) =>
  //         prev.map((s) =>
  //           s.sub_service_id === editItem.sub_service_id
  //             ? { ...s, base_price: Number(newBasePrice) }
  //             : s,
  //         ),
  //       );
  //       setEditModalVisible(false);
  //       setEditItem(null);
  //       setNewBasePrice('');
  //       Alert.alert('Success', 'Base price updated successfully.');
  //     } else {
  //       Alert.alert("Error", res.data?.message || 'Failed to update base price.');
  //     }
  //   } catch (err) {
  //     console.error('Error updating base price:', err);
  //     Alert.alert('Error', 'Failed to update base price.');
  //   } finally {
  //     setSaving(false);
  //   }
  // };
  const handleUpdateBasePrice = async () => {
  if (!newBasePrice || isNaN(Number(newBasePrice))) {
    Alert.alert('Invalid Input', 'Please enter a valid base price.');
    return;
  }

  try {
    setSaving(true);
    const res = await axios.put(
      `${BASE_URL}/SubServiceApi/UpdateSubservicePrice/${editItem.sub_service_id}/admin`,
      { base_price: Number(newBasePrice) }
    );

    if (res.data?.status === true) {
      console.log('Base price updated successfully', res.data);

      // Update local state
      setSubServices((prev) =>
        prev.map((s) =>
          s.sub_service_id === editItem.sub_service_id
            ? { ...s, base_price: Number(newBasePrice) }
            : s
        )
      );

      // Close modal & reset
      setEditModalVisible(false);
      setEditItem(null);
      setNewBasePrice('');
      Alert.alert('Success', 'Base price updated successfully.');
    } else {
      Alert.alert('Error', res.data?.message || 'Failed to update base price.');
    }
  } catch (err) {
    console.error('Error updating base price:', err);
    Alert.alert('Error', 'Failed to update base price.');
  } finally {
    setSaving(false);
  }
};


  // ✅ SubService Card with Edit Icon & Delete multi-select
  const renderSubServiceCard = ({ item }) => {
    const isSelected = selectedSubServices.some((x) => x.id === item.sub_service_id);
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => toggleSelectSubService(item)}
        style={[styles.card, isSelected ? styles.cardSelected : null]}>
        {item.sub_service_Image ? (
          <Image
            source={{ uri: `data:image/png;base64,${item.sub_service_Image}` }}
            style={styles.icon}
            resizeMode="contain"
          />
        ) : (
          <MaterialIcons name="build" size={40} color="#555" />
        )}
        <Text style={styles.serviceText}>{item.sub_service_Name}</Text>

        <View style={styles.priceRow}>
          <Text style={styles.serviceText}>
            {item.base_price ? `Base Price: ${item.base_price}` : 'N/A'}
          </Text>
          <TouchableOpacity onPress={() => openEditModal(item)}>
            <MaterialIcons name="edit" size={20} color="#2563EB" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  // ✅ Service Card (Selectable)
  const renderServiceCard = ({ item }) => {
    const id = item.id ?? item.service_id;
    const isSelectable = showAll;
    const isSelected = selectedServices.some((x) => x.id === id);

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => (isSelectable ? toggleSelectService(item) : null)}
        style={[styles.card, isSelectable && isSelected ? styles.cardSelected : null]}>
        {isSelectable && (
          <View style={styles.tickWrap}>
            {isSelected ? <MaterialIcons name="check-circle" size={22} color="#0B84FF" /> : null}
          </View>
        )}

        {item.serviceImage ? (
          <Image
            source={{ uri: `data:image/png;base64,${item.serviceImage}` }}
            style={styles.icon}
            resizeMode="contain"
          />
        ) : (
          <Image
            source={getServiceIcon(item.icon ?? item.service_icon)}
            style={styles.icon}
            resizeMode="contain"
          />
        )}

        <Text style={styles.serviceText}>{item.title ?? item.service_name}</Text>
      </TouchableOpacity>
    );
  };

  const handleAddPress = () => {
    if (showSubServices) return;
    if (selectedServices.length === 0) navigation.navigate('AddServiceForm');
    else if (selectedServices.length === 1)
      navigation.navigate('AddSubServiceForm', {
        serviceId: selectedServices[0].id,
        serviceName: selectedServices[0].serviceName || selectedServices[0].title,
      });
  };

  const handleDeleteSubServices = () => {
    if (selectedSubServices.length === 0) return;
    Alert.alert(
      'Delete',
      `Are you sure you want to delete ${selectedSubServices.length} subservice(s)?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setSaving(true);
              const ids = selectedSubServices.map((x) => x.id);
              const res = await axios.post(`${BASE_URL}/SubServiceApi/DeleteSubServices`, { ids });
              if (res.data?.status === 'success') {
                setSubServices((prev) => prev.filter((s) => !ids.includes(s.sub_service_id)));
                setSelectedSubServices([]);
                Alert.alert('Deleted', 'Subservices deleted successfully.');
              } else {
                Alert.alert('Error', res.data?.message || 'Failed to delete subservices.');
              }
            } catch (err) {
              console.error(err);
              Alert.alert('Error', 'Failed to delete subservices.');
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  };

  if (loading || saving) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  const dataToRender = showSubServices ? subServices : showAll ? availableServices : services;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#EAF4FC' }}>
      <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />
      <LinearGradient
        colors={['#4ECAEF', '#0096FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.headerContainer}>
        <Text style={styles.headerTitle}>{showSubServices ? 'Sub Services' : 'All Services'}</Text>
        {showSubServices && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              setShowSubServices(false);
              setShowAll(true);
            }}>
            <MaterialIcons name="arrow-back" size={26} color="#fff" />
          </TouchableOpacity>
        )}
      </LinearGradient>

      <FlatList
        data={dataToRender}
        renderItem={showSubServices ? renderSubServiceCard : renderServiceCard}
        keyExtractor={(item) =>
          String(item.id ?? item.service_id ?? item.sub_service_id ?? Math.random().toString())
        }
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.servicesContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {showSubServices ? 'No subservices found.' : 'No services available.'}
          </Text>
        }
      />

      {showAll && (
        <View style={styles.nextWrap}>
          <TouchableOpacity
            style={[styles.nextButton, selectedServices.length === 0 ? styles.nextButtonDisabled : null]}
            disabled={selectedServices.length === 0 || saving}
            onPress={handleNext}>
            <Text style={styles.nextText}>
              {saving ? 'Loading...' : `${selectedServices.length > 0 ? selectedServices.length : ''} Next`}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ➕ Add & 🗑️ Delete Buttons */}
      <View style={styles.actionRow}>
        {!showSubServices && (
          <TouchableOpacity
            style={[styles.addButton, selectedServices.length > 1 ? styles.nextButtonDisabled : null]}
            activeOpacity={0.8}
            disabled={selectedServices.length > 1}
            onPress={handleAddPress}>
            <MaterialIcons name="add" size={22} color="#fff" />
            <Text style={styles.actionText}>
              {selectedServices.length === 0 ? 'Add Service' : 'Add Sub Service'}
            </Text>
          </TouchableOpacity>
        )}

        {(showSubServices || !showSubServices) && (
          <TouchableOpacity
            style={[styles.deleteButton, (selectedServices.length === 0 && !showSubServices) || (selectedSubServices.length === 0 && showSubServices) ? styles.nextButtonDisabled : null]}
            activeOpacity={0.8}
            disabled={showSubServices ? selectedSubServices.length === 0 : selectedServices.length === 0}
            onPress={showSubServices ? handleDeleteSubServices : () => Alert.alert('Delete', 'Are you sure you want to delete these services?')}>
            <MaterialIcons name="delete" size={22} color="#fff" />
            <Text style={styles.actionText}>Delete</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ✅ Edit Base Price Modal */}
      <Modal
        animationType="fade"
        transparent
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Edit Base Price</Text>
            <TextInput
              placeholder="Enter new base price"
              keyboardType="numeric"
              style={styles.modalInput}
              value={newBasePrice}
              onChangeText={setNewBasePrice}
            />
            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: '#EF4444' }]}
                onPress={() => setEditModalVisible(false)}>
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: '#2563EB' }]}
                onPress={handleUpdateBasePrice}>
                <Text style={styles.modalButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerContainer: { height: hp(8), flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: wp(5), elevation: 6 },
  headerTitle: { color: '#fff', fontSize: wp(5), fontWeight: '700', textAlign: 'center' },
  backButton: { position: 'absolute', left: wp(5) },
  servicesContainer: { paddingVertical: hp(2), paddingHorizontal: wp(3), paddingBottom: hp(10) },
  row: { justifyContent: 'space-between', marginBottom: hp(2) },
  card: { flex: 1, marginHorizontal: wp(1), backgroundColor: '#fff', borderRadius: 16, paddingVertical: hp(3), justifyContent: 'center', alignItems: 'center', elevation: 4, position: 'relative' },
  cardSelected: { backgroundColor: '#DBEAFE', borderColor: '#2563EB', borderWidth: 1.5 },
  icon: { width: wp(15), height: wp(15), marginBottom: hp(1) },
  serviceText: { fontSize: wp(4), fontWeight: '600', color: '#334155', textAlign: 'center' },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 4 },
  tickWrap: { position: 'absolute', top: 8, right: 8, zIndex: 3 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { textAlign: 'center', color: '#6B7280', marginTop: hp(3), fontSize: wp(4) },
  nextWrap: { position: 'absolute', left: wp(5), right: wp(5), bottom: hp(3), alignItems: 'center' },
  nextButton: { width: '100%', backgroundColor: '#2563EB', paddingVertical: hp(1.6), borderRadius: 12, alignItems: 'center' },
  nextButtonDisabled: { backgroundColor: '#94A3B8' },
  nextText: { color: '#fff', fontWeight: '700', fontSize: wp(4.2) },
  actionRow: { position: 'absolute', left: wp(5), right: wp(5), bottom: hp(9), flexDirection: 'row', justifyContent: 'space-between' },
  addButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#3B82F6', paddingVertical: hp(1.6), borderRadius: 12, marginRight: wp(2.5), elevation: 3 },
  deleteButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#EF4444', paddingVertical: hp(1.6), borderRadius: 12, marginLeft: wp(2.5), elevation: 3 },
  actionText: { color: '#fff', fontWeight: '700', fontSize: wp(4.2), marginLeft: 6 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modalContainer: { width: wp(80), backgroundColor: '#fff', borderRadius: 12, padding: wp(5), elevation: 6 },
  modalTitle: { fontSize: wp(4.5), fontWeight: '700', marginBottom: hp(2), textAlign: 'center' },
  modalInput: { borderWidth: 1, borderColor:'#ccc', borderRadius: 8, paddingHorizontal: wp(3), paddingVertical: hp(1.2), fontSize: wp(4), marginBottom: hp(2) },
  modalButtonRow: { flexDirection: 'row', justifyContent: 'space-between' },
  modalButton: { flex: 1, paddingVertical: hp(1.5), borderRadius: 8, alignItems: 'center', marginHorizontal: wp(1) },
  modalButtonText: { color: '#fff', fontWeight: '700', fontSize: wp(4) },
});

