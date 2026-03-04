import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { BASE_URL } from '../../config/apiconfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CheckRequest({ navigation }) {
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCert, setSelectedCert] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchCertifications();
  }, []);

  const fetchCertifications = async () => {
    try {
      setLoading(true);
      const instituteId=await AsyncStorage.getItem('instituteId');
      console.log("Institute Id from AsyncStorage: ", instituteId);
      const response = await fetch(
        `${BASE_URL}/InstituteApi/GetRegisteredStudentsByInstitute?instituteId=${instituteId}`
      );
      const data = await response.json();
      
      // Handle case where API returns non-array data
      if (Array.isArray(data)) {
        setCertifications(data);
      } else {
        console.log('API returned non-array data:', data);
        setCertifications([]);
      }
    } catch (error) {
      console.error('Error fetching certifications:', error);
      setCertifications([]);
      Alert.alert('Error', 'Failed to fetch certifications');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (certificationId) => {
    Alert.alert(
      'Approve Certification',
      'Are you sure you want to approve this certification?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Approve',
          onPress: async () => {
            try {
              setProcessingId(certificationId);
              const response = await fetch(
                `${BASE_URL}/InstituteApi/ApproveCertification?certificationId=${certificationId}`,
                {
                  method: 'PUT',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                }
              );

              const result = await response.json();

              if (response.ok) {
                Alert.alert('Success', result.message || 'Certification approved successfully');
                // Refresh the list
                fetchCertifications();
              } else {
                Alert.alert('Error', result.message || 'Failed to approve certification');
              }
            } catch (error) {
              console.error('Error approving certification:', error);
              Alert.alert('Error', 'Failed to approve certification');
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const handleReject = async (certificationId) => {
    Alert.alert(
      'Reject Certification',
      'Are you sure you want to reject this certification?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            try {
              setProcessingId(certificationId);
              const response = await fetch(
                `${BASE_URL}/InstituteApi/RejectCertification?certificationId=${certificationId}`,
                {
                  method: 'PUT',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                }
              );

              const result = await response.json();

              if (response.ok) {
                Alert.alert('Success', result.message || 'Certification rejected successfully');
                // Refresh the list
                fetchCertifications();
              } else {
                Alert.alert('Error', result.message || 'Failed to reject certification');
              }
            } catch (error) {
              console.error('Error rejecting certification:', error);
              Alert.alert('Error', 'Failed to reject certification');
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const openModal = (cert) => {
    setSelectedCert(cert);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedCert(null);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar backgroundColor="#38bdf8" barStyle="light-content" />
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#38bdf8" barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="chevron-back" size={24} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Certification Requests</Text>
      </View>

      {/* Content */}
      <ScrollView style={styles.scrollView}>
        {!Array.isArray(certifications) || certifications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No pending certifications</Text>
          </View>
        ) : (
          certifications.map((cert) => (
            <View key={cert.certification_id} style={styles.card}>
              {/* User Info */}
              <View style={styles.userInfoContainer}>
                <View style={styles.avatarContainer}>
                  <Icon name="person" size={32} color="#0284c7" />
                </View>
                <View style={styles.userDetails}>
                  <Text style={styles.userName}>{cert.name}</Text>
                  <Text style={styles.userEmail}>{cert.email}</Text>
                  <Text style={styles.userPhone}>{cert.contact_no}</Text>
                </View>
              </View>

              {/* Details Section */}
              <View style={styles.detailsContainer}>
                <View style={styles.detailRow}>
                  <Icon name="briefcase-outline" size={20} color="#6b7280" />
                  <View style={styles.detailContent}>
                    <Text style={styles.detailLabel}>Service</Text>
                    <Text style={styles.detailValue}>{cert.service_name}</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <Icon name="school-outline" size={20} color="#6b7280" />
                  <View style={styles.detailContent}>
                    <Text style={styles.detailLabel}>Institute</Text>
                    <Text style={styles.detailValue}>{cert.institute_name}</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <Icon name="trending-up-outline" size={20} color="#6b7280" />
                  <View style={styles.detailContent}>
                    <Text style={styles.detailLabel}>Experience</Text>
                    <Text style={styles.detailValue}>{cert.experience_year} years</Text>
                  </View>
                </View>
              </View>

              {/* Certificate Document */}
              <View style={styles.certificateSection}>
                <Text style={styles.certificateLabel}>CERTIFICATE DOCUMENT</Text>
                <View style={styles.certificateImageContainer}>
                  <Image
                    source={{ uri: `data:image/jpeg;base64,${cert.certificate_base64}` }}
                    style={styles.certificateImage}
                    resizeMode="contain"
                  />
                  <TouchableOpacity
                    style={styles.expandButton}
                    onPress={() => openModal(cert)}
                  >
                    <Icon name="expand-outline" size={20} color="#374151" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[
                    styles.rejectButton,
                    processingId === cert.certification_id && styles.buttonDisabled
                  ]}
                  onPress={() => handleReject(cert.certification_id)}
                  disabled={processingId === cert.certification_id}
                >
                  {processingId === cert.certification_id ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text style={styles.buttonText}>REJECT</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.approveButton,
                    processingId === cert.certification_id && styles.buttonDisabled
                  ]}
                  onPress={() => handleApprove(cert.certification_id)}
                  disabled={processingId === cert.certification_id}
                >
                  {processingId === cert.certification_id ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text style={styles.buttonText}>APPROVE</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Full-size Certificate Modal */}
      <Modal
        visible={modalVisible}
        transparent={true}
        onRequestClose={closeModal}
      >
        <View style={styles.modalContainer}>
          <TouchableOpacity 
            style={styles.modalBackground}
            onPress={closeModal}
          >
            <View style={styles.modalContent}>
              {selectedCert && (
                <Image
                  source={{ uri: `data:image/jpeg;base64,${selectedCert.certificate_base64}` }}
                  style={styles.modalImage}
                  resizeMode="contain"
                />
              )}
            </View>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e0f2fe',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#38bdf8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#38bdf8',
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  emptyContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 18,
    color: '#6b7280',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 16,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  userInfoContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  avatarContainer: {
    width: 64,
    height: 64,
    backgroundColor: '#bae6fd',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userDetails: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 2,
  },
  userPhone: {
    fontSize: 14,
    color: '#4b5563',
  },
  detailsContainer: {
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  detailContent: {
    marginLeft: 12,
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  certificateSection: {
    marginBottom: 20,
  },
  certificateLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8,
  },
  certificateImageContainer: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#f3f4f6',
  },
  certificateImage: {
    width: '100%',
    height: 300,
  },
  expandButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  rejectButton: {
    flex: 1,
    backgroundColor: '#ef4444',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  approveButton: {
    flex: 1,
    backgroundColor: '#22c55e',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackground: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    height: '80%',
  },
  modalImage: {
    width: '100%',
    height: '100%',
  },
});