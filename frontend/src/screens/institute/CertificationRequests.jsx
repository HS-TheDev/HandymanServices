import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BASE_URL } from '../../config/apiconfig';

const CertificationRequests = ({ navigation }) => {
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchPendingCertifications();
  }, []);

  const fetchPendingCertifications = async () => {
    try {
      const instituteId = await AsyncStorage.getItem('instituteId');

      if (!instituteId) {
        Alert.alert('Error', 'Institute ID not found');
        setLoading(false);
        return;
      }

      const response = await axios.get(
        `${BASE_URL}/InstituteApi/Certificates/Pending/institute_id?institute_id=${instituteId}`
      );

      if (response.data?.pending_certifications) {
        const formattedCerts = await Promise.all(
          response.data.pending_certifications.map(async (cert) => {
            let profileImage = null;

            try {
              const profileResponse = await axios.get(
                `${BASE_URL}/Profile/HandymanProfile/handymanId?handymanId=${cert.handyman_id}`
              );

              const profile = profileResponse.data.HandymanProfile;

              if (profile?.userimage) {
                profileImage = {
                  data: profile.userimage,
                  type: profile.image_content_type,
                };
              }
            } catch (error) {
              console.log('Could not fetch profile image');
            }

            return {
              id: cert.certification_id,
              handymanId: cert.handyman_id,
              name: cert.handyman_name || 'Unknown',
              email: cert.handyman_email || '',
              phone: cert.handyman_phone || '',
              service: cert.service_name || 'General Service',
              institute: cert.institute_name || 'PSDA Institute',
              experience: cert.experience_year
                ? `${cert.experience_year} years`
                : 'Not Specified',
              certificateImage: cert.certificate_base64
                ? `data:image/jpeg;base64,${cert.certificate_base64}`
                : null,
              profileImage,
            };
          })
        );

        setCertifications(formattedCerts);
      } else {
        setCertifications([]);
      }
    } catch (error) {
      console.error('Error fetching certifications', error);

      if (error.response?.status === 404) {
        setCertifications([]);
      } else {
        Alert.alert('Error', 'Failed to load certification requests');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleApprove = (certificationId) => {
    Alert.alert(
      'Approve Certification',
      'Are you sure you want to approve this?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            setProcessingId(certificationId);
            try {
              await axios.put(
                `${BASE_URL}/InstituteApi/Certificates/Approve/${certificationId}`
              );
              Alert.alert('Success', 'Certification approved');
              fetchPendingCertifications();
            } catch (error) {
              Alert.alert('Error', 'Failed to approve');
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const handleReject = (certificationId) => {
    Alert.alert(
      'Reject Certification',
      'Are you sure you want to reject it?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            setProcessingId(certificationId);
            try {
              await axios.put(
                `${BASE_URL}/InstituteApi/Certificates/Reject/${certificationId}`
              );
              Alert.alert('Success', 'Certification rejected');
              fetchPendingCertifications();
            } catch (error) {
              Alert.alert('Error', 'Failed to reject');
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchPendingCertifications();
  };

  const renderCertificationCard = ({ item }) => {
    const isProcessing = processingId === item.id;

    return (
      <View style={styles.card}>
        <View style={styles.profileSection}>
          {item.profileImage ? (
            <Image
              source={{
                uri: `data:${item.profileImage.type};base64,${item.profileImage.data}`,
              }}
              style={styles.profileImage}
            />
          ) : (
            <View style={[styles.profileImage, styles.profileImagePlaceholder]}>
              <MaterialCommunityIcons name="account" size={30} color="#fff" />
            </View>
          )}

          <View style={styles.profileInfo}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.email}>{item.email}</Text>
            <Text style={styles.phone}>{item.phone}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailsSection}>
          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="briefcase-outline" size={22} color="#666" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Service</Text>
              <Text style={styles.detailValue}>{item.service}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="school-outline" size={22} color="#666" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Institute</Text>
              <Text style={styles.detailValue}>{item.institute}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <MaterialCommunityIcons name="trending-up" size={22} color="#666" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Experience</Text>
              <Text style={styles.detailValue}>{item.experience}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.certificateLabel}>CERTIFICATE DOCUMENT</Text>

        {item.certificateImage ? (
          <TouchableOpacity
            onPress={() => setSelectedImage(item.certificateImage)}
            style={styles.certificateContainer}
          >
            <Image
              source={{ uri: item.certificateImage }}
              style={styles.certificateImage}
              resizeMode="cover"
            />
            <View style={styles.expandIconContainer}>
              <MaterialCommunityIcons name="arrow-expand" size={26} color="#fff" />
            </View>
          </TouchableOpacity>
        ) : (
          <View style={styles.noCertificate}>
            <MaterialCommunityIcons name="file-document-outline" size={40} color="#ccc" />
            <Text style={styles.noCertificateText}>No certificate uploaded</Text>
          </View>
        )}

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.button, styles.rejectButton]}
            onPress={() => handleReject(item.id)}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>REJECT</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.approveButton]}
            onPress={() => handleApprove(item.id)}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>APPROVE</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4FC3F7" />
        <Text style={styles.loadingText}>Loading requests...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Certification Requests</Text>
      </View>

      {certifications.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="file-document-multiple-outline" size={80} color="#ccc" />
          <Text style={styles.emptyText}>No pending certification requests</Text>
        </View>
      ) : (
        <FlatList
          data={certifications}
          renderItem={renderCertificationCard}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4FC3F7']} />
          }
        />
      )}

      {/* IMAGE MODAL */}
      <Modal visible={selectedImage !== null} transparent onRequestClose={() => setSelectedImage(null)}>
        <View style={styles.modalContainer}>
          <TouchableOpacity onPress={() => setSelectedImage(null)} style={styles.modalCloseButton}>
            <MaterialCommunityIcons name="close-circle" size={45} color="#fff" />
          </TouchableOpacity>

          {selectedImage && (
            <Image source={{ uri: selectedImage }} style={styles.fullScreenImage} resizeMode="contain" />
          )}
        </View>
      </Modal>
    </View>
  );
};

