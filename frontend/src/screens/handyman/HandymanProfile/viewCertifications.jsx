// src/screens/Profile/YourCertifications.jsx

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../../config/apiconfig';

export default function YourCertifications() {
  const navigation = useNavigation();
  const [certifications, setCertifications] = useState([]);
  const [pendingCertifications, setPendingCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchCertifications();
  }, []);

  const fetchCertifications = async () => {
    try {
      const handymanId = await AsyncStorage.getItem('handymanId');
      
      if (!handymanId) {
        Alert.alert('Error', 'Handyman ID not found');
        setLoading(false);
        return;
      }

      const response = await axios.get(
        `${BASE_URL}/HandymanApi/Certificates/GetByHandyman/handyman_id?handyman_id=${handymanId}`
      );

      if (response.data) {
        const { verified_certifications, pending_details } = response.data;
        
        // Format verified certifications for display
        const formattedCertifications = verified_certifications.map(cert => ({
          id: cert.certification_id,
          category: cert.service_name || 'General Service',
          institute: cert.institute_name || 'Not Specified',
          experience: cert.experience_year ? `${cert.experience_year} years` : 'Not Specified',
          certificateImage: cert.certificate_base64 
            ? `data:image/jpeg;base64,${cert.certificate_base64}` 
            : null,
          status: cert.status_text,
          instituteRanking: cert.institute_ranking,
        }));

        // Format pending certifications
        const formattedPending = pending_details?.map(cert => ({
          id: cert.certification_id,
          category: cert.service_name || 'General Service',
          status: cert.status_text,
        })) || [];

        setCertifications(formattedCertifications);
        setPendingCertifications(formattedPending);
      }
    } catch (error) {
      console.error('Error fetching certifications:', error);
      
      let errorMessage = 'Failed to load certifications';
      if (error.response?.status === 404) {
        // No certifications found - this is okay, show empty state
        setCertifications([]);
        setPendingCertifications([]);
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
        Alert.alert('Error', errorMessage);
      } else {
        Alert.alert('Error', errorMessage);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchCertifications();
  };

  if (loading) {
    return (
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-left" size={28} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Professional Certifications</Text>
          <View style={{ width: 28 }} />
        </View>

        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0077B6" />
          <Text style={styles.loadingText}>Loading certifications...</Text>
        </View>
      </View>
    );
  }

  const totalCertifications = certifications.length + pendingCertifications.length;

  return (
    <ScrollView 
        style={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#0077B6']} // Android
            tintColor="#0077B6" // iOS
          />
        }
      >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Professional Certifications</Text>
        <TouchableOpacity onPress={handleRefresh}>
          <Icon name="refresh" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <Text style={styles.heading}>Your Professional Certifications</Text>
      <Text style={styles.sub}>
        Showing {totalCertifications} certification{totalCertifications !== 1 ? 's' : ''}
        {certifications.length > 0 && ` (${certifications.length} verified`}
        {pendingCertifications.length > 0 && `, ${pendingCertifications.length} pending)`}
      </Text>

      {/* Pending Certifications Alert */}
      {pendingCertifications.length > 0 && (
        <View style={styles.pendingAlert}>
          <Icon name="clock-outline" size={24} color="#FFA500" />
          <View style={styles.pendingTextContainer}>
            <Text style={styles.pendingTitle}>Pending Verification</Text>
            <Text style={styles.pendingText}>
              {pendingCertifications.length} certificate{pendingCertifications.length > 1 ? 's' : ''} awaiting institute approval
            </Text>
          </View>
        </View>
      )}

      {/* Pending Certifications Cards */}
      {pendingCertifications.map((item) => (
        <View key={`pending-${item.id}`} style={[styles.card, styles.pendingCard]}>
          <View style={styles.row}>
            <Icon name="clock-outline" size={26} color="#FFA500" />
            <Text style={[styles.category, { color: '#FFA500' }]}>{item.category}</Text>
          </View>

          <View style={styles.statusBadge}>
            <Icon name="alert-circle-outline" size={16} color="#FFA500" />
            <Text style={styles.statusText}>{item.status}</Text>
          </View>

          <Text style={styles.pendingNote}>
            Your certificate is under review by our admin team. You'll be notified once it's verified.
          </Text>
        </View>
      ))}

      {/* Verified Certifications */}
      {certifications.map((item) => (
        <View key={`verified-${item.id}`} style={styles.card}>
          <View style={styles.row}>
            <Icon name="toolbox" size={26} color="#0077B6" />
            <Text style={styles.category}>{item.category}</Text>
            <View style={styles.verifiedBadge}>
              <Icon name="check-circle" size={16} color="#10B981" />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Icon name="school" size={20} color="#00B4D8" />
            <Text style={styles.infoText}>{item.institute}</Text>
            {item.instituteRanking && (
              <View style={styles.rankingBadge}>
                <Icon name="star" size={14} color="#FFD700" />
                <Text style={styles.rankingText}>Rank {item.instituteRanking}</Text>
              </View>
            )}
          </View>

          <View style={styles.infoRow}>
            <Icon name="briefcase-clock" size={20} color="#FFA500" />
            <Text style={styles.infoText}>{item.experience} experience</Text>
          </View>

          {item.certificateImage && (
            <>
              <Text style={styles.certLabel}>Certificate:</Text>
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: item.certificateImage }}
                  style={styles.certificateImage}
                />
              </View>
            </>
          )}
        </View>
      ))}

      {/* Empty State */}
      {totalCertifications === 0 && (
        <View style={styles.emptyState}>
          <Icon name="certificate-outline" size={80} color="#CBD5E1" />
          <Text style={styles.emptyStateTitle}>No Certifications Yet</Text>
          <Text style={styles.emptyStateText}>
            You haven't added any certifications yet. Add your professional certificates to boost your profile credibility.
          </Text>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => navigation.navigate('AddCertification')}
          >
            <Icon name="plus-circle" size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Add Certificate</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F8FB",
  },

  header: {
    backgroundColor: '#4ECAEF',
    paddingVertical: 25,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 4,
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },

  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748B',
  },

  heading: {
    fontSize: 22,
    fontWeight: "700",
    color: "#023E8A",
    marginTop: 14,
    paddingHorizontal: 20,
  },

  sub: {
    fontSize: 14,
    color: "#555",
    marginBottom: 10,
    marginTop: 4,
    paddingHorizontal: 20,
  },

  pendingAlert: {
    backgroundColor: '#FFF7ED',
    marginHorizontal: 14,
    marginVertical: 8,
    padding: 14,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#FFA500',
  },

  pendingTextContainer: {
    flex: 1,
    marginLeft: 12,
  },

  pendingTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#EA580C',
    marginBottom: 2,
  },

  pendingText: {
    fontSize: 13,
    color: '#9A3412',
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    marginHorizontal: 14,
    marginVertical: 12,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },

  pendingCard: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FED7AA',
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  category: {
    marginLeft: 8,
    fontSize: 18,
    fontWeight: "600",
    color: "#0077B6",
    flex: 1,
  },

  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },

  verifiedText: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: '600',
    color: '#10B981',
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 8,
  },

  statusText: {
    marginLeft: 4,
    fontSize: 13,
    fontWeight: '600',
    color: '#FFA500',
  },

  pendingNote: {
    fontSize: 13,
    color: '#92400E',
    fontStyle: 'italic',
    marginTop: 8,
    lineHeight: 18,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 3,
  },

  infoText: {
    marginLeft: 8,
    fontSize: 15,
    color: "#333",
    flex: 1,
  },

  rankingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },

  rankingText: {
    marginLeft: 4,
    fontSize: 11,
    fontWeight: '600',
    color: '#B45309',
  },

  certLabel: {
    marginTop: 14,
    fontSize: 15,
    fontWeight: "600",
    color: "#023E8A",
  },

  imageContainer: {
    marginTop: 10,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#E8F9FF",
  },

  certificateImage: {
    width: "100%",
    height: 170,
    resizeMode: "cover",
  },

  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },

  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#475569',
    marginTop: 16,
    marginBottom: 8,
  },

  emptyStateText: {
    fontSize: 15,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },

  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0891B2',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    elevation: 2,
  },

  addButtonText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});