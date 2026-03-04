import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Image,
  Modal,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import { BASE_URL } from '../config/apiconfig';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const AvailableContractScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const {
    handymen: initialHandymen,
    Custid,
    customerCoords,
    StartDate,
    EndDate,
    TotalDays,
    isUrgent,
    contractType,
    IsPeakHours,
    PeakLevel,
    BusyHandymanCount
  } = route.params || {};

  const [handymenData, setHandymenData] = useState([]);
  const [filteredHandymen, setFilteredHandymen] = useState([]);
  const [requestedHandymen, setRequestedHandymen] = useState(new Set());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedHandymanDetails, setSelectedHandymanDetails] = useState(null);
  const [sortBy, setSortBy] = useState('none');
  const [showFilters, setShowFilters] = useState(false);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [monthlyPayOffers, setMonthlyPayOffers] = useState({});

  useEffect(() => {
    if (initialHandymen) {
      console.log('✅ Received handymen data:', initialHandymen.length);
      setHandymenData(initialHandymen);
      setFilteredHandymen(initialHandymen);
    }
  }, [initialHandymen]);

  useEffect(() => {
    applyFiltersAndSort();
  }, [sortBy, handymenData, showFavoritesOnly]);

  const applyFiltersAndSort = () => {
    let filtered = [...handymenData];

    if (showFavoritesOnly) {
      filtered = filtered.filter(h => h.isFavorite === true);
    }

    switch (sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => a.finalServicePrice - b.finalServicePrice);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.finalServicePrice - a.finalServicePrice);
        break;
      case 'rating-asc':
        filtered.sort((a, b) => a.rating - b.rating);
        break;
      case 'rating-desc':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'distance-asc':
        filtered.sort((a, b) => a.distance - b.distance);
        break;
      case 'distance-desc':
        filtered.sort((a, b) => b.distance - a.distance);
        break;
      default:
        break;
    }

    setFilteredHandymen(filtered);
  };

  const updateMonthlyPayOffer = (handymanId, value) => {
    setMonthlyPayOffers(prev => ({
      ...prev,
      [handymanId]: value
    }));
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getImageUri = (handyman) => {
    if (handyman.image && handyman.imageContentType) {
      return `data:${handyman.imageContentType};base64,${handyman.image}`;
    }
    return null;
  };

  const openDetailsModal = (handyman) => {
    setSelectedHandymanDetails({
      name: handyman.name,
      startDate: handyman.startDate,
      endDate: handyman.endDate,
      contractDuration: handyman.contractDuration,
      subservices: handyman.subservices,
      finalServicePrice: handyman.finalServicePrice,
      baseServicePrice: handyman.baseServicePrice,
      conflictDays: handyman.conflictDays,
      availabilityPercentage: handyman.availabilityPercentage,
      isFullyAvailable: handyman.isFullyAvailable,
      busyDates: handyman.busyDates || [],
      availableDates: handyman.availableDates || []
    });
    setIsModalOpen(true);
  };

  const closeDetailsModal = () => {
    setIsModalOpen(false);
    setSelectedHandymanDetails(null);
  };

  const handleRequest = async (handyman) => {
    console.log('\n╔═══════════════════════════════════════════════════════════╗');
    console.log('║           📋 SENDING CONTRACT REQUEST                     ║');
    console.log('╚═══════════════════════════════════════════════════════════╝\n');

    setRequestedHandymen(prev => new Set(prev).add(handyman.id));

    if (!handyman.handymanId) {
      console.error('❌ ERROR: Missing Handyman ID');
      Alert.alert('Error', 'Handyman ID is missing. Please try again.');
      setRequestedHandymen(prev => {
        const newSet = new Set(prev);
        newSet.delete(handyman.id);
        return newSet;
      });
      return;
    }

    if (!handyman.subservices || handyman.subservices.length === 0) {
      console.error('❌ ERROR: Missing Subservices');
      Alert.alert('Error', 'Subservices data is missing.');
      setRequestedHandymen(prev => {
        const newSet = new Set(prev);
        newSet.delete(handyman.id);
        return newSet;
      });
      return;
    }

    // Get monthly pay offer
    const monthlyPayOfferStr = monthlyPayOffers[handyman.handymanId] || '';
    let monthlyPayOffer = null;

    if (monthlyPayOfferStr && monthlyPayOfferStr.trim() !== '') {
      const parsedMonthlyPay = parseFloat(monthlyPayOfferStr);

      if (isNaN(parsedMonthlyPay)) {
        Alert.alert('Invalid Input', 'Please enter a valid number for monthly pay offer');
        setRequestedHandymen(prev => {
          const newSet = new Set(prev);
          newSet.delete(handyman.id);
          return newSet;
        });
        return;
      }

      if (parsedMonthlyPay <= 0) {
        Alert.alert('Invalid Amount', 'Monthly pay offer must be greater than 0');
        setRequestedHandymen(prev => {
          const newSet = new Set(prev);
          newSet.delete(handyman.id);
          return newSet;
        });
        return;
      }

      monthlyPayOffer = parsedMonthlyPay;
    }

    // Build subservices payload
    const subservicesPayload = handyman.subservices.map(service => ({
      sub_id: service.sub_id,
      price: service.pricePerHour
    }));

    const fullPayload = {
      c_id: Custid,
      h_id: handyman.handymanId,
      locationlat: customerCoords?.lat ?? null,
      locationlong: customerCoords?.lng ?? null,
      contract_start_date: handyman.startDate,
      contract_end_date: handyman.endDate,
      contract_duration: handyman.contractDuration,
      subservices: subservicesPayload,
      is_urgent: isUrgent,
      contract_type: contractType || 'Fixed',
      monthly_pay_offer: monthlyPayOffer
    };

    console.log('📊 Complete Payload:', JSON.stringify(fullPayload, null, 2));
    console.log('🔥 URGENT FLAG:', isUrgent);
    console.log('💰 MONTHLY PAY OFFER:', monthlyPayOffer || 'Not provided');

    try {
      const response = await axios.post(
        `${BASE_URL}/RequestApi/SendContractRequest`,
        fullPayload
      );

      console.log('✅ CONTRACT REQUEST SUCCESSFUL', response.data);
      
      Alert.alert(
        'Success',
        `Contract request sent successfully to ${handyman.name}!${isUrgent ? '\n⚡ Urgent Contract (2x Rate)' : ''}`
      );
    } catch (error) {
      console.error('❌ CONTRACT REQUEST FAILED');
      console.error('Status:', error.response?.status);
      console.error('Error:', error.response?.data || error.message);

      Alert.alert(
        'Error',
        error.response?.data?.Message || 'Failed to send contract request. Please try again.'
      );

      setRequestedHandymen(prev => {
        const newSet = new Set(prev);
        newSet.delete(handyman.id);
        return newSet;
      });
    }
  };

  const resetAllFilters = () => {
    setSortBy('none');
    setShowFavoritesOnly(false);
  };

  const renderHandymanCard = ({ item: handyman }) => {
    const isRequested = requestedHandymen.has(handyman.id);
    const monthlyPayOffer = monthlyPayOffers[handyman.handymanId] || '';
    const imageUri = getImageUri(handyman);

    return (
      <View style={styles.card}>
        {handyman.isFavorite && (
          <View style={styles.favoriteBadge}>
            <Icon name="heart" size={14} color="#fff" />
            <Text style={styles.favoriteBadgeText}>Favorite</Text>
          </View>
        )}

        <View style={styles.cardHeader}>
          <View style={styles.profileContainer}>
            <Image
              source={imageUri ? { uri: imageUri } : require('../assets/user.png')}
              style={styles.profileImage}
            />
            <View style={styles.statusIndicator} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.handymanName}>{handyman.name}</Text>
            <View style={styles.profileStats}>
              <View style={styles.rating}>
                <Icon name="star" size={14} color="#FFD700" />
                <Text style={styles.ratingValue}>{handyman.rating.toFixed(1)}</Text>
              </View>
              <Text style={styles.divider}>•</Text>
              <View style={styles.distance}>
                <Icon name="map-marker" size={14} color="#666" />
                <Text style={styles.distanceValue}>{handyman.distance} km</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.scheduleSection}>
          <View style={styles.scheduleItem}>
            <Icon name="calendar" size={16} color="#667eea" />
            <Text style={styles.scheduleLabel}>Contract: </Text>
            <Text style={styles.scheduleValue}>{handyman.contractDuration} Days</Text>
          </View>
          <Text style={styles.scheduleDate}>
            {formatDate(handyman.startDate)} - {formatDate(handyman.endDate)}
          </Text>
        </View>

        <View style={styles.availabilitySection}>
          <Text style={styles.availabilityLabel}>Availability:</Text>
          <Text style={[
            styles.availabilityPercentage,
            handyman.isFullyAvailable ? styles.fullyAvailable : styles.partiallyAvailable
          ]}>
            {handyman.availabilityPercentage}%
          </Text>
        </View>

        {!handyman.isFullyAvailable && handyman.busyDates && handyman.busyDates.length > 0 && (
          <View style={styles.busyWarning}>
            <Text style={styles.warningIcon}>⚠️</Text>
            <Text style={styles.warningText}>
              Busy on {handyman.conflictDays} {handyman.conflictDays === 1 ? 'day' : 'days'}
            </Text>
          </View>
        )}

        {handyman.subservices && handyman.subservices.length > 0 && (
          <View style={styles.servicesSection}>
            <Text style={styles.servicesTitle}>Services & Pricing</Text>
            {handyman.subservices.map((service, idx) => (
              <View key={idx} style={styles.serviceItem}>
                <Text style={styles.serviceName}>{service.name}</Text>
                <Text style={styles.servicePrice}>PKR {service.pricePerHour.toFixed(2)}/hr</Text>
              </View>
            ))}
            <View style={styles.estimatedTotal}>
              <Text style={styles.estimatedTotalLabel}>Estimated Total:</Text>
              <Text style={styles.estimatedTotalValue}>
                PKR {handyman.finalServicePrice.toFixed(2)}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.monthlyPaySection}>
          <View style={styles.monthlyPayHeader}>
            <Icon name="currency-usd" size={18} color="#667eea" />
            <Text style={styles.monthlyPayTitle}>Offer Monthly Pay</Text>
          </View>
          <View style={styles.priceInputWrapper}>
            <TextInput
              style={styles.priceInput}
              placeholder="Enter your monthly offer amount"
              keyboardType="numeric"
              value={monthlyPayOffer}
              onChangeText={(value) => updateMonthlyPayOffer(handyman.handymanId, value)}
            />
            <Text style={styles.pkrSymbol}>PKR</Text>
          </View>
          <Text style={styles.limitHint}>
            Estimated Total: PKR {handyman.finalServicePrice.toFixed(2)}
          </Text>
          <Text style={styles.optionalHint}>
            Optional: Make any offer or leave empty to accept estimate
          </Text>
        </View>

        <View style={styles.cardFooter}>
          <TouchableOpacity
            style={styles.viewDetailsButton}
            onPress={() => openDetailsModal(handyman)}
          >
            <Text style={styles.viewDetailsButtonText}>View Full Details</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.requestButton,
              isRequested && styles.requestButtonDisabled,
              isUrgent && !isRequested && styles.requestButtonUrgent
            ]}
            onPress={() => !isRequested && handleRequest(handyman)}
            disabled={isRequested}
          >
            <Text style={styles.requestButtonText}>
              {isRequested ? 'Request Sent' : (isUrgent ? '⚡ Send Urgent Contract' : 'Send Contract Request')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderDetailsModal = () => {
    if (!selectedHandymanDetails) return null;

    return (
      <Modal
        visible={isModalOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={closeDetailsModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedHandymanDetails.name} - Contract Details
              </Text>
              <TouchableOpacity onPress={closeDetailsModal} style={styles.modalCloseButton}>
                <Icon name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              {/* Contract Period */}
              <View style={styles.modalSection}>
                <View style={styles.modalSectionHeader}>
                  <Icon name="calendar" size={18} color="#667eea" />
                  <Text style={styles.modalSectionTitle}>Contract Period</Text>
                </View>
                <View style={styles.modalInfoRow}>
                  <Text style={styles.modalInfoLabel}>Start Date:</Text>
                  <Text style={styles.modalInfoValue}>
                    {formatDate(selectedHandymanDetails.startDate)}
                  </Text>
                </View>
                <View style={styles.modalInfoRow}>
                  <Text style={styles.modalInfoLabel}>End Date:</Text>
                  <Text style={styles.modalInfoValue}>
                    {formatDate(selectedHandymanDetails.endDate)}
                  </Text>
                </View>
                <View style={styles.modalInfoRow}>
                  <Text style={styles.modalInfoLabel}>Duration:</Text>
                  <Text style={styles.modalInfoValue}>
                    {selectedHandymanDetails.contractDuration} days
                  </Text>
                </View>
                <View style={styles.modalInfoRow}>
                  <Text style={styles.modalInfoLabel}>Availability:</Text>
                  <Text style={[
                    styles.modalInfoValue,
                    selectedHandymanDetails.isFullyAvailable ? styles.textSuccess : styles.textWarning
                  ]}>
                    {selectedHandymanDetails.availabilityPercentage}%
                    {selectedHandymanDetails.isFullyAvailable ? ' ✓ Fully Available' : ' ⚠️ Partially Available'}
                  </Text>
                </View>
              </View>

              {/* Busy Schedule */}
              {!selectedHandymanDetails.isFullyAvailable && selectedHandymanDetails.busyDates.length > 0 && (
                <View style={styles.modalSection}>
                  <View style={styles.modalSectionHeader}>
                    <Icon name="clock-outline" size={18} color="#667eea" />
                    <Text style={styles.modalSectionTitle}>
                      Busy Schedule ({selectedHandymanDetails.busyDates.length} {selectedHandymanDetails.busyDates.length === 1 ? 'day' : 'days'})
                    </Text>
                  </View>
                  {selectedHandymanDetails.busyDates.map((busyDate, index) => (
                    <View key={index} style={styles.busyDateGroup}>
                      <View style={styles.busyDateHeader}>
                        <Text style={styles.busyDateIcon}>🔴</Text>
                        <Text style={styles.busyDateValue}>{formatDate(busyDate.Date)}</Text>
                      </View>
                      {busyDate.BusySlots.map((slot, slotIdx) => (
                        <View key={slotIdx} style={styles.busyTimeSlot}>
                          <Icon name="clock-outline" size={14} color="#666" />
                          <Text style={styles.slotTime}>{slot.SlotTime}</Text>
                          <Text style={styles.slotStatus}>{slot.RequestStatus}</Text>
                        </View>
                      ))}
                    </View>
                  ))}
                </View>
              )}

              {/* Available Dates */}
              {!selectedHandymanDetails.isFullyAvailable && selectedHandymanDetails.availableDates.length > 0 && (
                <View style={styles.modalSection}>
                  <View style={styles.modalSectionHeader}>
                    <Icon name="calendar-check" size={18} color="#667eea" />
                    <Text style={styles.modalSectionTitle}>
                      Available Dates ({selectedHandymanDetails.availableDates.length} {selectedHandymanDetails.availableDates.length === 1 ? 'day' : 'days'})
                    </Text>
                  </View>
                  <View style={styles.availableDatesGrid}>
                    {selectedHandymanDetails.availableDates.map((availDate, index) => (
                      <View key={index} style={styles.availableDateItem}>
                        <Text style={styles.availableIcon}>✓</Text>
                        <Text style={styles.availableDateText}>{formatDate(availDate)}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Services & Pricing */}
              <View style={styles.modalSection}>
                <View style={styles.modalSectionHeader}>
                  <Icon name="tools" size={18} color="#667eea" />
                  <Text style={styles.modalSectionTitle}>Services & Pricing</Text>
                </View>
                {selectedHandymanDetails.subservices.map((service, idx) => (
                  <View key={idx} style={styles.modalServiceCard}>
                    <Text style={styles.modalServiceName}>{service.name}</Text>
                    <Text style={styles.modalServicePrice}>PKR {service.pricePerHour.toFixed(2)}/hr</Text>
                  </View>
                ))}
                <View style={styles.modalTotalPrice}>
                  <Text style={styles.modalTotalLabel}>Estimated Total:</Text>
                  <Text style={styles.modalTotalValue}>
                    PKR {selectedHandymanDetails.finalServicePrice.toFixed(2)}
                  </Text>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Available for Contract</Text>
      </View>

      {isUrgent && (
        <View style={styles.urgentBanner}>
          <Icon name="lightning-bolt" size={16} color="#fff" />
          <Text style={styles.urgentBannerText}>
            Urgent contract mode active - Standard rates will be doubled
          </Text>
        </View>
      )}

      {StartDate && EndDate && (
        <View style={styles.contractInfoBanner}>
          <Icon name="file-document" size={16} color="#667eea" />
          <Text style={styles.contractInfoText}>
            Contract Period: {formatDate(StartDate)} to {formatDate(EndDate)} ({TotalDays} days)
          </Text>
        </View>
      )}

      <View style={styles.sortSection}>
        <TouchableOpacity
          style={styles.sortToggleBtn}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Icon name="filter-variant" size={18} color="#667eea" />
          <Text style={styles.sortToggleText}>Sort & Filter</Text>
          <Text style={styles.sortCount}>{filteredHandymen.length} Results</Text>
        </TouchableOpacity>

        {showFilters && (
          <View style={styles.sortPanel}>
            <View style={styles.sortHeader}>
              <Text style={styles.sortHeaderTitle}>Sort & Filter Handymen</Text>
              <TouchableOpacity onPress={resetAllFilters}>
                <Text style={styles.resetButton}>Clear All</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.favoriteFilter}
              onPress={() => setShowFavoritesOnly(!showFavoritesOnly)}
            >
              <Icon
                name={showFavoritesOnly ? "heart" : "heart-outline"}
                size={20}
                color="#667eea"
              />
              <Text style={styles.favoriteFilterText}>Show Favorites Only</Text>
            </TouchableOpacity>

            <View style={styles.sortOptionsGrid}>
              <View style={styles.sortOptionGroup}>
                <Text style={styles.sortLabel}>Price</Text>
                <View style={styles.sortButtons}>
                  <TouchableOpacity
                    style={[styles.sortBtn, sortBy === 'price-asc' && styles.sortBtnActive]}
                    onPress={() => setSortBy('price-asc')}
                  >
                    <Icon name="arrow-up" size={16} color={sortBy === 'price-asc' ? '#fff' : '#667eea'} />
                    <Text style={[styles.sortBtnText, sortBy === 'price-asc' && styles.sortBtnTextActive]}>
                      Low to High
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.sortBtn, sortBy === 'price-desc' && styles.sortBtnActive]}
                    onPress={() => setSortBy('price-desc')}
                  >
                    <Icon name="arrow-down" size={16} color={sortBy === 'price-desc' ? '#fff' : '#667eea'} />
                    <Text style={[styles.sortBtnText, sortBy === 'price-desc' && styles.sortBtnTextActive]}>
                      High to Low
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.sortOptionGroup}>
                <Text style={styles.sortLabel}>Rating</Text>
                <View style={styles.sortButtons}>
                  <TouchableOpacity
                    style={[styles.sortBtn, sortBy === 'rating-desc' && styles.sortBtnActive]}
                    onPress={() => setSortBy('rating-desc')}
                  >
                    <Icon name="arrow-down" size={16} color={sortBy === 'rating-desc' ? '#fff' : '#667eea'} />
                    <Text style={[styles.sortBtnText, sortBy === 'rating-desc' && styles.sortBtnTextActive]}>
                      High to Low
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.sortOptionGroup}>
                <Text style={styles.sortLabel}>Distance</Text>
                <View style={styles.sortButtons}>
                  <TouchableOpacity
                    style={[styles.sortBtn, sortBy === 'distance-asc' && styles.sortBtnActive]}
                    onPress={() => setSortBy('distance-asc')}
                  >
                    <Icon name="arrow-up" size={16} color={sortBy === 'distance-asc' ? '#fff' : '#667eea'} />
                    <Text style={[styles.sortBtnText, sortBy === 'distance-asc' && styles.sortBtnTextActive]}>
                      Nearest First
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        )}
      </View>

      {filteredHandymen.length > 0 ? (
        <FlatList
          data={filteredHandymen}
          renderItem={renderHandymanCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <View style={styles.emptyState}>
          <Icon name="account-search" size={64} color="#ccc" />
          <Text style={styles.emptyTitle}>No handymen found</Text>
          <Text style={styles.emptyDescription}>
            {showFavoritesOnly
              ? "You don't have any favorite handymen matching your criteria"
              : "Try adjusting your sort and filter options"}
          </Text>
          {(sortBy !== 'none' || showFavoritesOnly) && (
            <TouchableOpacity style={styles.resetEmptyButton} onPress={resetAllFilters}>
              <Text style={styles.resetEmptyButtonText}>Clear All Filters</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {renderDetailsModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#667eea',
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 50 : 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  urgentBanner: {
    backgroundColor: '#ff6b6b',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  urgentBannerText: {
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  contractInfoBanner: {
    backgroundColor: '#fff',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  contractInfoText: {
    color: '#333',
    marginLeft: 8,
    flex: 1,
  },
  sortSection: {
    backgroundColor: '#fff',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  sortToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  sortToggleText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  sortCount: {
    fontSize: 14,
    color: '#667eea',
    fontWeight: '600',
  },
  sortPanel: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  sortHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sortHeaderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  resetButton: {
    color: '#667eea',
    fontWeight: '600',
  },
  favoriteFilter: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginBottom: 12,
  },
  favoriteFilterText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  sortOptionsGrid: {
    gap: 12,
  },
  sortOptionGroup: {
    marginBottom: 12,
  },
  sortLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  sortButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  sortBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#667eea',
  },
  sortBtnActive: {
    backgroundColor: '#667eea',
  },
  sortBtnText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#667eea',
    fontWeight: '600',
  },
  sortBtnTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  favoriteBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#ff6b6b',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  favoriteBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  profileContainer: {
    position: 'relative',
  },
  profileImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  statusIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4caf50',
    borderWidth: 2,
    borderColor: '#fff',
  },
  profileInfo: {
    marginLeft: 12,
    flex: 1,
    justifyContent: 'center',
  },
  handymanName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  profileStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingValue: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  divider: {
    marginHorizontal: 8,
    color: '#999',
  },
  distance: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distanceValue: {
    marginLeft: 4,
    fontSize: 14,
    color: '#666',
  },
  scheduleSection: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  scheduleLabel: {
    marginLeft: 4,
    fontSize: 14,
    color: '#666',
  },
  scheduleValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  scheduleDate: {
    fontSize: 12,
    color: '#666',
    marginLeft: 20,
  },
  availabilitySection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  availabilityLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  availabilityPercentage: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  fullyAvailable: {
    color: '#4caf50',
  },
  partiallyAvailable: {
    color: '#ff9800',
  },
  busyWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    marginBottom: 12,
  },
  warningIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  warningText: {
    fontSize: 12,
    color: '#856404',
  },
  servicesSection: {
    marginBottom: 12,
  },
  servicesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  serviceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  serviceName: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  servicePrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#667eea',
  },
  estimatedTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    padding: 12,
    backgroundColor: '#667eea',
    borderRadius: 8,
  },
  estimatedTotalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  estimatedTotalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  monthlyPaySection: {
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#667eea',
    borderStyle: 'dashed',
    marginBottom: 12,
  },
  monthlyPayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  monthlyPayTitle: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#667eea',
  },
  priceInputWrapper: {
    position: 'relative',
  },
  priceInput: {
    borderWidth: 2,
    borderColor: '#667eea',
    borderRadius: 8,
    padding: 10,
    paddingRight: 50,
    fontSize: 14,
  },
  pkrSymbol: {
    position: 'absolute',
    right: 12,
    top: 12,
    fontSize: 14,
    fontWeight: '600',
    color: '#667eea',
  },
  limitHint: {
    marginTop: 8,
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  optionalHint: {
    marginTop: 4,
    fontSize: 11,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  cardFooter: {
    gap: 8,
  },
  viewDetailsButton: {
    padding: 12,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    alignItems: 'center',
  },
  viewDetailsButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#667eea',
  },
  requestButton: {
    padding: 14,
    backgroundColor: '#667eea',
    borderRadius: 8,
    alignItems: 'center',
  },
  requestButtonDisabled: {
    backgroundColor: '#ccc',
  },
  requestButtonUrgent: {
    backgroundColor: '#ff6b6b',
  },
  requestButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  resetEmptyButton: {
    padding: 12,
    backgroundColor: '#667eea',
    borderRadius: 8,
  },
  resetEmptyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '90%',
    maxHeight: '80%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  modalCloseButton: {
    padding: 4,
  },
  modalBody: {
    padding: 16,
  },
  modalSection: {
    marginBottom: 20,
  },
  modalSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 8,
  },
  modalInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalInfoLabel: {
    fontSize: 14,
    color: '#666',
  },
  modalInfoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  textSuccess: {
    color: '#4caf50',
  },
  textWarning: {
    color: '#ff9800',
  },
  busyDateGroup: {
    marginBottom: 12,
    backgroundColor: '#fff3cd',
    padding: 12,
    borderRadius: 8,
  },
  busyDateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  busyDateIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  busyDateValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  busyTimeSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingLeft: 24,
  },
  slotTime: {
    marginLeft: 8,
    fontSize: 12,
    color: '#666',
    flex: 1,
  },
  slotStatus: {
    fontSize: 11,
    color: '#ff9800',
    fontWeight: '600',
  },
  availableDatesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  availableDateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d4edda',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  availableIcon: {
    fontSize: 14,
    marginRight: 4,
    color: '#155724',
  },
  availableDateText: {
    fontSize: 12,
    color: '#155724',
  },
  modalServiceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalServiceName: {
    fontSize: 14,
    color: '#333',
  },
  modalServicePrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#667eea',
  },
  modalTotalPrice: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    padding: 12,
    backgroundColor: '#667eea',
    borderRadius: 8,
  },
  modalTotalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  modalTotalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalInfoLabel: {
    fontSize: 14,
    color: '#666',
  },
  modalInfoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  textSuccess: {
    color: '#4caf50',
  },
  textWarning: {
    color: '#ff9800',
  },
  busyDateGroup: {
    marginBottom: 12,
    backgroundColor: '#fff3cd',
    padding: 12,
    borderRadius: 8,
  },
  busyDateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  busyDateIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  busyDateValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  busyTimeSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingLeft: 24,
  },
  slotTime: {
    marginLeft: 8,
    fontSize: 12,
    color: '#666',
    flex: 1,
  },
  slotStatus: {
    fontSize: 11,
    color: '#ff9800',
    fontWeight: '600',
  },
  availableDatesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  availableDateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d4edda',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  availableIcon: {
    fontSize: 14,
    marginRight: 4,
    color: '#155724',
  },
  availableDateText: {
    fontSize: 12,
    color: '#155724',
  },
  modalServiceCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalServiceName: {
    fontSize: 14,
    color: '#333',
  },
  modalServicePrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#667eea',
  },
  modalTotalPrice: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    padding: 12,
    backgroundColor: '#667eea',
    borderRadius: 8,
  },
  modalTotalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  modalTotalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});