import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator,
  Image,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import axios from 'axios';
import { useRoute, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../../../config/apiconfig';

export default function ProjectSearchResultScreen() {
  const route = useRoute();
  const navigation = useNavigation();

  const {
    customerId,
    subServiceIds = [],
    visitingDate,
    slotIds = [],
    location: projectLocation,
    locationText,
    selectedServices = [],
    selectedSubservices = [],
    isUrgent = false,
  } = route.params || {};

  const [handymen, setHandymen] = useState([]);
  const [filteredHandymen, setFilteredHandymen] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sendingRequest, setSendingRequest] = useState({});
  const [favorites, setFavorites] = useState({});

  // Filter states
  const [searchName, setSearchName] = useState('');
  const [maxDistance, setMaxDistance] = useState(100);
  const [maxPrice, setMaxPrice] = useState(1000);
  const [minRating, setMinRating] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('');

  // Load handymen on mount
  useEffect(() => {
    fetchHandymen();
  }, []);

  // Apply filters whenever they change
  useEffect(() => {
    applyFilters();
  }, [handymen, searchName, maxDistance, maxPrice, minRating, sortBy]);

  const fetchHandymen = async () => {
    try {
      setIsLoading(true);

      // TODO: Replace with your actual Project API endpoint
      const payload = {
        CustomerId: customerId,
        SubServiceIds: subServiceIds,
        VisitingDate: visitingDate,
        SlotIds: slotIds,
        Location: {
          Latitude: projectLocation?.lat || 0,
          Longitude: projectLocation?.lng || 0,
        },
        IsUrgent: isUrgent,
      };

      console.log('Fetching handymen with payload:', payload);

      // REPLACE THIS URL WITH YOUR ACTUAL ENDPOINT
      const response = await axios.post(
        `${BASE_URL}/ProjectApi/GetAvailableHandymen`,
        payload
      );

      console.log('Handymen response:', response.data);

      if (response.data && response.data.Handymen) {
        setHandymen(response.data.Handymen);
        
        // Initialize favorites
        const favs = {};
        response.data.Handymen.forEach(h => {
          favs[h.handymanId] = h.isFavorite || false;
        });
        setFavorites(favs);
      } else {
        setHandymen([]);
      }

    } catch (error) {
      console.error('Error fetching handymen:', error);
      Alert.alert(
        'Error',
        error.response?.data?.Message || 'Failed to load handymen'
      );
      setHandymen([]);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...handymen];

    // Name search
    if (searchName) {
      filtered = filtered.filter(h =>
        h.name.toLowerCase().includes(searchName.toLowerCase())
      );
    }

    // Distance filter
    filtered = filtered.filter(h =>
      h.distance <= maxDistance || h.worksEverywhere
    );

    // Price filter
    filtered = filtered.filter(h => {
      const totalPrice = getTotalPrice(h.subservices);
      return totalPrice <= maxPrice;
    });

    // Rating filter
    if (minRating > 0) {
      filtered = filtered.filter(h => h.rating >= minRating);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-high':
          return getTotalPrice(b.subservices) - getTotalPrice(a.subservices);
        case 'price-low':
          return getTotalPrice(a.subservices) - getTotalPrice(b.subservices);
        case 'rating-high':
          return b.rating - a.rating;
        case 'rating-low':
          return a.rating - b.rating;
        case 'distance-near':
          return a.distance - b.distance;
        case 'distance-far':
          return b.distance - a.distance;
        default:
          return 0;
      }
    });

    setFilteredHandymen(filtered);
  };

  const getTotalPrice = (subservices) => {
    return subservices.reduce((sum, s) => sum + (s.pricePerHour || 0), 0);
  };

  const resetFilters = () => {
    setSearchName('');
    setMaxDistance(100);
    setMaxPrice(1000);
    setMinRating(0);
    setSortBy('');
  };

  const toggleFavorite = async (handymanId) => {
    try {
      const isFavorite = favorites[handymanId];

      if (isFavorite) {
        await axios.delete(
          `${BASE_URL}/HandymanServicesApi/CustomerApi/RemoveFavorite/${customerId}/${handymanId}`
        );
      } else {
        await axios.post(
          `${BASE_URL}/HandymanServicesApi/CustomerApi/AddFavorite`,
          { c_id: customerId, h_id: handymanId }
        );
      }

      setFavorites(prev => ({ ...prev, [handymanId]: !isFavorite }));
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleSendRequest = async (handyman) => {
    try {
      setSendingRequest(prev => ({ ...prev, [handyman.handymanId]: true }));

      const payload = {
        CustomerId: customerId,
        HandymanId: handyman.handymanId,
        SubServiceIds: subServiceIds,
        VisitingDate: visitingDate,
        SlotIds: slotIds,
        Location: {
          Latitude: projectLocation?.lat || 0,
          Longitude: projectLocation?.lng || 0,
        },
        IsUrgent: isUrgent,
      };

      console.log('Sending request:', payload);

      const response = await axios.post(
        `${BASE_URL}/HandymanServicesApi/ProjectApi/CreateProjectRequest`,
        payload
      );

      console.log('Request response:', response.data);

      if (response.data.Success) {
        Alert.alert(
          '✅ Success',
          `Request sent to ${handyman.name}!\n\nThe handyman will review and respond soon.`,
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert('⚠️ Notice', response.data.Message);
      }

    } catch (error) {
      console.error('Error sending request:', error);
      Alert.alert(
        '❌ Error',
        error.response?.data?.Message || 'Failed to send request'
      );
    } finally {
      setSendingRequest(prev => ({ ...prev, [handyman.handymanId]: false }));
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getUserImageSrc = (handyman) => {
    if (handyman.image && handyman.imageContentType) {
      return `data:${handyman.imageContentType};base64,${handyman.image}`;
    }
    return null;
  };

  if (isLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={styles.loadingText}>Finding available handymen...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#8B5CF6" />

      {/* Header */}
      <LinearGradient
        colors={['#8B5CF6', '#6366F1']}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={28} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Available Handymen</Text>
          <Text style={styles.headerSubtitle}>
            {filteredHandymen.length} of {handymen.length} found
          </Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView}>
        {/* Project Details Card */}
        <View style={styles.detailsCard}>
          <Text style={styles.detailsTitle}>Project Details</Text>
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <View style={[styles.detailIcon, styles.detailIconBlue]}>
                <MaterialCommunityIcons name="calendar" size={20} color="#3B82F6" />
              </View>
              <View style={styles.detailText}>
                <Text style={styles.detailLabel}>Date</Text>
                <Text style={styles.detailValue}>{formatDate(visitingDate)}</Text>
              </View>
            </View>

            <View style={styles.detailItem}>
              <View style={[styles.detailIcon, styles.detailIconGreen]}>
                <MaterialCommunityIcons name="clock-outline" size={20} color="#10B981" />
              </View>
              <View style={styles.detailText}>
                <Text style={styles.detailLabel}>Time Slots</Text>
                <Text style={styles.detailValue}>{slotIds.length} selected</Text>
              </View>
            </View>

            <View style={styles.detailItem}>
              <View style={[styles.detailIcon, styles.detailIconPurple]}>
                <MaterialCommunityIcons name="briefcase" size={20} color="#8B5CF6" />
              </View>
              <View style={styles.detailText}>
                <Text style={styles.detailLabel}>Services</Text>
                <Text style={styles.detailValue}>{selectedSubservices.length}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={styles.searchBar}>
            <MaterialCommunityIcons name="magnify" size={20} color="#64748B" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name..."
              value={searchName}
              onChangeText={setSearchName}
            />
            {searchName ? (
              <TouchableOpacity onPress={() => setSearchName('')}>
                <MaterialCommunityIcons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            ) : null}
          </View>

          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setShowFilters(!showFilters)}
          >
            <MaterialCommunityIcons name="tune" size={20} color="#FFF" />
            <Text style={styles.filterButtonText}>Filters</Text>
            {(maxDistance < 100 || maxPrice < 1000 || minRating > 0 || sortBy) && (
              <View style={styles.filterBadge} />
            )}
          </TouchableOpacity>
        </View>

        {/* Filters Panel */}
        {showFilters && (
          <View style={styles.filtersPanel}>
            <View style={styles.filtersHeader}>
              <Text style={styles.filtersTitle}>Filter Options</Text>
              <TouchableOpacity onPress={resetFilters}>
                <Text style={styles.resetText}>Reset All</Text>
              </TouchableOpacity>
            </View>

            {/* Sort By */}
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>Sort By</Text>
              <View style={styles.sortButtons}>
                {[
                  { value: '', label: 'Default' },
                  { value: 'price-low', label: 'Price ↑' },
                  { value: 'price-high', label: 'Price ↓' },
                  { value: 'rating-high', label: 'Rating ↓' },
                  { value: 'distance-near', label: 'Distance ↑' },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.sortButton,
                      sortBy === option.value && styles.sortButtonActive,
                    ]}
                    onPress={() => setSortBy(option.value)}
                  >
                    <Text
                      style={[
                        styles.sortButtonText,
                        sortBy === option.value && styles.sortButtonTextActive,
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Distance Slider */}
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>
                Max Distance: {maxDistance} km
              </Text>
              <View style={styles.sliderContainer}>
                <Text style={styles.sliderMin}>5</Text>
                <View style={styles.sliderTrack}>
                  <View
                    style={[
                      styles.sliderFill,
                      { width: `${((maxDistance - 5) / 95) * 100}%` },
                    ]}
                  />
                </View>
                <Text style={styles.sliderMax}>100</Text>
              </View>
            </View>

            {/* Price Slider */}
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>
                Max Price: ${maxPrice}/hr
              </Text>
              <View style={styles.sliderContainer}>
                <Text style={styles.sliderMin}>$0</Text>
                <View style={styles.sliderTrack}>
                  <View
                    style={[
                      styles.sliderFill,
                      { width: `${(maxPrice / 1000) * 100}%` },
                    ]}
                  />
                </View>
                <Text style={styles.sliderMax}>$1000</Text>
              </View>
            </View>

            {/* Rating Slider */}
            <View style={styles.filterGroup}>
              <Text style={styles.filterLabel}>
                Min Rating: {minRating > 0 ? minRating.toFixed(1) : 'Any'}
              </Text>
              <View style={styles.sliderContainer}>
                <Text style={styles.sliderMin}>Any</Text>
                <View style={styles.sliderTrack}>
                  <View
                    style={[
                      styles.sliderFill,
                      { width: `${(minRating / 5) * 100}%` },
                    ]}
                  />
                </View>
                <Text style={styles.sliderMax}>5.0 ⭐</Text>
              </View>
            </View>
          </View>
        )}

        {/* No Results */}
        {filteredHandymen.length === 0 && (
          <View style={styles.noResultsCard}>
            <MaterialCommunityIcons name="magnify" size={64} color="#CBD5E1" />
            <Text style={styles.noResultsTitle}>No handymen found</Text>
            <Text style={styles.noResultsText}>
              Try adjusting your filters or search criteria
            </Text>
            <TouchableOpacity
              style={styles.resetButton}
              onPress={resetFilters}
            >
              <Text style={styles.resetButtonText}>Reset Filters</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Handymen List */}
        {filteredHandymen.map((handyman) => (
          <View key={handyman.handymanId} style={styles.handymanCard}>
            {/* Profile Header */}
            <View style={styles.profileHeader}>
              <View style={styles.avatarContainer}>
                {getUserImageSrc(handyman) ? (
                  <Image
                    source={{ uri: getUserImageSrc(handyman) }}
                    style={styles.avatar}
                  />
                ) : (
                  <View style={styles.avatarFallback}>
                    <MaterialCommunityIcons name="account" size={32} color="#94A3B8" />
                  </View>
                )}
                {handyman.worksEverywhere && (
                  <View style={styles.worldBadge}>
                    <Text style={styles.worldBadgeText}>🌍</Text>
                  </View>
                )}
              </View>

              <View style={styles.profileInfo}>
                <Text style={styles.handymanName}>{handyman.name}</Text>
                <View style={styles.metaRow}>
                  <View style={styles.ratingContainer}>
                    <MaterialCommunityIcons name="star" size={14} color="#F59E0B" />
                    <Text style={styles.ratingText}>{handyman.rating.toFixed(1)}</Text>
                  </View>
                  <Text style={styles.metaSeparator}>•</Text>
                  <View style={styles.experienceContainer}>
                    <MaterialCommunityIcons name="medal" size={14} color="#8B5CF6" />
                    <Text style={styles.experienceText}>{handyman.experienceYears}y</Text>
                  </View>
                </View>
                <View style={styles.locationRow}>
                  <MaterialCommunityIcons name="map-marker" size={14} color="#64748B" />
                  <Text style={styles.locationText}>
                    {handyman.distance} km away
                    {handyman.worksEverywhere && ' (No limit)'}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.favoriteButton}
                onPress={() => toggleFavorite(handyman.handymanId)}
              >
                <MaterialCommunityIcons
                  name={favorites[handyman.handymanId] ? 'heart' : 'heart-outline'}
                  size={24}
                  color={favorites[handyman.handymanId] ? '#EF4444' : '#94A3B8'}
                />
              </TouchableOpacity>
            </View>

            {/* Services */}
            <View style={styles.servicesSection}>
              <Text style={styles.servicesTitle}>Services:</Text>
              {handyman.subservices.map((service) => (
                <View key={service.sub_id} style={styles.serviceRow}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  <View style={styles.priceTag}>
                    <MaterialCommunityIcons name="currency-usd" size={12} color="#10B981" />
                    <Text style={styles.priceText}>{service.pricePerHour}/hr</Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Total */}
            <View style={styles.totalSection}>
              <Text style={styles.totalLabel}>Est. Total/hr:</Text>
              <Text style={styles.totalValue}>
                ${getTotalPrice(handyman.subservices)}
              </Text>
            </View>

            {/* Notice */}
            <View style={styles.noticeBox}>
              <MaterialCommunityIcons name="information" size={14} color="#F59E0B" />
              <Text style={styles.noticeText}>
                Prices may vary based on working dates
              </Text>
            </View>

            {/* Send Request Button */}
            <TouchableOpacity
              style={styles.sendButton}
              onPress={() => handleSendRequest(handyman)}
              disabled={sendingRequest[handyman.handymanId]}
            >
              <LinearGradient
                colors={['#8B5CF6', '#6366F1']}
                style={styles.sendGradient}
              >
                {sendingRequest[handyman.handymanId] ? (
                  <>
                    <ActivityIndicator size={18} color="#FFF" />
                    <Text style={styles.sendText}>Sending...</Text>
                  </>
                ) : (
                  <>
                    <MaterialCommunityIcons name="send" size={18} color="#FFF" />
                    <Text style={styles.sendText}>Send Request</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ))}

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#64748B', fontSize: 16 },
  header: {
    paddingTop: 24,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  backButton: {
    position: 'absolute',
    left: 20,
    top: 28,
  },
  headerContent: { alignItems: 'center', marginTop: 4 },
  headerTitle: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: '#E0E7FF',
    fontSize: 14,
    marginTop: 4,
  },
  scrollView: { flex: 1 },
  detailsCard: {
    backgroundColor: '#FFF',
    margin: 16,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 16,
  },
  detailsGrid: { gap: 12 },
  detailItem: { flexDirection: 'row', alignItems: 'center' },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailIconBlue: { backgroundColor: '#DBEAFE' },
  detailIconGreen: { backgroundColor: '#D1FAE5' },
  detailIconPurple: { backgroundColor: '#EDE9FE' },
  detailText: { marginLeft: 12, flex: 1 },
  detailLabel: { fontSize: 12, color: '#64748B', marginBottom: 2 },
  detailValue: { fontSize: 14, fontWeight: '600', color: '#1E293B' },
  searchSection: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 16,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 15 },
  filterButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    position: 'relative',
  },
  filterButtonText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
  filterBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  filtersPanel: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
  },
  filtersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  filtersTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
  resetText: { color: '#8B5CF6', fontWeight: '600', fontSize: 14 },
  filterGroup: { marginBottom: 20 },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 10,
  },
  sortButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sortButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sortButtonActive: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  sortButtonText: { fontSize: 13, color: '#475569', fontWeight: '500' },
  sortButtonTextActive: { color: '#FFF' },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sliderTrack: {
    flex: 1,
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#8B5CF6',
    borderRadius: 3,
  },
  sliderMin: { fontSize: 12, color: '#94A3B8', width: 30 },
  sliderMax: { fontSize: 12, color: '#94A3B8', width: 50, textAlign: 'right' },
  noResultsCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
  },
  noResultsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginTop: 16,
  },
  noResultsText: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 8,
    textAlign: 'center',
  },
  resetButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#8B5CF6',
    borderRadius: 10,
  },
  resetButtonText: { color: '#FFF', fontWeight: '600' },
  handymanCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profileHeader: { flexDirection: 'row', marginBottom: 16 },
  avatarContainer: { position: 'relative' },
  avatar: { width: 64, height: 64, borderRadius: 32 },
  avatarFallback: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  worldBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#8B5CF6',
  },
  worldBadgeText: { fontSize: 12 },
  profileInfo: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  handymanName: { fontSize: 18, fontWeight: '700', color: '#1E293B' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  ratingContainer: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  ratingText: { fontSize: 13, fontWeight: '600', color: '#1E293B' },
  metaSeparator: { marginHorizontal: 6, color: '#94A3B8' },
  experienceContainer: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  experienceText: { fontSize: 13, fontWeight: '600', color: '#1E293B' },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
  locationText: { fontSize: 12, color: '#64748B' },
  favoriteButton: { padding: 4 },
  servicesSection: { marginBottom: 12 },
  servicesTitle: { fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 8 },
  serviceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  serviceName: { fontSize: 13, color: '#475569', flex: 1 },
  priceTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priceText: { fontSize: 12, fontWeight: '600', color: '#10B981', marginLeft: 2 },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 2,
    borderTopColor: '#E2E8F0',
    marginTop: 8,
  },
  totalLabel: { fontSize: 15, fontWeight: '600', color: '#64748B' },
  totalValue: { fontSize: 20, fontWeight: '700', color: '#8B5CF6' },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    padding: 10,
    borderRadius: 8,
    marginVertical: 12,
    gap: 6,
  },
  noticeText: { fontSize: 12, color: '#92400E', flex: 1 },
  sendButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  sendGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  sendText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
});