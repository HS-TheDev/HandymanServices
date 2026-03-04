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
  Alert
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { BASE_URL } from '../../../config/apiconfig';
import { useNavigation } from '@react-navigation/native';

const AllInstitutes = () => {
  const navigation = useNavigation();
  const [institutes, setInstitutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchInstitutes();
  }, []);

  const fetchInstitutes = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${BASE_URL}/institute/getall`);
      
      if (response.data && Array.isArray(response.data)) {
        setInstitutes(response.data);
      } else {
        setInstitutes([]);
      }
    } catch (error) {
      console.error('Error fetching institutes:', error);
      Alert.alert(
        'Error',
        'Failed to load institutes. Please try again.',
        [{ text: 'OK' }]
      );
      setInstitutes([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchInstitutes();
  };

  const filteredInstitutes = institutes.filter(institute =>
    institute.institute_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getInitial = (name) => {
    return name ? name.charAt(0).toUpperCase() : '?';
  };

  const getRankDisplay = (ranking) => {
    return `Tier ${ranking}`;
  };

  const handleInstitutePress = (institute) => {
    // Navigate to institute details
    navigation.navigate('InstituteDetails', { institute });
  };

  const handleAddInstitute = () => {
    navigation.navigate('AddInstitute');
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
        <Text style={styles.headerTitle}>Institutes</Text>
        <TouchableOpacity 
          style={styles.refreshBtn}
          onPress={fetchInstitutes}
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
            placeholder="Search institutes..."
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

        {/* Add New Institute Button */}
        <TouchableOpacity 
          style={styles.addButton}
          onPress={handleAddInstitute}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#4CAF50', '#45A049']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.addButtonGradient}
          >
            <MaterialCommunityIcons name="plus-circle" size={24} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Add New Institute</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Total Count Badge */}
        <View style={styles.totalBadge}>
          <MaterialCommunityIcons name="school" size={22} color="#27B0F7" />
          <Text style={styles.totalText}>
            Total Institutes: {filteredInstitutes.length}
          </Text>
        </View>

        {/* Loading State */}
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#27B0F7" />
            <Text style={styles.loadingText}>Loading institutes...</Text>
          </View>
        ) : (
          /* Institutes List */
          <View style={styles.institutesList}>
            {filteredInstitutes.map((institute) => (
              <TouchableOpacity 
                key={institute.institute_id} 
                style={styles.instituteCard}
                //onPress={() => handleInstitutePress(institute)}
                activeOpacity={0.7}
              >
                <LinearGradient
                  colors={['#27B0F7', '#1E9FE0']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.cardGradient}
                >
                  <View style={styles.cardContent}>
                    {/* Avatar Circle */}
                    <View style={styles.avatarCircle}>
                      <Text style={styles.avatarText}>
                        {getInitial(institute.institute_name)}
                      </Text>
                    </View>

                    {/* Institute Info */}
                    <View style={styles.instituteInfo}>
                      <Text style={styles.instituteName} numberOfLines={2}>
                        {institute.institute_name}
                      </Text>
                    </View>

                    {/* Arrow Icon */}
                    {/* <View style={styles.arrowIcon}>
                      <MaterialCommunityIcons 
                        name="chevron-right" 
                        size={32} 
                        color="#FFFFFF" 
                      />
                    </View> */}
                  </View>

                  {/* Rank Badge */}
                  <View style={styles.rankBadge}>
                    <MaterialCommunityIcons 
                      name="trophy" 
                      size={18} 
                      color="#27B0F7" 
                    />
                    <Text style={styles.rankText}>
                      Rank: {getRankDisplay(institute.ranking)}
                    </Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            ))}

            {filteredInstitutes.length === 0 && !loading && (
              <View style={styles.emptyState}>
                <MaterialCommunityIcons 
                  name="magnify" 
                  size={64} 
                  color="#CBD5E1" 
                />
                <Text style={styles.emptyTitle}>No institutes found</Text>
                <Text style={styles.emptyText}>
                  {searchQuery 
                    ? 'Try adjusting your search' 
                    : 'Add your first institute to get started'}
                </Text>
                {!searchQuery && (
                  <TouchableOpacity 
                    style={styles.emptyAddButton}
                    onPress={handleAddInstitute}
                  >
                    <Text style={styles.emptyAddButtonText}>
                      Add Institute
                    </Text>
                  </TouchableOpacity>
                )}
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
  addButton: {
    borderRadius: 12,
    marginTop: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  addButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  totalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 8,
  },
  totalText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#27B0F7',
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
  institutesList: {
    paddingTop: 16,
    paddingBottom: 30,
  },
  instituteCard: {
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
    borderRadius: 16,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 12,
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#27B0F7',
  },
  instituteInfo: {
    flex: 1,
    marginLeft: 16,
    marginRight: 8,
  },
  instituteName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  arrowIcon: {
    width: 32,
    height: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    gap: 8,
  },
  rankText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#27B0F7',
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
  emptyAddButton: {
    backgroundColor: '#27B0F7',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    marginTop: 16,
  },
  emptyAddButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

export default AllInstitutes;