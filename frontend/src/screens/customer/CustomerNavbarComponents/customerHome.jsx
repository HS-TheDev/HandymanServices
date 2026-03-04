import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import axios from 'axios';
import LinearGradient from 'react-native-linear-gradient';
import { BASE_URL } from '../../../config/apiconfig';
import { useNavigation } from '@react-navigation/native';

const CustomerHome = () => {
  const navigation = useNavigation(); 
  const [services, setServices] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BASE_URL}/ServiceApi/GetService`);
      console.log('Fetched Services:', res.data);

      if (res.data?.status === 'success') {
        const arr = res.data.data?.services || [];
        setServices(arr);
      } else {
        setServices([]);
      }
    } catch (err) {
      console.error('Error fetching services:', err);
      Alert.alert('Error', 'Failed to fetch services.');
    } finally {
      setLoading(false);
    }
  };

  // Toggle selection
  const toggleServiceSelect = (item) => {
    setSelectedServices((prev) => {
      const exists = prev.find((x) => x.id === item.id);
      if (exists) return prev.filter((x) => x.id !== item.id);
      return [...prev, item];
    });
  };

  // Handle Next button
  const handleNext = () => {
    if (selectedServices.length === 0) {
      Alert.alert('Please select at least one service.');
      return;
    }

    const servicesToSend = selectedServices.map((s) => ({
      serviceId: s.id,
      serviceName: s.title,
    }));

    console.log('Selected Services:', servicesToSend);

    navigation.navigate('CustomerSubservices', { selectedServices: servicesToSend });
  };

  // Render each service card
  const renderServiceCard = ({ item }) => {
    const selected = selectedServices.some((x) => x.id === item.id);
    const base64Image = item.serviceImage
      ? { uri: `data:image/png;base64,${item.serviceImage}` }
      : null;

    return (
      <TouchableOpacity
        style={[styles.card, selected && styles.cardSelected]}
        onPress={() => toggleServiceSelect(item)}
        activeOpacity={0.8}
      >
        <View style={[styles.gradient, selected && styles.gradientSelected]}>
          {base64Image && (
            <Image
              source={base64Image}
              style={styles.image}
              resizeMode="contain"
            />
          )}
          <Text style={[styles.cardText, selected && styles.textSelected]}>
            {item.title}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Our Services</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#4ECAEF" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={services}
          renderItem={renderServiceCard}
          keyExtractor={(item, index) => item.id?.toString() || index.toString()}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No Services available</Text>
          }
        />
      )}

      {selectedServices.length >= 1 && (
        <View style={styles.nextButtonContainer}>
          <TouchableOpacity style={styles.nextButton} onPress={handleNext} activeOpacity={0.8}>
            <LinearGradient
              colors={['#4ECAEF', '#0096FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.nextGradient}
            >
              <Text style={styles.nextText}>Next</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default CustomerHome;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6FBFF',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 15,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  listContainer: {
    paddingHorizontal: 12,
    paddingBottom: 100,
  },
  row: {
    justifyContent: 'space-between',
  },
  card: {
    width: '48%',
    borderRadius: 14,
    marginVertical: 8,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  gradient: {
    borderRadius: 14,
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  gradientSelected: {
    backgroundColor: '#27B0F7',
  },
  image: {
    width: 60,
    height: 60,
    marginBottom: 8,
  },
  cardText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    textAlign: 'center',
  },
  cardSelected: {
    borderWidth: 2,
    borderColor: '#27B0F7',
  },
  textSelected: {
    color: '#fff',
  },
  nextButtonContainer: {
    position: 'absolute',
    bottom: 20,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  nextButton: {
    width: '80%',
    maxWidth: 300,
  },
  nextGradient: {
    paddingVertical: 14,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: '#555',
    marginTop: 30,
    fontSize: 14,
  },
});