import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import { BASE_URL } from '../../../../config/apiconfig';

export default function FindMasters() {
  const navigation = useNavigation();
  const route = useRoute();
  const { sessionForm, handymanId, handymanName, skillsNeedingTraining } = route.params || {};

  const [loading, setLoading] = useState(true);
  const [masters, setMasters] = useState([]);
  const [error, setError] = useState(null);
  const [sendingRequest, setSendingRequest] = useState(false);

  useEffect(() => {
    if (handymanId && skillsNeedingTraining) {
      fetchAvailableMasters();
    }
  }, [handymanId, skillsNeedingTraining]);

  const fetchAvailableMasters = async () => {
    try {
      setLoading(true);
      setError(null);
      const subserviceIds = skillsNeedingTraining.map(s => s.subserviceId);
      
      const response = await axios.post(
        `${BASE_URL}/MasterApi/FindAvailableMasters`,
        {
          HandymanId: handymanId,
          SubserviceIds: subserviceIds
        },
        {
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      const result = response.data;
      
      if (result.success && result.found && result.masters && result.masters.length > 0) {
        const mappedMasters = result.masters.map(master => ({
          masterId: master.masterId,
          name: master.name,
          rating: master.rating,
          distance: master.distance,
          canTeach: master.canTeach,
          location: master.location
        }));
        
        setMasters(mappedMasters);
        setError(null);
      } else if (result.success && !result.found) {
        setMasters([]);
        setError(result.message || 'No available masters found within service radius.');
      } else {
        setMasters([]);
        setError(result.message || 'Failed to fetch available masters.');
      }
    } catch (error) {
      console.error('Error fetching masters:', error);
      setMasters([]);
      setError(
        error.response?.data?.message || 
        error.message || 
        'Error connecting to server. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequestToMaster = async (master) => {
    try {
      setSendingRequest(true);

      const requestBody = {
        SessionTitle: sessionForm.title,
        StartDate: sessionForm.startDate,
        EndDate: sessionForm.endDate,
        MasterId: master.masterId,
        HandymanId: handymanId,
        SubserviceIds: skillsNeedingTraining.map(s => s.subserviceId)
      };
      
      const response = await axios.post(
        `${BASE_URL}/MasterApi/CreateSessionAndRequest`,
        requestBody,
        {
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      const result = response.data;
      
      if (result.success) {
        Alert.alert(
          'Success',
          'Request sent! Wait for response.',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('NeedTraining'),
            },
          ]
        );
      } else {
        Alert.alert(
          'Error',
          result.message || 'Failed to send request. Please try again.'
        );
      }
    } catch (error) {
      console.error('Error sending request:', error);
      Alert.alert(
        'Error',
        error.response?.data?.message || 
        error.message || 
        'Error sending request to master. Please try again.'
      );
    } finally {
      setSendingRequest(false);
    }
  };

  const handleBackToForm = () => {
    navigation.goBack();
  };

  if (!sessionForm || !skillsNeedingTraining) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />
        <View style={styles.emptyStateContainer}>
          <Text style={styles.emptyIcon}>⚠️</Text>
          <Text style={styles.emptyTitle}>Missing Information</Text>
          <Text style={styles.emptyText}>Please create a session first.</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.navigate('NeedTraining')}
          >
            <Text style={styles.backButtonText}>Back to Handymen List</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4ECAEF" />
          <Text style={styles.loadingText}>Finding available masters...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || masters.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />

        <LinearGradient
          colors={['#4ECAEF', '#0096FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          <TouchableOpacity style={styles.backIconButton} onPress={handleBackToForm}>
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>No Masters Available</Text>
            <Text style={styles.headerSubtitle}>Try adjusting your search</Text>
          </View>
        </LinearGradient>

        <ScrollView
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>😔</Text>
            <Text style={styles.emptyTitle}>No Masters Available</Text>
            <Text style={styles.emptyText}>
              {error || 'No masters found within service radius who can teach the required skills.'}
            </Text>

            <View style={styles.infoAlert}>
              <MaterialIcons name="info" size={24} color="#3B82F6" />
              <View style={styles.alertContent}>
                <Text style={styles.alertTitle}>What you can do:</Text>
                <Text style={styles.alertText}>
                  • Try adjusting the session dates{'\n'}
                  • Contact admin to expand service radius{'\n'}
                  • Check back later for new masters
                </Text>
              </View>
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.secondaryButton} onPress={handleBackToForm}>
                <Text style={styles.secondaryButtonText}>Modify Session Details</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.primaryButton} onPress={fetchAvailableMasters}>
                <Text style={styles.primaryButtonText}>Retry Search</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />

      <LinearGradient
        colors={['#4ECAEF', '#0096FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <TouchableOpacity style={styles.backIconButton} onPress={handleBackToForm}>
          <MaterialIcons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Available Masters Nearby</Text>
          <Text style={styles.headerSubtitle}>Found {masters.length} masters within range</Text>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Session:</Text>
            <Text style={styles.summaryValue}>{sessionForm.title}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Skills:</Text>
            <Text style={styles.summaryValue}>
              {skillsNeedingTraining.map(s => s.skillName).join(', ')}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Duration:</Text>
            <Text style={styles.summaryValue}>
              {sessionForm.startDate} to {sessionForm.endDate}
            </Text>
          </View>
        </View>

        {masters.map((master, index) => (
          <View
            key={master.masterId}
            style={[
              styles.masterCard,
              index === 0 && styles.recommendedCard,
            ]}
          >
            <View style={styles.masterHeader}>
              <View style={styles.masterProfile}>
                <View
                  style={[
                    styles.masterAvatar,
                    index === 0 ? styles.avatarGreen : styles.avatarBlue,
                  ]}
                >
                  <Text style={styles.masterInitials}>
                    {master.name.split(' ').map(n => n[0]).join('')}
                  </Text>
                </View>
                <View style={styles.masterInfo}>
                  <View style={styles.masterTitleRow}>
                    <Text style={styles.masterName}>{master.name}</Text>
                    {index === 0 && (
                      <View style={styles.recommendedBadge}>
                        <Text style={styles.recommendedText}>🏆 RECOMMENDED</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.masterRating}>
                    {'⭐'.repeat(Math.floor(master.rating))} {master.rating.toFixed(1)}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.statsGrid}>
              <View style={styles.statBlock}>
                <Text style={styles.statLabel}>DISTANCE</Text>
                <Text style={styles.statValue}>{master.distance.toFixed(1)} km</Text>
                <View
                  style={[
                    styles.statNote,
                    master.distance < 5 ? styles.statNoteSuccess : styles.statNoteInfo,
                  ]}
                >
                  <Text style={styles.statNoteText}>
                    📍 {master.distance < 5 ? 'VERY CLOSE' : 'Within range'}
                  </Text>
                </View>
              </View>

              <View style={styles.statBlock}>
                <Text style={styles.statLabel}>RATING</Text>
                <Text style={styles.statValue}>{master.rating.toFixed(1)} ⭐</Text>
              </View>
            </View>

            <View style={styles.skillsSection}>
              <Text style={styles.sectionLabel}>CAN TEACH</Text>
              <View style={styles.skillsList}>
                {master.canTeach.map((skill, idx) => (
                  <View key={idx} style={styles.skillBadge}>
                    <Text style={styles.skillText}>✅ {skill}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.masterActions}>
              <View style={styles.availableBadge}>
                <Text style={styles.availableText}>✅ Available</Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.requestButton,
                  index === 0 ? styles.requestButtonGreen : styles.requestButtonBlue,
                ]}
                onPress={() => handleSendRequestToMaster(master)}
                disabled={sendingRequest}
              >
                <MaterialIcons name="send" size={20} color="#fff" />
                <Text style={styles.requestButtonText}>
                  {sendingRequest ? 'Sending...' : 'Send Training Request'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  backIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 40,
  },
  headerTextContainer: {
    flex: 1,
    marginTop: 40,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#fff',
    opacity: 0.9,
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
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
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
  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoAlert: {
    flexDirection: 'row',
    backgroundColor: '#DBEAFE',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    width: '100%',
  },
  alertContent: {
    flex: 1,
    marginLeft: 12,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E40AF',
    marginBottom: 8,
  },
  alertText: {
    fontSize: 13,
    color: '#1E3A8A',
    lineHeight: 20,
  },
  actionButtons: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  secondaryButton: {
    backgroundColor: '#F1F5F9',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  summaryRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    width: 80,
  },
  summaryValue: {
    fontSize: 13,
    color: '#0F172A',
    flex: 1,
  },
  masterCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recommendedCard: {
    borderWidth: 2,
    borderColor: '#10B981',
  },
  masterHeader: {
    marginBottom: 16,
  },
  masterProfile: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  masterAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarGreen: {
    backgroundColor: '#10B981',
  },
  avatarBlue: {
    backgroundColor: '#3B82F6',
  },
  masterInitials: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  masterInfo: {
    flex: 1,
  },
  masterTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  masterName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginRight: 8,
  },
  recommendedBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  recommendedText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#92400E',
  },
  masterRating: {
    fontSize: 13,
    color: '#64748B',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statBlock: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  statNote: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statNoteSuccess: {
    backgroundColor: '#D1FAE5',
  },
  statNoteInfo: {
    backgroundColor: '#DBEAFE',
  },
  statNoteText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#065F46',
  },
  skillsSection: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 8,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  skillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#065F46',
  },
  masterActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  availableBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  availableText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#065F46',
  },
  requestButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  requestButtonGreen: {
    backgroundColor: '#10B981',
  },
  requestButtonBlue: {
    backgroundColor: '#3B82F6',
  },
  requestButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});