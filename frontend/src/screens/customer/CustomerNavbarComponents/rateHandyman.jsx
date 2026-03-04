// File: src/screens/RateHandyman.jsx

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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BASE_URL } from '../../../config/apiconfig';

export default function RateHandyman({ route, navigation }) {
  const [professionalismRating, setProfessionalismRating] = useState(0);
  const [qualityRating, setQualityRating] = useState(0);
  const [punctualityRating, setPunctualityRating] = useState(0);
  const [communicationRating, setCommunicationRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isFavorite, setIsFavorite] = useState(false);
  const [isFavoriting, setIsFavoriting] = useState(false);

  // ✅ FIX: Proper destructuring with fallback
  const {
    handymanName = 'Handyman',
    bookingId,
    subservices = [],
  } = route?.params || {};

  // ✅ FIX: Added validation logging
  console.log('RateHandyman Params:', {
    handymanName,
    bookingId,
    subservicesCount: subservices.length,
    subservices
  });

  // ✅ DEBUG: Log the first subservice structure
  if (subservices.length > 0) {
    console.log('🔍 First subservice object keys:', Object.keys(subservices[0]));
    console.log('🔍 First subservice full object:', subservices[0]);
  }

  // ✅ FIX: Helper function to get subId (handles both camelCase and snake_case)
  const getSubId = (service) => {
    return service.subId || service.sub_id || service.id;
  };

  // Initialize subservice ratings state
  const [subserviceRatings, setSubserviceRatings] = useState(
    subservices.reduce((acc, service) => {
      const subId = getSubId(service);
      if (subId) {
        acc[subId] = 0;
      }
      return acc;
    }, {})
  );

  // Animation values for each star category
  const [starAnimations] = useState(() => {
    const animations = {
      professionalism: [1, 2, 3, 4, 5].map(() => new Animated.Value(1)),
      quality: [1, 2, 3, 4, 5].map(() => new Animated.Value(1)),
      punctuality: [1, 2, 3, 4, 5].map(() => new Animated.Value(1)),
      communication: [1, 2, 3, 4, 5].map(() => new Animated.Value(1)),
    };

    // Dynamic subservice animations
    subservices.forEach(service => {
      const subId = getSubId(service);
      if (subId) {
        animations[`subservice_${subId}`] = [1, 2, 3, 4, 5].map(() => new Animated.Value(1));
      }
    });

    return animations;
  });

  // Animate star press
  const animateStar = (category, index) => {
    Animated.sequence([
      Animated.timing(starAnimations[category][index], {
        toValue: 1.4,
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
    switch (category) {
      case 'professionalism':
        setProfessionalismRating(star);
        break;
      case 'quality':
        setQualityRating(star);
        break;
      case 'punctuality':
        setPunctualityRating(star);
        break;
      case 'communication':
        setCommunicationRating(star);
        break;
    }
  };

  const handleSubserviceStarPress = (subId, star) => {
    const animationKey = `subservice_${subId}`;
    if (starAnimations[animationKey]) {
      animateStar(animationKey, star - 1);
    }
    setSubserviceRatings(prev => ({
      ...prev,
      [subId]: star,
    }));
  };

  const handleAddToFavorite = async (item) => {
    if (!bookingId) {
      setMessage({ type: 'error', text: 'Booking Id is missing from Route Params' });
      return;
    }

    setIsFavoriting(true);

    try {
      // Call the AddFav endpoint with req_id
      console.log("Booking in FAv button",bookingId)
      const response = await axios.post(
        `${BASE_URL}/BookingApi/AddFavoriteHandyman/req_id?req_id=${bookingId}`
      );

      console.log('Favorite added successfully:', response.data);
      setIsFavorite(true); // Can only add, not remove in this implementation
      
      setMessage({ 
        type: 'success', 
        text: `${handymanName} added to favorites!`
      });

      // Clear message after 3 seconds
      setTimeout(() => {
        setMessage({ type: '', text: '' });
      }, 3000);
      
    } catch (err) {
      console.error('Error adding favorite:', err);
      
      let errorMessage = 'Failed to add favorite. Please try again.';
      
      if (err.response?.status === 409) {
        errorMessage = 'Handyman already in favorites';
        setIsFavorite(true); // Update UI state to match server state
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      }
      
      setMessage({ type: 'error', text: errorMessage });
      
      // Clear error message after 3 seconds
      setTimeout(() => {
        setMessage({ type: '', text: '' });
      }, 3000);
    } finally {
      setIsFavoriting(false);
    }
  };

  const handleSubmit = async () => {
    // Validation for handyman factors
    if (
      professionalismRating === 0 ||
      qualityRating === 0 ||
      punctualityRating === 0 ||
      communicationRating === 0
    ) {
      Alert.alert(
        'Incomplete Rating',
        'Please rate all four handyman aspects before submitting.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Validation for subservices
    const unratedSubservices = subservices.filter(service => {
      const subId = getSubId(service);
      return !subId || subserviceRatings[subId] === 0;
    });

    if (unratedSubservices.length > 0) {
      Alert.alert(
        'Incomplete Rating',
        'Please rate all services before submitting.',
        [{ text: 'OK' }]
      );
      return;
    }

    // ✅ NEW: Validate subservice data structure
    console.log('🔍 Validating subservices...');
    console.log('Subservices array:', subservices);
    console.log('Subservice ratings state:', subserviceRatings);
    
    for (const service of subservices) {
      const subId = getSubId(service);
      if (!subId) {
        Alert.alert('Error', `Subservice "${service.name}" is missing ID. Available keys: ${Object.keys(service).join(', ')}`);
        return;
      }
      if (typeof subId !== 'number' && typeof subId !== 'string') {
        console.warn(`⚠️ sub_id has unexpected type:`, typeof subId, subId);
      }
    }

    setIsSubmitting(true);

    try {
      // Build SubserviceRatings array
      const subserviceRatingsArray = subservices.map(service => {
        const subId = getSubId(service);
        return {
          SubId: parseInt(subId, 10), // ✅ Ensure it's an integer
          Rating: parseInt(subserviceRatings[subId], 10), // ✅ Ensure it's an integer
        };
      });

      const payload = {
        ReqId: parseInt(bookingId, 10), // ✅ Ensure integer
        RatedBy: 'Customer',
        Professionalism: professionalismRating,
        QualityOfWork: qualityRating,
        Punctuality: punctualityRating,
        Communication: communicationRating,
        CustomerCommunication: 0,
        CustomerCooperation: 0,
        SubserviceRatings: subserviceRatingsArray,
      };

      console.log('📤 Submitting handyman rating:', payload);
      console.log('📊 Subservice Ratings Array:', JSON.stringify(subserviceRatingsArray, null, 2));

      const res = await axios.post(
        `${BASE_URL}/BookingApi/SubmitMultiFactorRating`,
        payload
      );

      console.log('✅ API Response:', res.data);

      Alert.alert(
        'Success! ⭐',
        res.data.message || 'Rating submitted successfully',
        [
          {
            text: 'Done',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('❌ Error submitting rating:', error);
      console.error('❌ Error response:', error.response?.data);
      console.error('❌ Error status:', error.response?.status);
      
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.details ||
        'Failed to submit rating. Please try again.';
      
      Alert.alert(
        'Error Submitting Rating',
        errorMessage,
        [{ text: 'OK' }]
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStarRating = (category, rating, label, icon, iconColor, bgColor) => {
    const animations = starAnimations[category];

    return (
      <View style={styles.ratingCard}>
        <View style={styles.ratingHeader}>
          <View style={[styles.iconContainer, { backgroundColor: bgColor }]}>
            <MaterialCommunityIcons name={icon} size={26} color={iconColor} />
          </View>
          <Text style={styles.ratingLabel}>{label}</Text>
        </View>

        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={`${category}-star-${star}`}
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
                  size={40}
                  color={star <= rating ? '#FFD700' : '#D1D5DB'}
                  style={styles.star}
                />
              </Animated.View>
            </TouchableOpacity>
          ))}
        </View>

        {rating > 0 && (
          <Text style={styles.ratingText}>
            {rating === 1 && '⭐ Needs Improvement'}
            {rating === 2 && '⭐⭐ Fair'}
            {rating === 3 && '⭐⭐⭐ Good'}
            {rating === 4 && '⭐⭐⭐⭐ Very Good'}
            {rating === 5 && '⭐⭐⭐⭐⭐ Outstanding'}
          </Text>
        )}
      </View>
    );
  };

  const renderSubserviceRating = (service) => {
    const subId = getSubId(service);
    if (!subId) {
      console.error('❌ Service missing ID:', service);
      return null;
    }

    const rating = subserviceRatings[subId];
    const animationKey = `subservice_${subId}`;
    const animations = starAnimations[animationKey] || [1, 2, 3, 4, 5].map(() => new Animated.Value(1));

    return (
      <View key={`subservice-${subId}`} style={styles.subserviceCard}>
        <View style={styles.subserviceHeader}>
          <View style={styles.subserviceIconContainer}>
            <MaterialCommunityIcons name="tools" size={22} color="#EC4899" />
          </View>
          <View style={styles.subserviceInfo}>
            <Text style={styles.subserviceLabel}>{service.name}</Text>
            <Text style={styles.subservicePrice}>Rs {service.price}</Text>
          </View>
        </View>

        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity
              key={`subservice-${subId}-star-${star}`}
              onPress={() => handleSubserviceStarPress(subId, star)}
              activeOpacity={0.7}
            >
              <Animated.View
                style={{
                  transform: [{ scale: animations[star - 1] }],
                }}
              >
                <MaterialCommunityIcons
                  name={star <= rating ? 'star' : 'star-outline'}
                  size={36}
                  color={star <= rating ? '#FFD700' : '#D1D5DB'}
                  style={styles.star}
                />
              </Animated.View>
            </TouchableOpacity>
          ))}
        </View>

        {rating > 0 && (
          <Text style={styles.subserviceRatingText}>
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

  const totalRatingsNeeded = 4 + subservices.length;
  const completedRatings =
    (professionalismRating > 0 ? 1 : 0) +
    (qualityRating > 0 ? 1 : 0) +
    (punctualityRating > 0 ? 1 : 0) +
    (communicationRating > 0 ? 1 : 0) +
    subservices.filter(service => {
      const subId = getSubId(service);
      return subId && subserviceRatings[subId] > 0;
    }).length;

  const allRatingsComplete = completedRatings === totalRatingsNeeded;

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
        <Text style={styles.headerTitle}>Rate Handyman</Text>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Handyman Image */}
        <View style={styles.imageContainer}>
          <View style={styles.imageWrapper}>
            <Image
              source={require('../../../../assets/images/handymanlogo.png')}
              style={styles.handymanImage}
            />
            <View style={styles.imageBorder} />
          </View>
        </View>

        {/* Title Section */}
        <View style={styles.titleSection}>
          <Text style={styles.title}>Rate Your Experience</Text>
          <Text style={styles.subtitle}>
            How did{' '}
            <Text style={styles.handymanNameText}>{handymanName}</Text>{' '}
            perform?
          </Text>
        </View>

        {/* Handyman Performance Section */}
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="account-star" size={24} color="#10B981" />
          <Text style={styles.sectionTitle}>Handyman Performance</Text>
        </View>

        <View style={styles.ratingsContainer}>
          {renderStarRating(
            'professionalism',
            professionalismRating,
            'Professionalism',
            'account-tie',
            '#8B5CF6',
            '#F3E8FF'
          )}

          {renderStarRating(
            'quality',
            qualityRating,
            'Quality of Work',
            'certificate',
            '#10B981',
            '#D1FAE5'
          )}

          {renderStarRating(
            'punctuality',
            punctualityRating,
            'Punctuality',
            'clock-check',
            '#F59E0B',
            '#FEF3C7'
          )}

          {renderStarRating(
            'communication',
            communicationRating,
            'Communication',
            'message-text',
            '#3B82F6',
            '#DBEAFE'
          )}
        </View>

        {/* Services Performance Section */}
        {subservices.length > 0 && (
          <>
            <View style={styles.sectionHeader}>
              <MaterialCommunityIcons name="wrench" size={24} color="#EC4899" />
              <Text style={styles.sectionTitle}>Service Quality</Text>
            </View>

            <View style={styles.subservicesContainer}>
              {subservices.map(service => renderSubserviceRating(service))}
            </View>
          </>
        )}

        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${(completedRatings / totalRatingsNeeded) * 100}%`,
                },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {completedRatings} of {totalRatingsNeeded} ratings completed
          </Text>
        </View>

        <View>
          <TouchableOpacity 
              style={[
            styles.favoriteButton,
            isFavoriting && styles.favoriteButtonDisabled,
            styles.favoriteButtonInactive,
          ]}
          onPress={handleAddToFavorite}
          // disabled={isFavoriting || isFavorite}
          activeOpacity={0.8}
            >
              {isFavoriting ? (
            <Text style={styles.submitText}>Adding to favorites...</Text>
          ) : (
            <>
              <MaterialCommunityIcons
                name="heart"
                size={24}
                color="red"
                style={styles.favoriteIcon}
              />
              <Text style={styles.favoriteText}>Add to Favorite</Text>
            </>
          )}
            </TouchableOpacity>

        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            isSubmitting && styles.submitButtonDisabled,
            !allRatingsComplete && styles.submitButtonInactive,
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
          Your honest feedback helps us maintain quality service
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

  /* ---------- Handyman Image ---------- */
  imageContainer: {
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 25,
  },
  imageWrapper: {
    position: 'relative',
  },
  handymanImage: {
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
    borderColor: '#10B981',
    opacity: 0.3,
  },

  /* ---------- Title Section ---------- */
  titleSection: {
    alignItems: 'center',
    paddingHorizontal: 30,
    marginBottom: 25,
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
  handymanNameText: {
    fontWeight: '700',
    color: '#10B981',
  },

  /* ---------- Section Headers ---------- */
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#1E293B',
  },

  /* ---------- Ratings Container ---------- */
  ratingsContainer: {
    paddingHorizontal: 20,
    gap: 16,
  },

  /* ---------- Rating Card ---------- */
  ratingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  ratingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  ratingLabel: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1E293B',
    letterSpacing: 0.2,
  },
  starsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 10,
  },
  star: {
    marginHorizontal: 1,
  },
  ratingText: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: '#10B981',
    marginTop: 6,
  },

  /* ---------- Subservices Section ---------- */
  subservicesContainer: {
    paddingHorizontal: 20,
    gap: 14,
    marginBottom: 10,
  },
  subserviceCard: {
    backgroundColor: '#FFF5F7',
    borderRadius: 16,
    padding: 18,
    elevation: 2,
    shadowColor: '#EC4899',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 2,
    borderColor: '#FCE7F3',
  },
  subserviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  subserviceIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FCE7F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  subserviceInfo: {
    flex: 1,
  },
  subserviceLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  subservicePrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#EC4899',
  },
  subserviceRatingText: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '600',
    color: '#EC4899',
    marginTop: 6,
  },

  /* ---------- Progress Bar ---------- */
  progressContainer: {
    paddingHorizontal: 20,
    marginTop: 25,
    marginBottom: 10,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  progressText: {
    textAlign: 'center',
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
  },

  /* ---------- Submit Button ---------- */
  submitButton: {
    backgroundColor: '#10B981',
    marginHorizontal: 20,
    marginTop: 25,
    paddingVertical: 18,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#10B981',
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

/* ---------- Add To Favourite Button ---------- */
  favoriteButton: {
    backgroundColor: '#d32f2f',
    marginHorizontal: 20,
    marginTop: 25,
    paddingVertical: 18,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#CBD5E1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  // favoriteButtonInactive: {
  //   backgroundColor: '#CBD5E1',
  //   shadowColor: '#000',
  //   shadowOpacity: 0.1,
  // },
  favoriteButtonDisabled: {
    opacity: 0.6,
  },
  favoriteIcon: {
    marginRight: 10,
  },
  favoriteText: {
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