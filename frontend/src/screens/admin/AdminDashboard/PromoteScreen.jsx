import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { BASE_URL } from '../../../config/apiconfig';

export default function PromoteScreen({ navigation }) {
  const [handymenData, setHandymenData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchEligibleHandymen();
  }, []);

  const fetchEligibleHandymen = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get(
        `${BASE_URL}/MasterApi/GetEligibleHandymen`,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      console.log('API Response:', response.data);

      // Transform API data
      const transformedData = response.data.data.map((handyman) => {
        // Convert base64 to image URL
        let imageUrl = null;
        if (handyman.userImage && handyman.imageContentType) {
          imageUrl = `data:${handyman.imageContentType};base64,${handyman.userImage}`;
        } else if (handyman.imagePath) {
          imageUrl = `${BASE_URL}/${handyman.imagePath}`;
        }

        return {
          id: handyman.handymanId,
          name: handyman.fullName,
          email: handyman.email,
          rating: handyman.rating,
          profileImage: imageUrl,
          totalJobs: handyman.completedBookings,
        };
      });

      setHandymenData(transformedData);
    } catch (err) {
      console.error('Error fetching handymen:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchEligibleHandymen();
  };

  const handlePromote = async (handyman) => {
    Alert.alert(
      'Confirm Promotion',
      `Are you sure you want to promote ${handyman.name} to Master Handyman?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Promote',
          onPress: async () => {
            try {
              const response = await axios.post(
                `${BASE_URL}/MasterApi/PromoteHandymanToMaster`,
                null,
                {
                  params: {
                    handymanId: handyman.id,
                  },
                  headers: {
                    'Content-Type': 'application/json',
                  },
                }
              );

              Alert.alert(
                'Success',
                `${handyman.name} has been promoted to Master Handyman!`
              );

              // Refresh the list
              fetchEligibleHandymen();
            } catch (err) {
              console.error('Error promoting handyman:', err);
              Alert.alert(
                'Error',
                err.response?.data?.message || 'Failed to promote handyman'
              );
            }
          },
        },
      ]
    );
  };

  // Loading state
  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#4ECAEF', '#0096FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="arrow-left" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Handymen List</Text>
          <View style={{ width: 28 }} />
        </LinearGradient>

        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#0096FF" />
          <Text style={styles.loadingText}>Loading eligible handymen...</Text>
        </View>
      </View>
    );
  }

  // Error state
  if (error && !refreshing) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#4ECAEF', '#0096FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="arrow-left" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Handymen List</Text>
          <View style={{ width: 28 }} />
        </LinearGradient>

        <View style={styles.centerContainer}>
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={64}
            color="#999"
          />
          <Text style={styles.errorTitle}>Loading Data</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={fetchEligibleHandymen}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#4ECAEF', '#0096FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Handymen List</Text>
        <TouchableOpacity onPress={onRefresh}>
          <MaterialCommunityIcons name="refresh" size={28} color="#FFF" />
        </TouchableOpacity>
      </LinearGradient>

      {/* Info Section */}
      <View style={styles.infoSection}>
        <View style={styles.infoRow}>
          <Text style={styles.infoText}>
            Total Handymen: {handymenData.length}
          </Text>
          <TouchableOpacity onPress={onRefresh}>
            <Text style={styles.refreshText}>
              <MaterialCommunityIcons name="refresh" size={16} color="#0096FF" />{' '}
              Refresh
            </Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.requirementsTitle}>
          Requirements for promotion to Master Trainer:
        </Text>
        <View style={styles.requirementsRow}>
          <Text style={styles.requirement}>
            ⭐ Rating ≥ 4.5
          </Text>
          <Text style={styles.requirement}>
            ✅ ≥ 5 completed requests
          </Text>
        </View>
      </View>

      {/* Handymen List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        {handymenData.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons
              name="account-group-outline"
              size={64}
              color="#CCC"
            />
            <Text style={styles.emptyTitle}>No Eligible Handymen</Text>
            <Text style={styles.emptyMessage}>
              All qualified handymen are already masters or none meet the
              criteria.
            </Text>
          </View>
        ) : (
          handymenData.map((handyman) => (
            <View key={handyman.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Image
                  source={
                    handyman.profileImage
                      ? { uri: handyman.profileImage }
                      : require('../../../../assets/images/default_avatar.png')
                  }
                  style={styles.avatar}
                />
                <View style={styles.cardInfo}>
                  <Text style={styles.handymanName}>{handyman.name}</Text>
                  <View style={styles.ratingBadge}>
                    <MaterialCommunityIcons name="star" size={16} color="#FFB800" />
                    <Text style={styles.ratingText}>
                      {handyman.rating.toFixed(1)}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.contactInfo}>
                <View style={styles.contactRow}>
                  <MaterialCommunityIcons name="phone" size={18} color="#666" />
                  <Text style={styles.contactText}>Contact Info</Text>
                </View>
                <View style={styles.contactRow}>
                  <MaterialCommunityIcons name="email" size={18} color="#666" />
                  <Text style={styles.contactText}>{handyman.email}</Text>
                </View>
              </View>

              <View style={styles.statsRow}>
                <Text style={styles.statsText}>
                  💼 {handyman.totalJobs} Jobs Completed
                </Text>
              </View>

              {handyman.rating >= 4.00 && handyman.totalJobs >= 0 ? (
                <TouchableOpacity
                  style={styles.promoteButton}
                  onPress={() => handlePromote(handyman)}>
                  <MaterialCommunityIcons
                    name="arrow-up-circle"
                    size={20}
                    color="#FFF"
                  />
                  <Text style={styles.promoteButtonText}>Promote to Master</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.notEligibleContainer}>
                  <Text style={styles.notEligibleText}>
                    ⚠️ Needs rating ≥ 4.5 for promotion
                  </Text>
                  <TouchableOpacity style={styles.reviewButton}>
                    <MaterialCommunityIcons
                      name="arrow-up-circle"
                      size={20}
                      color="#FFF"
                    />
                    <Text style={styles.reviewButtonText}>Review Promotion</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F4F8',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFF',
  },
  infoSection: {
    backgroundColor: '#FFF',
    padding: 16,
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  refreshText: {
    fontSize: 14,
    color: '#0096FF',
    fontWeight: '500',
  },
  requirementsTitle: {
    fontSize: 14,
    color: '#999',
    marginBottom: 8,
  },
  requirementsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  requirement: {
    fontSize: 14,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E0E0E0',
    marginRight: 16,
  },
  cardInfo: {
    flex: 1,
  },
  handymanName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#FFB800',
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFB800',
    marginLeft: 4,
  },
  contactInfo: {
    marginBottom: 12,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  contactText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  statsRow: {
    marginBottom: 12,
  },
  statsText: {
    fontSize: 14,
    color: '#666',
  },
  promoteButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  promoteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  notEligibleContainer: {
    gap: 8,
  },
  notEligibleText: {
    fontSize: 14,
    color: '#FF9800',
    textAlign: 'center',
  },
  reviewButton: {
    backgroundColor: '#0096FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  reviewButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#0096FF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});