import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Modal,
  Alert,
  RefreshControl,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { BASE_URL } from '../../../config/apiconfig';

export default function CheckReports() {
  const navigation = useNavigation();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [blockingHandyman, setBlockingHandyman] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  /**
   * Fetch all reports from the API
   */
  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${BASE_URL}/AdminApi/GetReport`);
      console.log('Fetch Reports Response:', response.data);
      
      if (response.data.status === 'success') {
        setReports(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching reports:', error);
      Alert.alert('Error', 'Failed to load reports. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /**
   * Pull-to-refresh handler
   */
  const onRefresh = () => {
    setRefreshing(true);
    fetchReports();
  };

  /**
   * Open report details modal
   * @param {Object} report - The report object to display
   */
  const openReportDetails = (report) => {
    console.log('Opening report details:', report);
    setSelectedReport(report);
    setModalVisible(true);
  };

  /**
   * Close modal and clear selected report
   */
  const closeModal = () => {
    setModalVisible(false);
    setTimeout(() => setSelectedReport(null), 300);
  };

  /**
   * Block a handyman after confirmation
   * @param {string} handymanId - The ID of the handyman to block
   * @param {string} handymanName - The name of the handyman (for display)
   */
  const handleBlockHandyman = async (handymanId, handymanName) => {
    Alert.alert(
      'Block Handyman',
      `Are you sure you want to block ${handymanName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Block',
          style: 'destructive',
          onPress: async () => {
            try {
              setBlockingHandyman(true);
              
              const endpoint = `${BASE_URL}/Admin_Handyman/BlockHandyman/handymanId?handymanId=${handymanId}`;
              console.log('Blocking handyman at:', endpoint);
              
              await axios.post(endpoint);
              
              Alert.alert(
                'Success',
                `${handymanName} has been blocked successfully.`,
                [{ text: 'OK', onPress: () => {
                  closeModal();
                  fetchReports();
                }}]
              );
            } catch (error) {
              console.error('Error blocking handyman:', error);
              Alert.alert('Error', 'Failed to block handyman. Please try again.');
            } finally {
              setBlockingHandyman(false);
            }
          },
        },
      ]
    );
  };

  /**
   * Generate initials from first and last name
   * @param {string} fname - First name
   * @param {string} lname - Last name
   * @returns {string} Initials (e.g., "JD" for John Doe)
   */
  const getInitials = (fname, lname) => {
    const firstInitial = fname ? fname.charAt(0).toUpperCase() : '';
    const lastInitial = lname ? lname.charAt(0).toUpperCase() : '';
    return firstInitial + lastInitial || 'U';
  };

  /**
   * Get color based on report reason
   * @param {string} reason - The reason for the report
   * @returns {string} Hex color code
   */
  const getReasonColor = (reason) => {
    const reasonLower = reason?.toLowerCase() || '';
    if (reasonLower.includes('poor') || reasonLower.includes('quality')) return '#F59E0B';
    if (reasonLower.includes('unprofessional') || reasonLower.includes('behavior')) return '#EF4444';
    if (reasonLower.includes('late') || reasonLower.includes('no show')) return '#F97316';
    if (reasonLower.includes('overcharging')) return '#DC2626';
    if (reasonLower.includes('damaged') || reasonLower.includes('property')) return '#B91C1C';
    if (reasonLower.includes('safety')) return '#991B1B';
    return '#64748B';
  };

  // Show loading indicator while fetching initial data
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#27B0F7" />
        <Text style={styles.loadingText}>Loading reports...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with back button, title, and refresh */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reports and Messages</Text>
        <TouchableOpacity onPress={fetchReports} style={styles.refreshBtn}>
          <MaterialCommunityIcons name="refresh" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Statistics card showing total reports */}
      <View style={styles.statsCard}>
        <View style={styles.statItem}>
          <MaterialCommunityIcons name="alert-circle" size={24} color="#EF4444" />
          <Text style={styles.statNumber}>{reports.length}</Text>
          <Text style={styles.statLabel}>Total Reports</Text>
        </View>
      </View>

      {/* Scrollable list of reports */}
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#27B0F7']} />
        }
      >
        {reports.length === 0 ? (
          // Empty state when no reports exist
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="file-document-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No Reports Found</Text>
            <Text style={styles.emptyText}>There are no reports to display at the moment.</Text>
          </View>
        ) : (
          // Map through reports and display cards
          reports.map((report, index) => (
            <TouchableOpacity
              key={report.reportId || index}
              style={styles.reportCard}
              onPress={() => openReportDetails(report)}
              activeOpacity={0.7}
            >
              {/* Report card header with customer info */}
              <View style={styles.reportHeader}>
                <View style={styles.reporterInfo}>
                  {report.customerimage ? (
                    <Image 
                      source={{ uri: `data:${report.customerImageContentType || 'image/jpeg'};base64,${report.customerimage}` }} 
                      style={styles.avatar}
                    />
                  ) : (
                    <View style={[styles.avatarPlaceholder, { backgroundColor: '#94A3B8' }]}>
                      <Text style={styles.avatarText}>
                        {getInitials(report.customerfname, report.customerlname)}
                      </Text>
                    </View>
                  )}
                  <View style={styles.reporterDetails}>
                    <Text style={styles.reporterName}>
                      {report.customerfname} {report.customerlname}
                    </Text>
                    <Text style={styles.reporterEmail}>{report.customeremail}</Text>
                  </View>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color="#94A3B8" />
              </View>

              {/* Report content showing handyman and service */}
              <View style={styles.reportContent}>
                <View style={styles.reportedHandyman}>
                  <MaterialCommunityIcons name="account-alert" size={16} color="#64748B" />
                  <Text style={styles.reportedText}>
                    Reported: {report.handymanfname} {report.handymanlname}
                  </Text>
                </View>
                
                {/* Only show service if it exists and is not empty */}
                {report.subservicename && report.subservicename.trim() !== '' && (
                  <View style={styles.serviceInfo}>
                    <MaterialCommunityIcons name="wrench" size={16} color="#64748B" />
                    <Text style={styles.serviceText}>{report.subservicename}</Text>
                  </View>
                )}
              </View>

              {/* Reason badge with dynamic color */}
              <View style={[styles.reasonBadge, { backgroundColor: getReasonColor(report.reason) + '20' }]}>
                <Text style={[styles.reasonText, { color: getReasonColor(report.reason) }]}>
                  {report.reason}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Modal for displaying full report details */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Draggable handle indicator */}
            <View style={styles.modalHandle} />

            {/* Modal header */}
            <View style={styles.modalHeader}>
              <MaterialCommunityIcons name="alert-circle" size={32} color="#EF4444" />
              <Text style={styles.modalTitle}>Report Details</Text>
            </View>

            {/* Scrollable modal body */}
            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {selectedReport ? (
                <>
                  {/* Reported Handyman Section */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Reported Handyman</Text>
                    <View style={styles.personCard}>
                      {selectedReport.handymanimage ? (
                        <Image 
                          source={{ uri: `data:${selectedReport.handymanImageContentType || 'image/jpeg'};base64,${selectedReport.handymanimage}` }} 
                          style={styles.modalAvatar}
                        />
                      ) : (
                        <View style={[styles.modalAvatarPlaceholder, { backgroundColor: '#F59E0B' }]}>
                          <Text style={styles.modalAvatarText}>
                            {getInitials(selectedReport.handymanfname, selectedReport.handymanlname)}
                          </Text>
                        </View>
                      )}
                      <View style={styles.personInfo}>
                        <Text style={styles.personName}>
                          {selectedReport.handymanfname} {selectedReport.handymanlname}
                        </Text>
                        <Text style={styles.personEmail}>{selectedReport.handymanemail}</Text>
                      </View>
                      <MaterialCommunityIcons name="wrench" size={24} color="#F59E0B" />
                    </View>
                  </View>

                  {/* Reported By (Customer) Section */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Reported By</Text>
                    <View style={styles.personCard}>
                      {selectedReport.customerimage ? (
                        <Image 
                          source={{ uri: `data:${selectedReport.customerImageContentType || 'image/jpeg'};base64,${selectedReport.customerimage}` }} 
                          style={styles.modalAvatar}
                        />
                      ) : (
                        <View style={[styles.modalAvatarPlaceholder, { backgroundColor: '#27B0F7' }]}>
                          <Text style={styles.modalAvatarText}>
                            {getInitials(selectedReport.customerfname, selectedReport.customerlname)}
                          </Text>
                        </View>
                      )}
                      <View style={styles.personInfo}>
                        <Text style={styles.personName}>
                          {selectedReport.customerfname} {selectedReport.customerlname}
                        </Text>
                        <Text style={styles.personEmail}>{selectedReport.customeremail}</Text>
                      </View>
                      <MaterialCommunityIcons name="account" size={24} color="#27B0F7" />
                    </View>
                  </View>

                  {/* Reason Section */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Reason</Text>
                    <View style={styles.reasonCard}>
                      <Text style={styles.reasonCardText}>{selectedReport.reason}</Text>
                    </View>
                  </View>

                  {/* Description Section */}
                  <View style={styles.detailSection}>
                    <Text style={styles.detailSectionTitle}>Description</Text>
                    <View style={styles.descriptionCard}>
                      <Text style={styles.descriptionText}>{selectedReport.description}</Text>
                    </View>
                  </View>
                </>
              ) : (
                <View style={styles.emptyModalState}>
                  <Text style={styles.emptyModalText}>Loading report details...</Text>
                </View>
              )}
            </ScrollView>

            {/* Action buttons at bottom of modal */}
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.closeBtn} onPress={closeModal}>
                <MaterialCommunityIcons name="close" size={20} color="#64748B" />
                <Text style={styles.closeBtnText}>Close</Text>
              </TouchableOpacity>
              {selectedReport && (
                <TouchableOpacity
                  style={styles.blockBtn}
                  onPress={() => handleBlockHandyman(
                    selectedReport.handymanId,
                    `${selectedReport.handymanfname} ${selectedReport.handymanlname}`
                  )}
                  disabled={blockingHandyman}
                >
                  {blockingHandyman ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <MaterialCommunityIcons name="block-helper" size={20} color="#FFFFFF" />
                      <Text style={styles.blockBtnText}>Block Handyman</Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  // Main container
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  
  // Loading state
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748B',
    fontWeight: '600',
  },
  
  // Header styles
  header: {
    backgroundColor: '#5a9fb8',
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
  refreshBtn: {
    padding: 4,
  },
  
  // Stats card
  statsCard: {
    backgroundColor: '#FFFFFF',
    margin: 16,
    marginBottom: 8,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
    fontWeight: '600',
  },
  
  // Scroll view
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  
  // Empty state
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 8,
    textAlign: 'center',
  },
  
  // Report card styles
  reportCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  reporterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  reporterDetails: {
    marginLeft: 12,
    flex: 1,
  },
  reporterName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  reporterEmail: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  reportContent: {
    marginBottom: 12,
  },
  reportedHandyman: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  reportedText: {
    fontSize: 14,
    color: '#475569',
    marginLeft: 8,
    fontWeight: '600',
  },
  serviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  serviceText: {
    fontSize: 14,
    color: '#64748B',
    marginLeft: 8,
  },
  reasonBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  reasonText: {
    fontSize: 13,
    fontWeight: '700',
  },
  
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 20,
  },
  modalHandle: {
    width: 40,
    height: 5,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  modalHeader: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 12,
  },
  modalBody: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  
  // Empty modal state
  emptyModalState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyModalText: {
    fontSize: 16,
    color: '#64748B',
  },
  
  // Detail section styles
  detailSection: {
    marginBottom: 20,
  },
  detailSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  personCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  modalAvatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalAvatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  personInfo: {
    flex: 1,
    marginLeft: 12,
  },
  personName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  personEmail: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  reasonCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  reasonCardText: {
    fontSize: 16,
    color: '#92400E',
    fontWeight: '600',
  },
  descriptionCard: {
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  descriptionText: {
    fontSize: 15,
    color: '#991B1B',
    lineHeight: 22,
  },
  
  // Modal action buttons
  modalActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  closeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  closeBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#64748B',
    marginLeft: 8,
  },
  blockBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    paddingVertical: 14,
    borderRadius: 12,
  },
  blockBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 8,
  },
});