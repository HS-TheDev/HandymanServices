import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import axios from 'axios';
import LinearGradient from 'react-native-linear-gradient';
import { useRoute, useNavigation } from '@react-navigation/native';
import { BASE_URL } from '../../../config/apiconfig';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export default function CustomerSubservices() {
  const route = useRoute();
  const navigation = useNavigation();
  const { selectedServices } = route.params;

  const [subservices, setSubServices] = useState([]);
  const [selectedSubservices, setSelectedSubServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubservices();
  }, []);

  const fetchSubservices = async () => {
    try {
      setLoading(true);
      const serviceNames = selectedServices.map((s) => s.serviceName || s.title);

      const response = await axios.get(`${BASE_URL}/SubServiceApi/GetSubService`, {
        params: { service: serviceNames },
      });

      if (response.data?.data) {
        const allSubServices = response.data.data.flatMap((item) => item.subServices);
        setSubServices(allSubServices);
        setSelectedSubServices([]);
      } else {
        Alert.alert('No Subservices Found', 'No subservices available.');
      }
    } catch (err) {
      console.error('Error fetching subservices:', err);
      Alert.alert('Error', 'Failed to load subservices.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSelectSubservice = (subservice) => {
    setSelectedSubServices((prevSelected) =>
      prevSelected.includes(subservice)
        ? prevSelected.filter((s) => s !== subservice)
        : [...prevSelected, subservice]
    );
  };

  const handleNext = () => {
    if (selectedSubservices.length === 0) {
      Alert.alert('No Selection', 'Please select at least one subservice.');
      return;
    }
    console.log('Selected Services:', selectedServices);
    console.log('Selected Subservices:', selectedSubservices);
    navigation.navigate('SearchScreen', { selectedServices:selectedServices,selectedSubservices:selectedSubservices });
  };

  const renderSubservice = ({ item }) => {
    const isSelected = selectedSubservices.includes(item);
    const base64Image = item.sub_service_Image
      ? { uri: `data:image/png;base64,${item.sub_service_Image}` }
      : null;

    return (
      <TouchableOpacity
        style={styles.cardWrapper}
        onPress={() => toggleSelectSubservice(item)}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={isSelected ? ['#4ECAEF', '#0096FF'] : ['#FFFFFF', '#F8FAFC']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.card, isSelected && styles.cardSelected]}
        >
          <View style={styles.cardContent}>
            {base64Image ? (
              <View style={styles.imageContainer}>
                <Image 
                  source={base64Image} 
                  style={styles.serviceImage} 
                  resizeMode="contain" 
                />
              </View>
            ) : (
              <View style={styles.placeholderIcon}>
                <Text style={styles.placeholderText}>🔧</Text>
              </View>
            )}

            <Text 
              style={[styles.serviceName, isSelected && styles.selectedText]}
              numberOfLines={2}
            >
              {item.sub_service_Name}
            </Text>

            {/* {item.base_price && (
              <View style={styles.priceContainer}>
                <Text style={[styles.priceText, isSelected && styles.selectedPriceText]}>
                  Rs. {item.base_price}
                </Text>
              </View>
            )} */}
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#4FD1E8" />
        <Text style={styles.loadingText}>Loading subservices...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
        
      <View style={styles.header}>
         <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                <MaterialCommunityIcons name="arrow-left" size={28} color="#fff" />
              </TouchableOpacity>
        <Text style={styles.headerTitle}>Sub Services</Text>
      </View>

      <FlatList
        data={subservices}
        renderItem={renderSubservice}
        keyExtractor={(item) => item.sub_service_id.toString()}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.saveButton} 
          onPress={handleNext} 
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#4ECAEF', '#0096FF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.saveGradient}
          >
            <Text style={styles.saveText}>Save</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F4F8',
  },
  header: {
    paddingTop: 24,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#27B0F7',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 100,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  cardWrapper: {
    width: '48%',
  },
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  cardSelected: {
    shadowColor: '#27B0F7',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  cardContent: {
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 160,
  },
  imageContainer: {
    width: 70,
    height: 70,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceImage: {
    width: '100%',
    height: '100%',
  },
  placeholderIcon: {
    width: 70,
    height: 70,
    marginBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E2E8F0',
    borderRadius: 16,
  },
  placeholderText: {
    fontSize: 36,
  },
  serviceName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 8,
  },
  selectedText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  priceContainer: {
    marginTop: 4,
  },
  priceText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  selectedPriceText: {
    color: '#FFFFFF',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'transparent',
  },
  saveButton: {
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: '#27B0F7',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  saveGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F4F8',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748B',
    fontWeight: '500',
  },
  backButton: {
    position: 'absolute',
    top: 28, // adjust for safe area if needed
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
    
  },
});