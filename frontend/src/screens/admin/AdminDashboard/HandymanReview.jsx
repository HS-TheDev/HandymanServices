import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator, 
  TextInput,
  RefreshControl,
  Alert,
  Image
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { BASE_URL } from '../../../config/apiconfig';
import { useNavigation } from '@react-navigation/native';

const HandymanReview = () => {
  const navigation = useNavigation();
  const [handymen, setHandymen] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [blockingHandyman, setBlockingHandyman] = useState(null);

  useEffect(() => {
    fetchHandymen();
  }, []);

  const fetchHandymen = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${BASE_URL}/Admin_Handyman/GetAllHandymen`);
      
      if (response.data && Array.isArray(response.data)) {
        setHandymen(response.data);
      } else {
        setHandymen([]);
      }
    } catch (error) {
      console.error('Error fetching handymen:', error);
      Alert.alert(
        'Error',
        'Failed to load handymen. Please try again.',
        [{ text: 'OK' }]
      );
      setHandymen([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchHandymen();
  };

  const toggleBlockHandyman = async (handymanId, fullName, currentStatus) => {
    const isBlocked = currentStatus === 0;
    const action = isBlocked ? 'Unblock' : 'Block';
    const actionLower = isBlocked ? 'unblock' : 'block';
    
    Alert.alert(
      `${action} Handyman`,
      `Are you sure you want to ${actionLower} ${fullName}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: action,
          style: isBlocked ? 'default' : 'destructive',
          onPress: async () => {
            try {
              setBlockingHandyman(handymanId);
              
              const endpoint = isBlocked 
                ? `${BASE_URL}/Admin_Handyman/UnblockHandyman/handymanId?handymanId=${handymanId}`
                : `${BASE_URL}/Admin_Handyman/BlockHandyman/handymanId?handymanId=${handymanId}`;
              
              const response = await axios.post(endpoint);
              
              Alert.alert(
                'Success',
                `${fullName} has been ${actionLower}ed successfully.`,
                [{ text: 'OK' }]
              );
              
              // Refresh the list
              fetchHandymen();
            } catch (error) {
              console.error(`Error ${actionLower}ing handyman:`, error);
              Alert.alert(
                'Error',
                `Failed to ${actionLower} handyman. Please try again.`,
                [{ text: 'OK' }]
              );
            } finally {
              setBlockingHandyman(null);
            }
          }
        }
      ]
    );
  };

  const filteredHandymen = handymen.filter(handyman =>
    handyman.fullName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusText = (status) => {
    return status === 1 ? 'Active' : 'Inactive';
  };

  const renderProfileImage = (base64Image) => {
    if (base64Image) {
      return (
        <Image
          source={{ uri: `data:image/jpeg;base64,${base64Image}` }}
          style={styles.profileImage}
        />
      );
    }
    return (
      <View style={styles.defaultAvatar}>
        <MaterialCommunityIcons name="account" size={40} color="#94A3B8" />
      </View>
    );
  };

  const renderServices = (services) => {
    if (!services || services.length === 0) {
      return null;
    }

    return (
      <View style={styles.servicesContainer}>
        <Text style={styles.servicesTitle}>Services</Text>
        <View style={styles.servicesChips}>
          {services.map((service, index) => (
            <View key={index} style={styles.serviceChip}>
              <Text style={styles.serviceChipText}>{service}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header with Gradient */}
      <LinearGradient
        colors={['#27B0F7', '#1E8BC3']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <TouchableOpacity 
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Handyman Review</Text>
        <TouchableOpacity 
          style={styles.refreshBtn}
          onPress={fetchHandymen}
        >
          <MaterialCommunityIcons name="refresh" size={26} color="#FFFFFF" />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#27B0F7']}
            tintColor="#27B0F7"
          />
        }
      >
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <MaterialCommunityIcons 
            name="magnify" 
            size={22} 
            color="#64748B" 
            style={styles.searchIcon} 
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <MaterialCommunityIcons name="close-circle" size={20} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        {/* Loading State */}
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#27B0F7" />
            <Text style={styles.loadingText}>Loading handymen...</Text>
          </View>
        ) : (
          /* Handymen List */
          <View style={styles.handymenList}>
            {filteredHandymen.map((handyman) => (
              <View 
                key={handyman.handymanId} 
                style={styles.handymanCard}
              >
                <LinearGradient
                  colors={['#27B0F7', '#1E9FE0']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.cardGradient}
                >
                  {/* Profile Section */}
                  <View style={styles.profileSection}>
                    {/* Avatar */}
                    <View style={styles.avatarContainer}>
                      {renderProfileImage(handyman.profileImageBase64)}
                    </View>

                    {/* Handyman Info */}
                    <View style={styles.handymanInfo}>
                      <Text style={styles.handymanName} numberOfLines={1}>
                        {handyman.fullName}
                      </Text>
                      
                      <View style={styles.badgeRow}>
                        {/* Rating Badge */}
                        <View style={styles.ratingBadge}>
                          <MaterialCommunityIcons name="star" size={14} color="#FFFFFF" />
                          <Text style={styles.ratingText}>
                            {handyman.rating.toFixed(1)}
                          </Text>
                        </View>

                        {/* Status Badge */}
                        <View style={[
                          styles.statusBadge,
                          { backgroundColor: handyman.status === 1 ? '#10B981' : '#EF4444' }
                        ]}>
                          <Text style={styles.statusText}>
                            {getStatusText(handyman.status)}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </LinearGradient>

                {/* Details Section */}
                <View style={styles.detailsSection}>
                  {/* Email Row */}
                  <View style={styles.emailRow}>
                    <MaterialCommunityIcons name="email-outline" size={20} color="#64748B" />
                    <Text style={styles.emailText} numberOfLines={1}>
                      {handyman.email}
                    </Text>
                  </View>

                  {/* Services */}
                  {renderServices(handyman.services)}

                  {/* Block/Unblock Button */}
                  <TouchableOpacity 
                    style={styles.blockButton}
                    onPress={() => toggleBlockHandyman(handyman.handymanId, handyman.fullName, handyman.status)}
                    disabled={blockingHandyman === handyman.handymanId}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={handyman.status === 0 ? ['#10B981', '#059669'] : ['#EF4444', '#DC2626']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.blockButtonGradient}
                    >
                      {blockingHandyman === handyman.handymanId ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <>
                          <MaterialCommunityIcons 
                            name={handyman.status === 0 ? "check-circle" : "cancel"}
                            size={20} 
                            color="#FFFFFF" 
                          />
                          <Text style={styles.blockButtonText}>
                            {handyman.status === 0 ? 'Unblock User' : 'Block User'}
                          </Text>
                        </>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            {filteredHandymen.length === 0 && !loading && (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons 
                  name="account-search" 
                  size={64} 
                  color="#CBD5E1" 
                />
                <Text style={styles.emptyTitle}>No handymen found</Text>
                <Text style={styles.emptyText}>
                  {searchQuery 
                    ? 'Try adjusting your search' 
                    : 'No low-rated handymen at the moment'}
                </Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6FBFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  refreshBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginTop: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748B',
  },
  handymenList: {
    paddingBottom: 30,
  },
  handymanCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    overflow: 'hidden',
  },
  cardGradient: {
    padding: 16,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    marginRight: 16,
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  defaultAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  handymanInfo: {
    flex: 1,
  },
  handymanName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(251, 191, 36, 0.95)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    gap: 4,
  },
  ratingText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  detailsSection: {
    padding: 16,
    backgroundColor: '#F8FAFC',
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  emailText: {
    flex: 1,
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  servicesContainer: {
    marginBottom: 16,
  },
  servicesTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 10,
  },
  servicesChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  serviceChip: {
    backgroundColor: '#E9D5FF',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#A855F7',
  },
  serviceChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#7C3AED',
  },
  blockButton: {
    borderRadius: 10,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  blockButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  blockButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginTop: 20,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default HandymanReview;