/* ====================== STYLES ========================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E3F2FD' },

  headerBar: {
    backgroundColor: '#4FC3F7',
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  backButton: { marginRight: 16 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },

  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, fontSize: 16, color: '#666' },

  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { marginTop: 10, fontSize: 16, color: '#777' },

  listContainer: { padding: 16 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
  },

  profileSection: { flexDirection: 'row', alignItems: 'center' },
  profileImage: { width: 60, height: 60, borderRadius: 30 },
  profileImagePlaceholder: { backgroundColor: '#4FC3F7', justifyContent: 'center', alignItems: 'center' },
  profileInfo: { marginLeft: 16, flex: 1 },
  name: { fontSize: 18, fontWeight: 'bold' },
  email: { color: '#666' },
  phone: { color: '#666' },

  divider: { height: 1, backgroundColor: '#ddd', marginVertical: 12 },

  detailsSection: { marginTop: 6 },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  detailContent: { marginLeft: 10 },
  detailLabel: { fontSize: 12, color: '#888' },
  detailValue: { fontSize: 14, fontWeight: '600' },

  certificateLabel: { marginTop: 16, fontSize: 14, fontWeight: 'bold', color: '#444' },

  certificateContainer: { marginTop: 10, borderRadius: 10, overflow: 'hidden' },
  certificateImage: { width: '100%', height: 180, borderRadius: 10 },
  expandIconContainer: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: '#0008',
    padding: 6,
    borderRadius: 20,
  },

  noCertificate: { marginTop: 10, alignItems: 'center' },
  noCertificateText: { color: '#999', marginTop: 6 },

  actionButtons: { flexDirection: 'row', marginTop: 15 },
  button: {
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 5,
    borderRadius: 8,
    alignItems: 'center',
  },
  rejectButton: { backgroundColor: '#ff5252' },
  approveButton: { backgroundColor: '#4CAF50' },
  buttonText: { color: '#fff', fontWeight: 'bold' },

  modalContainer: { flex: 1, backgroundColor: '#000D', justifyContent: 'center', alignItems: 'center' },
  modalCloseButton: { position: 'absolute', top: 40, right: 20 },
  fullScreenImage: { width: '100%', height: '80%' },
});

export default CertificationRequests;
