import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as Animatable from 'react-native-animatable';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import Icon from 'react-native-vector-icons/MaterialIcons';
import axios from 'axios';

export default function TopProfileContainer({handymanEmail,
  onPressNotifications = () => {},
  onPressEdit = () => {},
  
}) {
  const [profileImage, setProfileImage] = useState(require('../../assets/images/no-profile-picture-15257.png'));
  const [profileData, setProfileData] = useState(null);
  const [address, setAddress] = useState('📍Loading location...');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const email = 'usman.khan@example.com';

        const response = await axios.get(
          `http://192.168.1.3/HandymanServicesApi/UserApi/GetEmail?email=${handymanEmail || email}`
        );

        console.log('Fetched Handyman Data: ', response.data);

        const data = response.data?.data || response.data;
        setProfileData(data);

        if (data?.locationlat && data?.locationlong) {
          await getReadableAddress(data.locationlat, data.locationlong);
        } else {
          setAddress('📍Location not found');
        }

        setLoading(false);
      } catch (err) {
        console.error('Error fetching handyman data: ', err);
        setError('Failed to fetch user details');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // ✅ Convert Lat/Lng to Human-readable Address using OpenStreetMap (Nominatim)
  const getReadableAddress = async (lat, lng) => {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=en`;

    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'HandymanServices/1.0 (handymanservices@example.com)', // required by OSM
        },
      });

      if (response.status === 200 && response.data?.display_name) {
        const fullAddress = response.data.display_name;
        const shortAddress = shortenAddress(fullAddress);
        setAddress(`📍${shortAddress}`);
      } else {
        setAddress('📍Unknown Location');
      }
    } catch (error) {
      console.error('Error fetching OSM address:', error);
      setAddress('📍Location not available');
    }
  };

  // 🔹 Helper: Shorten long OSM addresses
  const shortenAddress = (fullAddress) => {
    const parts = fullAddress.split(',').map(p => p.trim());
    if (parts.length >= 3) {
      // Return last 3 meaningful parts: e.g., "Rawalpindi, Punjab, Pakistan"
      return parts.slice(-3).join(', ');
    }
    return fullAddress;
  };

  // if (loading) {
  //   return (
  //     <View style={[styles.profileContainer, { justifyContent: 'center', alignItems: 'center' }]}>
  //       <ActivityIndicator size="large" color="#fff" />
  //       <Text style={{ color: '#fff', marginTop: 10 }}>Loading profile...</Text>
  //     </View>
  //   );
  // }

  // if (error) {
  //   return (
  //     <View style={[styles.profileContainer, { justifyContent: 'center', alignItems: 'center' }]}>
  //       <Text style={{ color: 'red' }}>{error}</Text>
  //     </View>
  //   );
  // }

  return (
    <Animatable.View
      animation="fadeInDown"
      duration={800}
      delay={100}
      style={styles.profileContainer}
    >
      <View style={styles.profileHeader}>
        <Animatable.Image
          animation="zoomIn"
          duration={800}
          source={profileImage}
          style={styles.profileImage}
        />

        <View>
          <Animatable.Text animation="fadeInLeft" duration={800} style={styles.profileText}>
            {profileData?.FullName || 'Handyman'}
          </Animatable.Text>
          <Animatable.Text animation="fadeInLeft" duration={900} style={styles.profileLocation}>
            {address}
          </Animatable.Text>
        </View>

        {/* Right Side: Notification Icon */}
        <TouchableOpacity
          style={{ marginLeft: 'auto' }}
          onPress={onPressNotifications}
        >
          <Animatable.View animation="bounceIn" delay={400}>
            <Icon name="notifications" size={42} color="#efefef" />
          </Animatable.View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onPressEdit}
          style={{ marginLeft: 5, padding: 5 }}
        >
          <Animatable.View animation="bounceIn" delay={500}>
            <Icon name="edit" size={28} color="#efefef" />
          </Animatable.View>
          <Text style={{ color: '#efefef', fontSize: 14 }}>Edit</Text>
        </TouchableOpacity>
      </View>
    </Animatable.View>
  );
}

const styles = StyleSheet.create({
  profileContainer: {
    backgroundColor: '#38bdf8',
    height: hp((150 / 812) * 100),
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  profileHeader: {
    flexDirection: 'row',
    height: hp((120 / 812) * 100),
    marginTop: hp(2.5),
    marginHorizontal: wp(5),
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  profileImage: {
    width: wp((70 / 375) * 100),
    height: hp((70 / 812) * 100),
    marginRight: wp('4%'),
  },
  profileText: {
    fontSize: wp(4.5),
    fontFamily: 'SfProText-Bold',
    fontWeight: 'bold',
    color: '#28282B',
    marginBottom: hp(1),
  },
  profileLocation: {
    fontSize: wp(3.5),
    color: '#28282B',
  },
});
