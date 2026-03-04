import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  StatusBar,
  SafeAreaView,
  Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { BASE_URL } from '../../../../config/apiconfig';
 // Replace with your actual API URL

export default function CreateSession() {
  const navigation = useNavigation();
  const route = useRoute();
  const { handymanId, handymanName, skillsNeedingTraining, masterId, masterName } = route.params || {};

  const [sessionForm, setSessionForm] = useState({
    title: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    if (skillsNeedingTraining && skillsNeedingTraining.length > 0) {
      const skillNames = skillsNeedingTraining.map(s => s.skillName).join(' & ');
      setSessionForm(prev => ({
        ...prev,
        title: `${skillNames} Training`,
      }));
    }
  }, [skillsNeedingTraining]);

  const handleFindMasters = () => {
    if (!sessionForm.title || !sessionForm.startDate || !sessionForm.endDate) {
      Alert.alert('Missing Information', 'Please fill in all required fields');
      return;
    }

    // Validate dates
    const start = new Date(sessionForm.startDate);
    const end = new Date(sessionForm.endDate);
    if (end <= start) {
      Alert.alert('Invalid Dates', 'End date must be after start date');
      return;
    }

    // Validate date format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(sessionForm.startDate) || !dateRegex.test(sessionForm.endDate)) {
      Alert.alert('Invalid Date Format', 'Please use YYYY-MM-DD format');
      return;
    }

    // Navigate to FindMasters with all necessary data
    navigation.navigate('FindMasters', {
      sessionForm,
      handymanId,
      handymanName,
      skillsNeedingTraining,
    });
  };

  const handleCreateSession = async () => {
    if (!masterId) {
      Alert.alert('Error', 'Master not selected. Please select a master first.');
      return;
    }

    if (!sessionForm.title || !sessionForm.startDate || !sessionForm.endDate) {
      Alert.alert('Missing Information', 'Please fill in all required fields');
      return;
    }

    // Validate dates
    const start = new Date(sessionForm.startDate);
    const end = new Date(sessionForm.endDate);
    if (end <= start) {
      Alert.alert('Invalid Dates', 'End date must be after start date');
      return;
    }

    try {
      const subserviceIds = skillsNeedingTraining.map(skill => skill.subserviceId);
      
      const response = await fetch(`${BASE_URL}/MasterApi/CreateSessionAndRequest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          SessionTitle: sessionForm.title,
          StartDate: sessionForm.startDate,
          EndDate: sessionForm.endDate,
          MasterId: masterId,
          HandymanId: handymanId,
          SubserviceIds: subserviceIds
        })
      });

      const result = await response.json();
      
      if (result.success) {
        Alert.alert(
          'Success',
          'Training session created successfully! A request has been sent to the master for approval.',
          [
            {
              text: 'OK',
              onPress: () => {
                // Navigate back to NeedTraining or TrainingDashboard
                navigation.navigate('NeedTraining');
              }
            }
          ]
        );
      } else {
        Alert.alert('Error', result.message || 'Failed to create session. Please try again.');
      }
    } catch (error) {
      console.error('Error creating session:', error);
      Alert.alert('Error', 'Failed to create training session. Please try again.');
    }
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
          <Text style={styles.headerTitle}>Create New Training Session</Text>
          <Text style={styles.headerSubtitle}>Setup training for {handymanName}</Text>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Info Alert */}
        <View style={styles.infoAlert}>
          <MaterialIcons name="info" size={24} color="#3B82F6" />
          <View style={styles.alertContent}>
            <Text style={styles.alertTitle}>No Existing Session Found</Text>
            <Text style={styles.alertText}>
              No scheduled sessions match the required skills. Creating a new session.
            </Text>
          </View>
        </View>

        {/* Form Card */}
        <View style={styles.formCard}>
          {/* Session Title */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>
              Session Title <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.textInput}
              value={sessionForm.title}
              onChangeText={(text) =>
                setSessionForm({ ...sessionForm, title: text })
              }
              placeholder="e.g., Pipe Fitting & Wiring Installation Training"
              placeholderTextColor="#94A3B8"
            />
          </View>

          {/* Date Inputs */}
          <View style={styles.dateRow}>
            <View style={[styles.formGroup, styles.dateInput]}>
              <Text style={styles.formLabel}>
                Start Date <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                value={sessionForm.startDate}
                onChangeText={(text) =>
                  setSessionForm({ ...sessionForm, startDate: text })
                }
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#94A3B8"
              />
            </View>

            <View style={[styles.formGroup, styles.dateInput]}>
              <Text style={styles.formLabel}>
                End Date <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                value={sessionForm.endDate}
                onChangeText={(text) =>
                  setSessionForm({ ...sessionForm, endDate: text })
                }
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#94A3B8"
              />
            </View>
          </View>

          {/* Training Skills */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>
              Training Skills <Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.skillsList}>
              {skillsNeedingTraining.map((skill, index) => (
                <View key={index} style={styles.skillBadge}>
                  <MaterialIcons name="check-circle" size={16} color="#3B82F6" />
                  <Text style={styles.skillText}>{skill.skillName}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.formHint}>
              These skills are auto-selected based on trainee needs
            </Text>
          </View>

          {/* Selected Master (if available) */}
          {masterId && masterName && (
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Selected Master</Text>
              <View style={styles.masterCard}>
                <View style={styles.masterAvatar}>
                  <Text style={styles.masterInitials}>
                    {masterName.split(' ').map(n => n[0]).join('')}
                  </Text>
                </View>
                <Text style={styles.masterName}>{masterName}</Text>
              </View>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>

            {masterId ? (
              <TouchableOpacity
                style={styles.createButton}
                onPress={handleCreateSession}
              >
                <Text style={styles.createButtonText}>Create Session</Text>
                <MaterialIcons name="check" size={20} color="#fff" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.nextButton}
                onPress={handleFindMasters}
              >
                <Text style={styles.nextButtonText}>Find Available Masters</Text>
                <MaterialIcons name="arrow-forward" size={20} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        </View>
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
  infoAlert: {
    flexDirection: 'row',
    backgroundColor: '#DBEAFE',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  alertContent: {
    flex: 1,
    marginLeft: 12,
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E40AF',
    marginBottom: 4,
  },
  alertText: {
    fontSize: 13,
    color: '#1E3A8A',
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  formGroup: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
  },
  required: {
    color: '#EF4444',
  },
  textInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F172A',
  },
  dateRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dateInput: {
    flex: 1,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  skillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  skillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E40AF',
  },
  formHint: {
    fontSize: 12,
    color: '#64748B',
    fontStyle: 'italic',
  },
  masterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    gap: 12,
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
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
  },
  nextButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  nextButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  createButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  createButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
});