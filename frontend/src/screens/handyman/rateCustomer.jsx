// File: src/screens/RateCustomer.jsx

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  ScrollView,
} from 'react-native';
import axios from 'axios';
import { BASE_URL } from '../../config/apiconfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export default function RateCustomer({ route, navigation }) {
  const [communicationRating, setCommunicationRating] = useState(0);
  const [cooperationRating, setCooperationRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Animation values for each star
  const [starAnimations] = useState({
    communication: [1, 2, 3, 4, 5].map(() => new Animated.Value(1)),
    cooperation: [1, 2, 3, 4, 5].map(() => new Animated.Value(1)),
  });

  const {
    customerName = 'Customer',
    bookingId = bookingId,
  } = route?.params || {};

  // Animate star press
  const animateStar = (category, index) => {
    Animated.sequence([
      Animated.timing(starAnimations[category][index], {
        toValue: 1.3,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(starAnimations[category][index], {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleStarPress = (category, star) => {
    animateStar(category, star - 1);
    if (category === 'communication') {
      setCommunicationRating(star);
    } else {
      setCooperationRating(star);
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (communicationRating === 0 || cooperationRating === 0) {
      Alert.alert(
        'Incomplete Rating',
        'Please rate both Communication and Cooperation before submitting.',
        [{ text: 'OK' }]
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const userRole = await AsyncStorage.getItem('userRole');

      const payload = {
        ReqId: bookingId,
        RatedBy: 'Handyman',
        CustomerCommunication: communicationRating,
        CustomerCooperation: cooperationRating,
        Professionalism: 0,
        QualityOfWork: 0,
        Punctuality: 0,
        Communication: 0,
        SubserviceRatings: [],
      };

      console.log('Submitting rating:', payload);

      const res = await axios.post(
        `${BASE_URL}/BookingApi/SubmitMultiFactorRating`,
        payload
      );

      console.log('API Response:', res.data);

      Alert.alert(
        'Success! ✨',
        res.data.message || 'Rating submitted successfully',
        [
          {
            text: 'Done',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('Error submitting rating:', error);
      const errorMessage =
        error.response?.data?.message ||
        'Failed to submit rating. Please try again.';
      Alert.alert('Error', errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStarRating = (category, rating, setRating, label, icon) => {
    const animations = starAnimations[category];
    
    return (
      <View style={styles.ratingCard}>
        <View style={styles.ratingHeader}>
          <View style={styles.iconContainer}>
            <MaterialCommunityIcons name={icon} size={28} color="#4AB5FF" />
          </View>
          <Text style={styles.ratingLabel}>{label}</Text>
        </View>

        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={star}
              onPress={() => handleStarPress(category, star)}
              activeOpacity={0.7}
            >
              <Animated.View
                style={{
                  transform: [{ scale: animations[star - 1] }],
                }}
              >
                <MaterialCommunityIcons
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={42}
                  color={star <= rating ? '#FFD700' : '#D1D5DB'}
                  style={styles.star}
                />
              </Animated.View>
            </TouchableOpacity>
          ))}
        </View>

        {rating > 0 && (
          <Text style={styles.ratingText}>
            {rating === 1 && '⭐ Poor'}
            {rating === 2 && '⭐⭐ Fair'}
            {rating === 3 && '⭐⭐⭐ Good'}
            {rating === 4 && '⭐⭐⭐⭐ Very Good'}
            {rating === 5 && '⭐⭐⭐⭐⭐ Excellent'}
          </Text>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <MaterialCommunityIcons name="arrow-left" size={26} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Rate Customer</Text>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Customer Image */}
        <View style={styles.imageContainer}>
          <View style={styles.imageWrapper}>
            <Image
              source={require('../../../assets/images/customerlogo.png')}
              style={styles.customerImage}
            />
            <View style={styles.imageBorder} />
          </View>
        </View>

        {/* Title Section */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>How was your experience?</Text>
          <Text style={styles.subtitle}>
            Rate your experience with{' '}
            <Text style={styles.customerNameText}>{customerName}</Text>
          </Text>
        </View>

        {/* Rating Cards */}
        <View style={styles.ratingsContainer}>
          {renderStarRating(
            'communication',
            communicationRating,
            setCommunicationRating,
            'Communication',
            'message-text'
          )}

          {renderStarRating(
            'cooperation',
            cooperationRating,
            setCooperationRating,
            'Cooperation',
            'handshake'
          )}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            isSubmitting && styles.submitButtonDisabled,
            (communicationRating === 0 || cooperationRating === 0) &&
              styles.submitButtonInactive,
          ]}
          onPress={handleSubmit}
          disabled={isSubmitting}
          activeOpacity={0.8}
        >
          {isSubmitting ? (
            <Text style={styles.submitText}>Submitting...</Text>
          ) : (
            <>
              <MaterialCommunityIcons
                name="check-circle"
                size={24}
                color="#FFFFFF"
                style={styles.submitIcon}
              />
              <Text style={styles.submitText}>Submit Rating</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Helper Text */}
        <Text style={styles.helperText}>
          Your feedback helps build a better community
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  /* ---------- Header ---------- */
  header: {
    width: '100%',
    backgroundColor: '#4AB5FF',
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  /* ---------- Scroll View ---------- */
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },

  /* ---------- Customer Image ---------- */
  imageContainer: {
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 25,
  },
  imageWrapper: {
    position: 'relative',
  },
  customerImage: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  imageBorder: {
    position: 'absolute',
    top: -6,
    left: -6,
    right: -6,
    bottom: -6,
    borderRadius: 71,
    borderWidth: 2,
    borderColor: '#4AB5FF',
    opacity: 0.3,
  },

  /* ---------- Title Section ---------- */
  titleSection: {
    alignItems: 'center',
    paddingHorizontal: 30,
    marginBottom: 35,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
  },
  customerNameText: {
    fontWeight: '700',
    color: '#4AB5FF',
  },

  /* ---------- Ratings Container ---------- */
  ratingsContainer: {
    paddingHorizontal: 20,
    gap: 20,
  },

  /* ---------- Rating Card ---------- */
  ratingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  ratingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  ratingLabel: {
    fontSize: 19,
    fontWeight: '700',
    color: '#1E293B',
    letterSpacing: 0.2,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  star: {
    marginHorizontal: 2,
  },
  ratingText: {
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    color: '#4AB5FF',
    marginTop: 8,
  },

  /* ---------- Submit Button ---------- */
  submitButton: {
    backgroundColor: '#4AB5FF',
    marginHorizontal: 20,
    marginTop: 35,
    paddingVertical: 18,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#4AB5FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  submitButtonInactive: {
    backgroundColor: '#CBD5E1',
    shadowColor: '#000',
    shadowOpacity: 0.1,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitIcon: {
    marginRight: 10,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  /* ---------- Helper Text ---------- */
  helperText: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 14,
    marginTop: 20,
    fontStyle: 'italic',
    paddingHorizontal: 40,
  },
});