import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  StatusBar,
  SafeAreaView,
  Modal,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { BASE_URL } from '../../../../config/apiconfig';

const { width } = Dimensions.get('window');



export default function NeedTraining() {
  const navigation = useNavigation();
  const [handymen, setHandymen] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedHandyman, setSelectedHandyman] = useState(null);

  useEffect(() => {
    fetchHandymen();
  }, []);

  const fetchHandymen = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get(
        `${BASE_URL}/Admin_Handyman/GetHandymenNeedingTraining`,
        {
          timeout: 10000, // 10 second timeout
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      // Handle the response
      const result = response.data;
      
      if (result.success) {
        const transformedData = result.data.map(handyman => ({
          id: handyman.id.toString(),
          name: handyman.name,
          img: handyman.img ? `data:image/jpeg;base64,${handyman.img}` : null,
          rating: handyman.rating || 0,
          totalJobs: handyman.totalJobs || 0,
          status: handyman.status,
          userId: handyman.userId,
          latitude: handyman.latitude,
          longitude: handyman.longitude,
          skillsNeedingTraining: handyman.skillsNeedingTraining || [],
        }));
        
        setHandymen(transformedData);
      } else {
        throw new Error(result.message || 'Failed to fetch handymen data');
      }
    } catch (err) {
      console.error('Error fetching handymen:', err);
      
      if (err.response) {
        // Server responded with error status
        setError(`Server error: ${err.response.status} - ${err.response.data?.message || 'Unknown error'}`);
      } else if (err.request) {
        // Request was made but no response received
        setError('No response from server. Please check your connection.');
      } else {
        // Something else happened
        setError(err.message || 'An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAssignTraining = (handyman) => {
    navigation.navigate('CheckSession', {
      handymanId: handyman.id,
      handymanName: handyman.name,
      skillsNeedingTraining: handyman.skillsNeedingTraining,
    });
  };

  const openSkillsModal = (handyman) => {
    setSelectedHandyman(handyman);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedHandyman(null);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4ECAEF" />
          <Text style={styles.loadingText}>Loading handymen...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />

      {/* Header */}
      <LinearGradient
        colors={['#4ECAEF', '#0096FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIcon}>
              <MaterialCommunityIcons name="book-education" size={28} color="#fff" />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>Handymen Needing Training</Text>
              <Text style={styles.headerSubtitle}>Monitor and assign training sessions</Text>
            </View>
          </View>
          <View style={styles.countBadge}>
            <MaterialCommunityIcons name="account-group" size={20} color="#0096FF" />
            <Text style={styles.countText}>{handymen.length}</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Error State */}
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>Error loading data</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchHandymen}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Handymen List */}
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {handymen.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>😊</Text>
            <Text style={styles.emptyTitle}>No handymen found</Text>
            <Text style={styles.emptyText}>No handymen needing training at the moment!</Text>
          </View>
        ) : (
          handymen.map((handyman) => (
            <View key={handyman.id} style={styles.card}>
              {/* Badges */}
              <View style={styles.badgeRow}>
                {handyman.rating >= 2.0 && handyman.rating < 2.5 && (
                  <View style={styles.needsTrainingBadge}>
                    <Text style={styles.badgeText}>NEEDS TRAINING</Text>
                  </View>
                )}
                {handyman.status === 0 && (
                  <View style={styles.blockedBadge}>
                    <Text style={[styles.badgeText, { color: '#DC2626' }]}>BLOCKED</Text>
                  </View>
                )}
              </View>

              {/* Profile Section */}
              <View style={styles.profileSection}>
                <View style={styles.avatarContainer}>
                  {handyman.img ? (
                    <Image 
                      source={{ uri: handyman.img }} 
                      style={styles.avatarImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <MaterialCommunityIcons name="account" size={40} color="#64748B" />
                  )}
                </View>
                <View style={styles.profileInfo}>
                  <Text style={styles.handymanName}>{handyman.name}</Text>
                  <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                      <MaterialCommunityIcons name="star" size={16} color="#F59E0B" />
                      <Text style={styles.statText}>{handyman.rating.toFixed(1)}</Text>
                    </View>
                    <Text style={styles.separator}>•</Text>
                    <View style={styles.statItem}>
                      <MaterialCommunityIcons name="check-circle" size={16} color="#10B981" />
                      <Text style={styles.statText}>{handyman.totalJobs} jobs</Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Action Buttons */}
              {handyman.skillsNeedingTraining.length > 0 && (
                <View style={styles.buttonContainer}>
                  <TouchableOpacity
                    style={styles.viewSkillsButton}
                    onPress={() => openSkillsModal(handyman)}
                  >
                    <MaterialCommunityIcons name="eye" size={20} color="#3B82F6" />
                    <Text style={styles.viewSkillsText}>View Skills</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.assignButton}
                    onPress={() => handleAssignTraining(handyman)}
                  >
                    <MaterialCommunityIcons name="book-plus" size={20} color="#fff" />
                    <Text style={styles.assignButtonText}>Assign Training</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>

      {/* Skills Modal */}
      <Modal
        visible={modalOpen}
        transparent={true}
        animationType="slide"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderLeft}>
                <View style={styles.modalAvatar}>
                  {selectedHandyman?.img ? (
                    <Image 
                      source={{ uri: selectedHandyman.img }} 
                      style={styles.modalAvatarImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <MaterialCommunityIcons name="account" size={28} color="#64748B" />
                  )}
                </View>
                <View>
                  <Text style={styles.modalTitle}>{selectedHandyman?.name}</Text>
                  <Text style={styles.modalSubtitle}>Skills Needing Training</Text>
                </View>
              </View>
              <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                <MaterialCommunityIcons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Modal Body */}
            <ScrollView
              style={styles.modalBody}
              showsVerticalScrollIndicator={false}
            >
              {selectedHandyman?.skillsNeedingTraining.length === 0 ? (
                <Text style={styles.noSkillsText}>No skills needing training</Text>
              ) : (
                selectedHandyman?.skillsNeedingTraining.map((skill, index) => (
                  <View key={index} style={styles.skillCard}>
                    <Text style={styles.skillName}>{skill.skillName}</Text>
                    <View style={styles.skillStats}>
                      <View style={styles.skillStatItem}>
                        <MaterialCommunityIcons name="star" size={18} color="#F59E0B" />
                        <Text style={styles.skillStatLabel}>Rating:</Text>
                        <Text style={styles.skillStatValue}>{skill.averageRating}</Text>
                      </View>
                      <View style={styles.skillStatItem}>
                        <MaterialCommunityIcons name="briefcase" size={18} color="#3B82F6" />
                        <Text style={styles.skillStatLabel}>Jobs:</Text>
                        <Text style={styles.skillStatValue}>{skill.totalJobs}</Text>
                      </View>
                      {skill.reason && (
                        <View style={styles.reasonContainer}>
                          <MaterialCommunityIcons name="information" size={16} color="#F59E0B" />
                          <Text style={styles.reasonText}>{skill.reason}</Text>
                        </View>
                      )}
                    </View>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F4F8',
  },
  header: {
    paddingTop: 20,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 40,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.9,
  },
  countBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  countText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0096FF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748B',
    fontWeight: '600',
  },
  errorContainer: {
    margin: 20,
    backgroundColor: '#FEE2E2',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#DC2626',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#991B1B',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  needsTrainingBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  blockedBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D97706',
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  profileInfo: {
    flex: 1,
  },
  handymanName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '600',
  },
  separator: {
    marginHorizontal: 8,
    color: '#CBD5E1',
    fontSize: 13,
  },
  buttonContainer: {
    gap: 8,
  },
  viewSkillsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  viewSkillsText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
  },
  assignButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  assignButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  modalAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    overflow: 'hidden',
  },
  modalAvatarImage: {
    width: '100%',
    height: '100%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 2,
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#64748B',
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
    maxHeight: 500,
  },
  noSkillsText: {
    textAlign: 'center',
    color: '#64748B',
    paddingVertical: 40,
  },
  skillCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  skillName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  skillStats: {
    gap: 8,
  },
  skillStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  skillStatLabel: {
    fontSize: 13,
    color: '#64748B',
  },
  skillStatValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F59E0B',
  },
  reasonContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: 4,
    backgroundColor: '#FFFBEB',
    padding: 8,
    borderRadius: 8,
  },
  reasonText: {
    fontSize: 12,
    color: '#92400E',
    flex: 1,
  },
});