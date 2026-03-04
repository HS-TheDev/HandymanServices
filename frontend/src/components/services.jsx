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
} from 'react-native';
import axios from 'axios';
//import getServiceIcon from '../../assets/serviceicon'; // <-- new mapper
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { BASE_URL } from '../config/apiconfig'; // ✅ import base url


/// Screen to get All Services from DB ********* 

export default function Services() {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);

      useEffect(() => {
    
    axios
      .get(`${BASE_URL}/ServiceApi/GetService`)
      .then(res => {
        console.log('Fetched services:', res.data);
        if (res.data?.status === 'success') {
          setServices(res.data.data.services);
        }
      })
      .catch(err => {
        console.error('Error fetching services:', err);
      })
      .finally(() => setLoading(false));
  }, []);

  const renderServiceCard = ({ item }) => (
      <TouchableOpacity style={styles.card}>
        {/* Service Icon */}
        
        <Image
          source={getServiceIcon(item.icon)}
          style={styles.icon}
          resizeMode="contain"
        />
        {/* Service Title */}
        <Text style={styles.serviceText}>{item.title}</Text>
      </TouchableOpacity>
    );
  
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      );
    }

  return (
    <SafeAreaView style={styles.container}>
          <Text style={styles.title}>Our Services</Text>
          <FlatList
            data={services}
            renderItem={renderServiceCard}
            keyExtractor={item => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.servicesContainer}
            showsVerticalScrollIndicator={false}
          />
        </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EAF4FC' },
  title: {
    fontSize: wp(5),
    fontWeight: '700',
    textAlign: 'center',
    marginVertical: hp(2),
    color: '#1E293B',
  },
  servicesContainer: { paddingBottom: hp(5) },
  row: { justifyContent: 'space-between', marginBottom: hp(2) },
  card: {
    flex: 1,
    marginHorizontal: wp(1),
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: hp(3),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  icon: { width: wp(15), height: wp(15), marginBottom: hp(1) },
  serviceText: {
    fontSize: wp(4),
    fontWeight: '600',
    color: '#334155',
    textAlign: 'center',
  },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
