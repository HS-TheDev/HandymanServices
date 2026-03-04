import React, { useState } from 'react';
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
} from 'react-native';
import axios from 'axios';
import getServiceIcon from '../../../assets/serviceicon';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { BASE_URL } from '../../config/apiconfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import SetPriceModal from './SetPriceModal';

export default function ServicesScreen() {
  const [services, setServices] = useState([]);
  const [availableServices, setAvailableServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [showSubServices, setShowSubServices] = useState(false);
  const [subServicesData, setSubServicesData] = useState({});
  const [handymanId, setHandymanId] = useState('');
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedSubservices, setSelectedSubservices] = useState({});
  const [saving, setSaving] = useState(false);
  const [expandedService, setExpandedService] = useState(null);
  const navigation = useNavigation();

  const [priceModalVisible, setPriceModalVisible] = useState(false);
  const [selectedSubForPrice, setSelectedSubForPrice] = useState(null);

  // Unified fetchServices function
  const fetchServices = async () => {
    try {
      setLoading(true);
      const id = await AsyncStorage.getItem('handymanId');
      
      if (!id) {
        console.error('No handyman ID found');
        setLoading(false);
        return;
      }
      
      setHandymanId(id);
      console.log('Fetching services for Handyman ID:', id);
      
      // Use consistent URL (choose one that works)
      const res = await axios.get(
        `${BASE_URL}/HandymanApi/GetServicesByHandymen/?handymanId=${id}`
      );
      
      console.log('API Response:', res.data);
      
      if (res.data && Array.isArray(res.data)) {
        const transformedServices = res.data.map(service => ({
          id: service.ServiceId,
          service_id: service.ServiceId,
          title: service.ServiceName,
          service_name: service.ServiceName,
          subServices: service.Subservices?.map(sub => ({
            id: sub.SubserviceId,
            name: sub.SubserviceName,
            price: sub.Price,
          })) || [],
        }));

        console.log('Transformed Services:', transformedServices);
        setServices(transformedServices);
        
        if (transformedServices.length > 0 && !expandedService) {
          setExpandedService(transformedServices[0].id);
        }
      }
    } catch (err) {
      console.error('Error fetching services:', err);
      if (err.response) {
        console.error('Response error:', err.response.status, err.response.data);
      }
      Alert.alert('Error', 'Unable to fetch your services');
    } finally {
      setLoading(false);
    }
  };

  // Use useFocusEffect to refetch when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchServices();
    }, [])
  );

  const fetchAllServices = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BASE_URL}/ServiceApi/GetService`);
      if (res.data?.status === 'success') {
        const arr = res.data.data?.services || [];
        setAvailableServices(arr);
        setShowAll(true);
        setSelectedServices([]);
        setSelectedSubservices({});
      }
    } catch (err) {
      console.error('Error fetching all services:', err);
      Alert.alert('Error', 'Unable to fetch services.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = item => {
    setSelectedServices(prev => {
      const exists = prev.find(x => x.id === item.id);
      if (exists) return prev.filter(x => x.id !== item.id);
      return [...prev, item];
    });
  };

  const handleNext = async () => {
    if (selectedServices.length === 0) {
      Alert.alert('No services selected', 'Please select at least one service.');
      return;
    }

    try {
      setSaving(true);
      
      const responses = await Promise.all(
        selectedServices.map(service =>
          axios.get(
            `${BASE_URL}/SubService/GetSubservicesByService/serviceId?serviceId=${service.id}`
          )
          .then(res => ({
            serviceId: service.id || service.service_id,
            data: res.data
          }))
          .catch(err => {
            console.error(`Error fetching subservices for service ${service.id}:`, err);
            return { serviceId: service.id || service.service_id, data: [] };
          })
        )
      );

      const results = responses.reduce((acc, { serviceId, data }) => {
        acc[serviceId] = data;
        return acc;
      }, {});

      setSubServicesData(results);
      setShowSubServices(true);
      setShowAll(false);
      setSelectedSubservices({});
    } catch (err) {
      console.error('Error fetching subservices:', err);
      Alert.alert('Error', 'Failed to load subservices.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubserviceToggle = (subId) => {
    setSelectedSubservices(prev => ({
      ...prev,
      [subId]: !prev[subId]
    }));
  };

  const handleSaveSubservices = async () => {
    const selectedIds = Object.keys(selectedSubservices).filter(
      id => selectedSubservices[id]
    );

    if (selectedIds.length === 0) {
      Alert.alert('No subservices selected', 'Please select at least one subservice.');
      return;
    }

    try {
      setSaving(true);

      const payload = selectedIds.map(subId => {
        let serviceId = null;
        
        for (const sId of selectedServices.map(s => s.id || s.service_id)) {
          const sub = subServicesData[sId]?.find(
            s => s.sub_id === parseInt(subId)
          );
          if (sub) {
            serviceId = sub.s_id;
            break;
          }
        }

        return {
          handyman_id: handymanId,
          sub_service_id: subId,
          service_id: serviceId,
          price: 0
        };
      });

      console.log('Saving payload:', payload);

      const response = await axios.post(
        `${BASE_URL}/HandymanApi/AddHandymanServices`,
        payload,
        { headers: { 'Content-Type': 'application/json' } }
      );

      if (response.status === 200 || response.status === 201) {
        Alert.alert(
          'Success',
          response.data?.message || 'Services added successfully!',
          [
            {
              text: 'OK',
              onPress: () => {
                setShowSubServices(false);
                setShowAll(false);
                setSelectedServices([]);
                setSelectedSubservices({});
                fetchServices();
              }
            }
          ]
        );
      }
    } catch (err) {
      console.error('Error saving services:', err);
      
      if (err.response) {
        const status = err.response.status;
        const errorMessage = err.response.data?.message || err.response.data?.detail;

        switch (status) {
          case 200:
            Alert.alert(
              'Certification Required',
              errorMessage || 'You need certification for one or more selected services.',
              [
                {
                  text: 'OK',
                  onPress: () => {
                    setShowSubServices(false);
                    setShowAll(false);
                    setSelectedServices([]);
                    setSelectedSubservices({});
                  }
                }
              ]
            );
            break;

          case 404:
            Alert.alert(
              'Invalid Data',
              errorMessage || 'One or more selected services are invalid.'
            );
            break;

          case 500:
            Alert.alert(
              'Server Error',
              errorMessage || 'An error occurred on the server.'
            );
            break;

          default:
            Alert.alert(
              'Error',
              errorMessage || 'An unexpected error occurred.'
            );
        }
      } else if (err.request) {
        Alert.alert(
          'Network Error',
          'Unable to connect to the server. Please check your internet connection.'
        );
      } else {
        Alert.alert(
          'Error',
          err.message || 'An error occurred while saving services.'
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleServiceExpansion = serviceId => {
    setExpandedService(prev => (prev === serviceId ? null : serviceId));
  };

  const handleEditPrice = async (service, subService) => {
    try {
      const handymanId = await AsyncStorage.getItem('handymanId');
      const res = await axios.get(
        `${BASE_URL}/HandymanApi/CalculatePrice?handyman_id=${handymanId}&sub_service_id=${subService.id}`
      );
      const response = await axios.get(
        `${BASE_URL}/HandymanApi/GetAveragePrice?sub_service_id=${subService.id}`
      );
      
      console.log("Response Of Calculate Price API:", res.data);
      console.log("Response Of Avg Price API:", response.data);      
      
      if (res.data.success && response.data.success) {
        const calculatedMaxPrice = res.data.final_price;
        const calculatedAvgPrice = response.data.average_price;
        
        setSelectedSubForPrice({
          serviceId: service.id,
          serviceName: service.title,
          subServiceId: subService.id,
          subServiceName: subService.name,
          currentPrice: subService.price,
          AveragePrice: calculatedAvgPrice,
          maxPrice: calculatedMaxPrice,
        });
        
        setPriceModalVisible(true);
      }
    } catch (error) {
      console.log("Error", error);
      Alert.alert('Error', 'Failed to calculate price. Please try again.');
    }
  };

  const handleSavePrice = async (newPrice) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      
      console.log("Data before sending:", userId, selectedSubForPrice.subServiceId, newPrice);
      
      const response = await axios.put(
        `${BASE_URL}/HandymanApi/UpdatePrice?userId=${userId}&subId=${selectedSubForPrice.subServiceId}&newPrice=${newPrice}`
      );

      if (response.status === 200) {
        setServices(prevServices =>
          prevServices.map(service =>
            service.id === selectedSubForPrice.serviceId
              ? {
                  ...service,
                  subServices: service.subServices.map(sub =>
                    sub.id === selectedSubForPrice.subServiceId
                      ? { ...sub, price: newPrice }
                      : sub
                  ),
                }
              : service
          )
        );

        Alert.alert('Success', 'Price updated successfully!');
        setPriceModalVisible(false);
        setSelectedSubForPrice(null);
      }
    } catch (err) {
      console.error('Error updating price:', err);
      console.error('Error response:', err.response?.data);
      Alert.alert('Error', 'Failed to update price. Please try again.');
    }
  };

  const renderSubServiceCard = ({ item }) => {
    const isSelected = selectedSubservices[item.sub_id] || false;

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => handleSubserviceToggle(item.sub_id)}
        style={[styles.card, isSelected ? styles.cardSelected : null]}>
        <View style={styles.tickWrap}>
          {isSelected ? (
            <MaterialIcons name="check-circle" size={24} color="#27B0F7" />
          ) : (
            <View style={styles.uncheckedCircle} />
          )}
        </View>

        {item.sub_s_image ? (
          <Image
            source={{ uri: `data:image/png;base64,${item.sub_s_image}` }}
            style={styles.icon}
            resizeMode="contain"
          />
        ) : (
          <MaterialIcons name="build" size={40} color="#27B0F7" />
        )}
        <Text style={styles.serviceText}>{item.name}</Text>
      </TouchableOpacity>
    );
  };

  const renderServiceCard = ({ item }) => {
    const id = item.id ?? item.service_id;
    const isSelectable = showAll;
    const isSelected = selectedServices.some(x => (x.id || x.service_id) === id);

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => (isSelectable ? toggleSelect(item) : null)}
        style={[styles.card, isSelectable && isSelected ? styles.cardSelected : null]}>
        {isSelectable && (
          <View style={styles.tickWrap}>
            {isSelected ? (
              <MaterialIcons name="check-circle" size={24} color="#27B0F7" />
            ) : (
              <View style={styles.uncheckedCircle} />
            )}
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

  const renderSelectedService = ({ item }) => {
    const isExpanded = expandedService === item.id;
    const subServiceCount = item.subServices?.length || 0;

    return (
      <View style={styles.serviceCard}>
        <TouchableOpacity
          style={styles.serviceHeader}
          onPress={() => toggleServiceExpansion(item.id)}
          activeOpacity={0.7}>
          <View style={styles.serviceHeaderLeft}>
            <MaterialIcons 
              name={isExpanded ? "expand-less" : "expand-more"} 
              size={24} 
              color="#64748B" 
              style={styles.expandIcon}
            />
            <Text style={styles.serviceName}>{item.title ?? item.service_name}</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>{subServiceCount}</Text>
            </View>
          </View>
          <View style={styles.serviceHeaderRight}>
            <TouchableOpacity 
              style={styles.iconButton} 
              activeOpacity={0.7}
              onPress={(e) => {
                e.stopPropagation();
                Alert.alert(
                  'Delete Service',
                  `Are you sure you want to delete ${item.title ?? item.service_name}?`,
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Delete', style: 'destructive',
                      onPress: async () => {
                        try {
                          const userId = await AsyncStorage.getItem('userId');
                          const serviceId = item.id || item.service_id;
                          
                          console.log('Deleting service:', { userId, serviceId });
                          
                          const response = await axios.delete(
                            `${BASE_URL}/HandymanApi/DeleteHandymanServiceByUser?userId=${userId}&serviceId=${serviceId}`
                          );
                          
                          if (response.status === 200) {
                            Alert.alert('Success', 'Service deleted successfully!');
                            await fetchServices();
                          }
                        } catch (error) {
                          console.error('Error deleting service:', error);
                          Alert.alert(
                            'Error',
                            error.response?.data?.message || 'Failed to delete service.'
                          );
                        }
                      }
                    }
                  ]
                );
              }}>
              <MaterialIcons name="delete" size={22} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>

        {isExpanded && item.subServices && item.subServices.length > 0 && (
          <View style={styles.subServicesList}>
            {item.subServices.map((sub, index) => (
              <View
                key={sub.id || index}
                style={[
                  styles.subServiceItem,
                  index === item.subServices.length - 1 && styles.subServiceItemLast,
                ]}>
                <View style={styles.subServiceInfo}>
                  <Text style={styles.subServiceName}>{sub.name}</Text>
                  <Text style={styles.subServicePrice}>Rs {sub.price.toFixed(0)}</Text>
                </View>
                <View style={styles.subServiceActions}>
                  <TouchableOpacity
                    style={styles.subActionButton}
                    activeOpacity={0.7}
                    onPress={() => handleEditPrice(item, sub)}>
                    <MaterialIcons name="edit" size={18} color="#27B0F7"/>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.subActionButton}
                    activeOpacity={0.7}
                    onPress={() => {
                      Alert.alert(
                        'Delete Subservice',
                        `Delete ${sub.name}?`,
                        [
                          { text: 'Cancel', style: 'cancel' },
                          { text: 'Delete', style: 'destructive',
                            onPress: async () => {
                              try {
                                const userId = await AsyncStorage.getItem('userId');
                                const subId = sub.id;
                                
                                console.log('Deleting subservice:', { userId, subId });
                                
                                const response = await axios.delete(
                                  `${BASE_URL}/HandymanApi/DeleteHandymanSubserviceByUser/?userId=${userId}&subId=${subId}`
                                );
                                console.log("Response Delete API Sub Service:", response.data);
                                if (response.status === 200) {
                                  Alert.alert('Success', 'Subservice deleted successfully!');
                                  await fetchServices();
                                }
                              } catch (error) {
                                console.error('Error deleting subservice:', error);
                                Alert.alert(
                                  'Error',
                                  error.response?.data?.message || 'Failed to delete subservice.'
                                );
                              }
                            }
                          }
                        ]
                      );
                    }}>
                    <MaterialIcons name="delete" size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  if (loading || saving) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#27B0F7" />
      </View>
    );
  }

  if (showSubServices) {
    const allSubservices = selectedServices.flatMap(service => {
      const serviceId = service.id || service.service_id;
      return subServicesData[serviceId] || [];
    });

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Select Subservices</Text>
          <TouchableOpacity
            onPress={() => {
              setShowSubServices(false);
              setShowAll(true);
            }}>
            <MaterialIcons name="arrow-back" size={28} color="#64748B" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={allSubservices}
          renderItem={renderSubServiceCard}
          keyExtractor={item => String(item.sub_id || Math.random())}
          key="subservices-grid-2"
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.servicesContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No subservices found.</Text>
          }
        />

        <View style={styles.nextWrap}>
          <TouchableOpacity
            style={[
              styles.nextButton,
              Object.values(selectedSubservices).some(v => v)
                ? null
                : styles.nextButtonDisabled,
            ]}
            disabled={!Object.values(selectedSubservices).some(v => v) || saving}
            onPress={handleSaveSubservices}>
            <Text style={styles.nextText}>
              {saving ? 'Saving...' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (showAll) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Select Services</Text>
          <TouchableOpacity
            onPress={() => {
              setShowAll(false);
              setSelectedServices([]);
            }}>
            <MaterialIcons name="close" size={28} color="#64748B" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={availableServices}
          renderItem={renderServiceCard}
          keyExtractor={item =>
            String(item.id ?? item.service_id ?? Math.random())
          }
          key="services-grid-2"
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.servicesContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No services available.</Text>
          }
        />

        <View style={styles.nextWrap}>
          <TouchableOpacity
            style={[
              styles.nextButton,
              selectedServices.length === 0 ? styles.nextButtonDisabled : null,
            ]}
            disabled={selectedServices.length === 0 || saving}
            onPress={handleNext}>
            <Text style={styles.nextText}>
              {saving ? 'Loading...' : `Next (${selectedServices.length})`}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Services</Text>
      </View>

      <FlatList
        data={services}
        renderItem={renderSelectedService}
        keyExtractor={item => String(item.id ?? item.service_id)}
        key="main-services-list-1"
        contentContainerStyle={styles.selectedServicesContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="work-outline" size={56} color="#CBD5E1" />
            <Text style={styles.emptyText}>No services added yet</Text>
            <Text style={styles.emptySubText}>
              Tap the button below to select services
            </Text>
          </View>
        }
      />

      <TouchableOpacity 
        style={styles.floatingButton}
        activeOpacity={0.85}
        onPress={fetchAllServices}>
        <View style={styles.floatingButtonContent}>
          <MaterialIcons name="playlist-add" size={24} color="#FFFFFF" />
          <Text style={styles.floatingButtonText}>Select Services</Text>
        </View>
      </TouchableOpacity>

      <SetPriceModal
        visible={priceModalVisible}
        onClose={() => {
          setPriceModalVisible(false);
          setSelectedSubForPrice(null);
        }}
        onSave={handleSavePrice}
        subServiceName={selectedSubForPrice?.subServiceName || ''}
        AveragePrice={selectedSubForPrice?.AveragePrice || 0}
        maxPrice={selectedSubForPrice?.maxPrice || 0}
        currentPrice={selectedSubForPrice?.currentPrice || 0}
      />
    </SafeAreaView>
  );
}

// Styles remain the same
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: wp(5),
    marginTop: hp(2),
    marginBottom: hp(1.5),
  },
  title: { fontSize: wp(5.5), fontWeight: '700', color: '#1E293B' },
  selectedServicesContainer: {
    paddingHorizontal: wp(4),
    paddingTop: hp(1),
    paddingBottom: hp(10),
  },
  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: hp(1.5),
    overflow: 'hidden',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: hp(1.5),
    paddingHorizontal: wp(4),
  },
  serviceHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  expandIcon: {
    marginRight: wp(1),
  },
  serviceName: {
    fontSize: wp(4.2),
    fontWeight: '600',
    color: '#1E293B',
    marginRight: wp(2),
  },
  countBadge: {
    backgroundColor: '#27B0F7',
    borderRadius: 10,
    paddingHorizontal: wp(2),
    paddingVertical: hp(0.3),
    minWidth: wp(5.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    color: '#FFFFFF',
    fontSize: wp(3.2),
    fontWeight: '700',
  },
  serviceHeaderRight: {
    flexDirection: 'row',
    gap: wp(2),
  },
  iconButton: {
    padding: wp(2),
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
  },
  subServicesList: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: wp(4),
    paddingTop: hp(1),
  },
  subServiceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: hp(1.5),
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  subServiceItemLast: {
    borderBottomWidth: 0,
    paddingBottom: hp(2),
  },
  subServiceInfo: {
    flex: 1,
  },
  subServiceName: {
    fontSize: wp(3.8),
    fontWeight: '500',
    color: '#334155',
    marginBottom: hp(0.3),
  },
  subServicePrice: {
    fontSize: wp(3.5),
    color: '#27B0F7',
    fontWeight: '600',
  },
  subServiceActions: {
    flexDirection: 'row',
    gap: wp(2),
  },
  subActionButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: wp(2),
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  servicesContainer: { 
    paddingBottom: hp(14), 
    paddingHorizontal: wp(3),
    paddingTop: hp(2),
  },
  row: { justifyContent: 'space-between', marginBottom: hp(1.5) },
  card: {
    flex: 1,
    marginHorizontal: wp(1),
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: hp(2.5),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    position: 'relative',
  },
  cardSelected: {
    backgroundColor: '#E0F2FE',
    borderColor: '#27B0F7',
    borderWidth: 2,
  },
  icon: { width: wp(13), height: wp(13), marginBottom: hp(0.8) },
  serviceText: {
    fontSize: wp(3.5),
    fontWeight: '600',
    color: '#334155',
    textAlign: 'center',
    paddingHorizontal: wp(2),
  },
  tickWrap: { 
    position: 'absolute', 
    top: 6, 
    right: 6, 
    zIndex: 3,
  },
  uncheckedCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    backgroundColor: 'transparent',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: hp(12),
    paddingHorizontal: wp(8),
  },
  emptyText: {
    textAlign: 'center',
    color: '#64748B',
    marginTop: hp(2),
    fontSize: wp(4),
    fontWeight: '600',
  },
  emptySubText: {
    textAlign: 'center',
    color: '#94A3B8',
    marginTop: hp(0.5),
    fontSize: wp(3.5),
  },
  
  nextWrap: {
    position: 'absolute',
    left: wp(5),
    right: wp(5),
    bottom: hp(3),
    alignItems: 'center',
  },
  nextButton: {
    width: '100%',
    backgroundColor: '#27B0F7',
    paddingVertical: hp(1.6),
    borderRadius: 10,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#27B0F7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  nextButtonDisabled: { backgroundColor: '#94A3B8', elevation: 0 },
  nextText: { color: '#fff', fontWeight: '700', fontSize: wp(4) },
  
  floatingButton: {
    position: 'absolute',
    bottom: hp(3),
    right: wp(5),
    borderRadius: 30,
    elevation: 8,
    shadowColor: '#27B0F7',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  floatingButtonContent: {
    backgroundColor: '#27B0F7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: hp(1.5),
    paddingHorizontal: wp(5),
    borderRadius: 30,
    gap: wp(2),
  },
  floatingButtonText: {
    color: '#FFFFFF',
    fontSize: wp(3.8),
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});