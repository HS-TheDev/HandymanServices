import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import { BASE_URL } from '../../../config/apiconfig';

const REPORT_REASONS = [
  { id: 1, label: 'Poor Service Quality', icon: 'thumb-down-outline' },
  { id: 2, label: 'Unprofessional Behavior', icon: 'account-alert-outline' },
  { id: 3, label: 'Late Arrival/No Show', icon: 'clock-alert-outline' },
  { id: 4, label: 'Overcharging', icon: 'cash-remove' },
  { id: 5, label: 'Damaged Property', icon: 'hammer-wrench' },
  { id: 6, label: 'Safety Concerns', icon: 'shield-alert-outline' },
  { id: 7, label: 'Incomplete Work', icon: 'checkbox-blank-outline' },
  { id: 8, label: 'Other', icon: 'alert-circle-outline' },
];

export default function ReportHandyman() {
  const navigation = useNavigation();
  const route = useRoute();
  // Added customerId to route params - make sure it's passed from the previous screen
  const { handymanName, handymanId, bookingId, serviceName, customerId } = route.params || {};
  const [selectedReason, setSelectedReason] = useState(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReasonSelect = (reasonId) => {
    setSelectedReason(reasonId);
  };

  const validateForm = () => {
    if (!selectedReason) {
      Alert.alert('Required Field', 'Please select a reason for your report.');
      return false;
    }
    if (!description.trim()) {
      Alert.alert('Required Field', 'Please provide a description of the issue.');
      return false;
    }
    // if (description.trim().length < 20) {
    //   Alert.alert('Description Too Short', 'Please provide at least 20 characters describing the issue.');
    //   return false;
    // }
    return true;
  };

  const handleSubmitReport = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      const selectedReasonObj = REPORT_REASONS.find(r => r.id === selectedReason);
      
      // Corrected payload to match backend API expectations
      const reportData = {
        reqid: bookingId,           // Backend expects 'reqid' not 'bookingId'
        handymanId: handymanId,
        customerId: customerId,      // Backend requires customerId
        reason: selectedReasonObj?.label || 'Other',
        description: description.trim(),
      };

      // Debug: Log the data being sent
      console.log('Sending report data:', reportData);
      console.log('Types:', {
        reqid: typeof bookingId,
        handymanId: typeof handymanId,
        customerId: typeof customerId
      });

      const response = await axios.post(
        `${BASE_URL}/AdminApi/PostReport`,
        reportData
      );

      if (response.status === 200 || response.status === 201) {
        Alert.alert(
          'Report Submitted',
          'Your report has been submitted successfully. Our team will review it shortly.',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      } else {
        Alert.alert('Error', 'Failed to submit report. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting report:', error);
      Alert.alert(
        'Submission Failed',
        error.response?.data?.message || 'Unable to submit report. Please try again later.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Report Handyman</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Info Card */}
        <View style={styles.infoCard}>
          <MaterialCommunityIcons name="information" size={24} color="#27B0F7" />
          <View style={styles.infoTextContainer}>
            <Text style={styles.infoTitle}>Reporting: {handymanName}</Text>
            <Text style={styles.infoSubtitle}>Service: {serviceName}</Text>
            <Text style={styles.infoDescription}>
              Your feedback helps us maintain quality standards. Please provide honest details about your experience.
            </Text>
          </View>
        </View>

        {/* Reason Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Reason for Report <Text style={styles.required}>*</Text>
          </Text>
          <View style={styles.reasonsContainer}>
            {REPORT_REASONS.map((reason) => (
              <TouchableOpacity
                key={reason.id}
                style={[
                  styles.reasonCard,
                  selectedReason === reason.id && styles.reasonCardSelected,
                ]}
                onPress={() => handleReasonSelect(reason.id)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name={reason.icon}
                  size={24}
                  color={selectedReason === reason.id ? '#27B0F7' : '#64748B'}
                />
                <Text
                  style={[
                    styles.reasonLabel,
                    selectedReason === reason.id && styles.reasonLabelSelected,
                  ]}
                >
                  {reason.label}
                </Text>
                {selectedReason === reason.id && (
                  <View style={styles.checkmarkContainer}>
                    <MaterialCommunityIcons name="check-circle" size={20} color="#27B0F7" />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Description <Text style={styles.required}>*</Text>
          </Text>
          <Text style={styles.sectionSubtitle}>
            Please provide detailed information about the issue (minimum 20 characters)
          </Text>
          <View style={styles.textInputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Please provide details about your report..."
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={6}
              maxLength={500}
              value={description}
              onChangeText={setDescription}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>{description.length}/500</Text>
          </View>
        </View>

        {/* Warning Box */}
        <View style={styles.warningBox}>
          <MaterialCommunityIcons name="alert-circle" size={20} color="#F59E0B" />
          <Text style={styles.warningText}>
            False reports may result in account suspension. Please ensure your report is accurate and truthful.
          </Text>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={handleSubmitReport}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <MaterialCommunityIcons name="send" size={20} color="#FFFFFF" />
              <Text style={styles.submitBtnText}>Submit Report</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Bottom Spacing */}
        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6FBFF',
  },
  header: {
    backgroundColor: '#27B0F7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: 40,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  
  // Info Card
  infoCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E40AF',
    marginBottom: 4,
  },
  infoSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#3B82F6',
    marginBottom: 8,
  },
  infoDescription: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  
  // Section
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 4,
  },
  required: {
    color: '#E53935',
    fontSize: 16,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 12,
  },
  
  // Reasons
  reasonsContainer: {
    gap: 10,
  },
  reasonCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    elevation: 2,
  },
  reasonCardSelected: {
    borderColor: '#27B0F7',
    backgroundColor: '#F0F9FF',
  },
  reasonLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
    marginLeft: 12,
    flex: 1,
  },
  reasonLabelSelected: {
    color: '#1E40AF',
    fontWeight: '700',
  },
  checkmarkContainer: {
    marginLeft: 8,
  },
  
  // Text Input
  textInputContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    padding: 12,
    elevation: 2,
  },
  textInput: {
    fontSize: 15,
    color: '#0F172A',
    minHeight: 120,
    textAlignVertical: 'top',
    paddingTop: 8,
  },
  charCount: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'right',
    marginTop: 8,
  },
  
  // Warning Box
  warningBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  warningText: {
    fontSize: 13,
    color: '#92400E',
    marginLeft: 10,
    flex: 1,
    lineHeight: 18,
  },
  
  // Submit Button
  submitBtn: {
    backgroundColor: '#F97316',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  submitBtnDisabled: {
    backgroundColor: '#CBD5E1',
    elevation: 0,
  },
  submitBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 8,
  },
});