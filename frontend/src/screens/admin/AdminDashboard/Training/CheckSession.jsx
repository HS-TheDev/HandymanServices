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
import { BASE_URL } from '../../../../config/apiconfig';

 // Replace with your actual API URL

export default function CheckSession() {
  const navigation = useNavigation();
  const route = useRoute();
  const { handymanId, handymanName, skillsNeedingTraining } = route.params || {};

  const [loading, setLoading] = useState(false);
  const [currentView, setCurrentView] = useState('checking');
  const [existingSessions, setExistingSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);

  useEffect(() => {
    if (skillsNeedingTraining && skillsNeedingTraining.length > 0) {
      checkExistingSessions();
    }
  }, [skillsNeedingTraining]);

  const checkExistingSessions = async () => {
    setLoading(true);
    
    try {
      const subserviceIds = skillsNeedingTraining.map(skill => skill.subserviceId);
      
      const response = await fetch(`${BASE_URL}/MasterApi/CheckExistingSession`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          SubserviceIds: subserviceIds
        })
      });

      const result = await response.json();
      
      if (result.success && result.found && result.sessions.length > 0) {
        setExistingSessions(result.sessions);
        setSelectedSession(result.sessions[0]);
        setCurrentView('existing-session');
      } else {
        // No matching session found, navigate to CreateSession
        navigation.navigate('CreateSession', {
          handymanId,
          handymanName,
          skillsNeedingTraining
        });
      }
    } catch (error) {
      console.error('Error checking sessions:', error);
      Alert.alert(
        'Error',
        'Failed to check for existing sessions. Please try again.',
        [
          {
            text: 'Retry',
            onPress: () => checkExistingSessions()
          },
          {
            text: 'Create New Session',
            onPress: () => navigation.navigate('CreateSession', {
              handymanId,
              handymanName,
              skillsNeedingTraining
            })
          }
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollInExisting = async () => {
    if (!selectedSession) return;

    setLoading(true);
    
    try {
      const subserviceIds = skillsNeedingTraining.map(skill => skill.subserviceId);
      
      const response = await axios.post(`${BASE_URL}/MasterApi/EnrollInSession`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          SessionId: selectedSession.sessionId,
          HandymanId: handymanId,
          SubserviceIds: subserviceIds
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setCurrentView('enrollment-success');
      } else {
        Alert.alert('Error', result.message || 'Failed to enroll. Please try again.');
      }
    } catch (error) {
      console.error('Error enrolling:', error);
      Alert.alert('Error', 'Failed to enroll handyman. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNewSession = () => {
    navigation.navigate('CreateSession', {
      handymanId,
      handymanName,
      skillsNeedingTraining,
    });
  };

  if (!skillsNeedingTraining || skillsNeedingTraining.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />
        <View style={styles.emptyStateContainer}>
          <Text style={styles.emptyIcon}>😊</Text>
          <Text style={styles.emptyTitle}>No Training Required</Text>
          <Text style={styles.emptyText}>This handyman has no skills that need training.</Text>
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

  if (loading || currentView === 'checking') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4ECAEF" />
          <Text style={styles.loadingText}>
            {currentView === 'checking' ? 'Checking for existing sessions...' : 'Processing...'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (currentView === 'existing-session' && selectedSession) {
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
          <TouchableOpacity
            style={styles.backIconButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Existing Session Found</Text>
            <Text style={styles.headerSubtitle}>Perfect match for {handymanName}</Text>
          </View>
        </LinearGradient>

        <ScrollView
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Success Alert */}
          <View style={styles.successAlert}>
            <MaterialIcons name="check-circle" size={24} color="#10B981" />
            <View style={styles.alertContent}>
              <Text style={styles.alertTitle}>Perfect Match Found!</Text>
              <Text style={styles.alertText}>
                We found an existing scheduled session that covers all required skills.
              </Text>
            </View>
          </View>

          {/* Session Card */}
          <View style={styles.sessionCard}>
            {/* Header */}
            <View style={styles.sessionHeader}>
              <Text style={styles.sessionTitle}>{selectedSession.sessionTitle}</Text>
              <View style={styles.confirmedBadge}>
                <MaterialIcons name="check" size={14} color="#fff" />
                <Text style={styles.confirmedText}>CONFIRMED</Text>
              </View>
            </View>
            <Text style={styles.sessionId}>Session ID: {selectedSession.sessionId}</Text>

            {/* Duration & Master */}
            <View style={styles.infoGrid}>
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>DURATION</Text>
                <View style={styles.infoRow}>
                  <MaterialIcons name="event" size={18} color="#3B82F6" />
                  <Text style={styles.infoValue}>
                    {new Date(selectedSession.startDate).toLocaleDateString()} -{' '}
                    {new Date(selectedSession.endDate).toLocaleDateString()}
                  </Text>
                </View>
              </View>

              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>MASTER TRAINER</Text>
                <View style={styles.masterInfo}>
                  <View style={styles.masterAvatar}>
                    <Text style={styles.masterInitials}>
                      {selectedSession.master.name.split(' ').map(n => n[0]).join('')}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.masterName}>{selectedSession.master.name}</Text>
                    <Text style={styles.masterRating}>
                      ⭐ {selectedSession.master.rating.toFixed(1)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Skills Covered */}
            <View style={styles.skillsSection}>
              <Text style={styles.sectionLabel}>SKILLS COVERED</Text>
              <View style={styles.skillsList}>
                {selectedSession.skillsCovered.map((skill, index) => (
                  <View key={index} style={styles.skillBadge}>
                    <MaterialIcons name="check-circle" size={16} color="#10B981" />
                    <Text style={styles.skillText}>{skill}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Current Trainees */}
            <View style={styles.traineesSection}>
              <View style={styles.traineesHeader}>
                <Text style={styles.sectionLabel}>CURRENT TRAINEES</Text>
                <Text style={styles.traineesCount}>
                  {selectedSession.currentEnrollments}/{selectedSession.maxCapacity} seats filled
                </Text>
              </View>
              <View style={styles.traineesList}>
                {selectedSession.enrolledTrainees.map((trainee, index) => (
                  <View key={index} style={styles.traineeItem}>
                    <View style={styles.traineeAvatar}>
                      <Text style={styles.traineeInitials}>
                        {trainee.name.split(' ').map(n => n[0]).join('')}
                      </Text>
                    </View>
                    <Text style={styles.traineeName}>{trainee.name}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Match Notice */}
            <View style={styles.matchNotice}>
              <Text style={styles.matchText}>
                <Text style={styles.matchHighlight}>Perfect Match! </Text>
                This session covers all the skills that{' '}
                <Text style={styles.matchHighlight}>{handymanName}</Text> needs.
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.enrollButton}
              onPress={handleEnrollInExisting}
              disabled={loading}
            >
              <MaterialIcons name="check-circle" size={20} color="#fff" />
              <Text style={styles.enrollButtonText}>
                {loading ? 'Enrolling...' : 'Enroll in This Session'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.createNewButton}
              onPress={handleCreateNewSession}
              disabled={loading}
            >
              <Text style={styles.createNewButtonText}>Create New Session Instead</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (currentView === 'enrollment-success') {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />

        <ScrollView
          style={styles.scrollContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Success Header */}
          <View style={styles.successHeader}>
            <View style={styles.successIconWrapper}>
              <MaterialIcons name="check-circle" size={80} color="#10B981" />
            </View>
            <Text style={styles.successTitle}>Successfully Enrolled!</Text>
            <Text style={styles.successSubtitle}>
              <Text style={styles.highlight}>{handymanName}</Text> has been enrolled in the training session
            </Text>
          </View>

          {/* Details Card */}
          <View style={styles.detailsCard}>
            <Text style={styles.detailsTitle}>{selectedSession?.sessionTitle}</Text>

            <View style={styles.detailsGrid}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>STARTS</Text>
                <Text style={styles.detailValue}>
                  {new Date(selectedSession?.startDate).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>MASTER</Text>
                <Text style={styles.detailValue}>{selectedSession?.master?.name}</Text>
              </View>
            </View>

            {/* Updated Trainees List */}
            <View style={styles.enrollmentInfo}>
              <Text style={styles.sectionLabel}>TOTAL TRAINEES</Text>
              <Text style={styles.enrollmentCount}>
                {(selectedSession?.currentEnrollments || 0) + 1}/{selectedSession?.maxCapacity} seats filled
              </Text>
              <View style={styles.traineesList}>
                {selectedSession?.enrolledTrainees?.map((trainee, index) => (
                  <View key={index} style={styles.traineeItem}>
                    <View style={styles.traineeAvatar}>
                      <Text style={styles.traineeInitials}>
                        {trainee.name.split(' ').map(n => n[0]).join('')}
                      </Text>
                    </View>
                    <Text style={styles.traineeName}>{trainee.name}</Text>
                  </View>
                ))}
                <View style={styles.traineeItem}>
                  <View style={[styles.traineeAvatar, styles.newTraineeAvatar]}>
                    <Text style={styles.traineeInitials}>
                      {handymanName.split(' ').map(n => n[0]).join('')}
                    </Text>
                  </View>
                  <Text style={styles.traineeName}>{handymanName}</Text>
                  <View style={styles.newBadge}>
                    <Text style={styles.newBadgeText}>NEW</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Notification Status */}
            <View style={styles.statusNotice}>
              <Text style={styles.statusTitle}>✉️ Notifications Sent:</Text>
              <Text style={styles.statusItem}>• {handymanName} (enrollment confirmation)</Text>
              <Text style={styles.statusItem}>• Master {selectedSession?.master?.name} (updated trainee list)</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.finalActions}>
            <TouchableOpacity
              style={styles.viewSessionButton}
              onPress={() => navigation.navigate('TrainingDashboard')}
            >
              <Text style={styles.viewSessionButtonText}>View Session Details</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.backToListButton}
              onPress={() => navigation.navigate('NeedTraining')}
            >
              <Text style={styles.backToListButtonText}>Back to List</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return null;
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
  successAlert: {
    flexDirection: 'row',
    backgroundColor: '#D1FAE5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  alertContent: {
    flex: 1,
    marginLeft: 12,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#065F46',
    marginBottom: 4,
  },
  alertText: {
    fontSize: 13,
    color: '#047857',
  },
  sessionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  sessionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    flex: 1,
    marginRight: 12,
  },
  confirmedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  confirmedText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },
  sessionId: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 16,
  },
  infoGrid: {
    gap: 16,
    marginBottom: 16,
  },
  infoBlock: {
    gap: 8,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoValue: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '600',
  },
  masterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  masterAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },
  masterInitials: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
  },
  masterName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  masterRating: {
    fontSize: 12,
    color: '#64748B',
  },
  skillsSection: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  skillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#065F46',
  },
  traineesSection: {
    marginBottom: 16,
  },
  traineesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  traineesCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3B82F6',
  },
  traineesList: {
    gap: 8,
  },
  traineeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  traineeAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  newTraineeAvatar: {
    backgroundColor: '#10B981',
  },
  traineeInitials: {
    fontSize: 12,
    fontWeight: '700',
    color: '#fff',
  },
  traineeName: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '600',
    flex: 1,
  },
  newBadge: {
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  newBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },
  matchNotice: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  matchText: {
    fontSize: 13,
    color: '#92400E',
    lineHeight: 18,
  },
  matchHighlight: {
    fontWeight: '700',
    color: '#78350F',
  },
  actionButtons: {
    gap: 12,
  },
  enrollButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  enrollButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  createNewButton: {
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  createNewButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
  },
  successHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  successIconWrapper: {
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
  highlight: {
    fontWeight: '700',
    color: '#0F172A',
  },
  detailsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 16,
  },
  detailsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0F172A',
  },
  enrollmentInfo: {
    marginBottom: 16,
  },
  enrollmentCount: {
    fontSize: 12,
    fontWeight: '600',
    color: '#3B82F6',
    marginBottom: 12,
  },
  statusNotice: {
    backgroundColor: '#D1FAE5',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  statusTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#065F46',
    marginBottom: 8,
  },
  statusItem: {
    fontSize: 12,
    color: '#047857',
    marginBottom: 4,
  },
  finalActions: {
    gap: 12,
  },
  viewSessionButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  viewSessionButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  backToListButton: {
    backgroundColor: '#fff',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  backToListButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
  },
});