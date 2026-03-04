import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  SafeAreaView,
  ActivityIndicator,
  Modal,
  Alert,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../../config/apiconfig';

export default function SessionRequests() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [selectedSessionForLocation, setSelectedSessionForLocation] = useState(null);
  const [matchingRequests, setMatchingRequests] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [locationAddress, setLocationAddress] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [processingState, setProcessingState] = useState(new Map());
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    fetchRequests();
    const interval = setInterval(fetchRequests, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchRequests = async () => {
    try {
      if (loading && requests.length > 0) {
        setLoading(false);
      } else {
        setLoading(true);
      }

      const masterId = await AsyncStorage.getItem('masterId');
      
      if (!masterId) {
        setError('Master ID not found. Please login again.');
        setLoading(false);
        return;
      }

      const response = await axios.get(
        `${BASE_URL}/MasterApi/GetPendingRequests/${masterId}`,
        {
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      if (response.data.success) {
        setRequests(response.data.requests || []);
        setError(null);
      } else {
        setError(response.data.message || 'Failed to fetch requests');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError(
        err.response?.data?.message || 
        err.message || 
        'Failed to fetch requests'
      );
    } finally {
      setLoading(false);
    }
  };

  const getLocationAddress = async (latitude, longitude) => {
    try {
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
      );
      
      if (response.data && response.data.address) {
        const address = response.data.address;
        return {
          area: address.suburb || address.neighbourhood || address.hamlet || address.village || 'N/A',
          city: address.city || address.town || address.municipality || 'N/A',
          postalCode: address.postcode || 'N/A',
          state: address.state || 'N/A',
          country: address.country || 'N/A',
          fullAddress: response.data.display_name || 'N/A'
        };
      }
      return null;
    } catch (error) {
      console.error('Error fetching address:', error);
      return null;
    }
  };

  const openLocationModal = async (sessionId) => {
    setSelectedSessionForLocation(sessionId);
    setIsLocationModalOpen(true);
    setMatchingRequests([]);
    setSelectedLocation(null);
    setLocationAddress(null);
    setLocationLoading(true);

    try {
      const masterId = await AsyncStorage.getItem('masterId');
      
      if (!masterId) {
        Alert.alert('Error', 'Master ID not found');
        closeLocationModal();
        return;
      }

      const response = await axios.get(
        `${BASE_URL}/MasterApi/GetRequestsWithFullSessionDates/${masterId}/${sessionId}`,
        {
          headers: {
            'Content-Type': 'application/json',
          }
        }
      );

      if (response.data.success && response.data.matchingRequests && response.data.matchingRequests.length > 0) {
        setMatchingRequests(response.data.matchingRequests);
      } else {
        Alert.alert(
          'No Matches Found',
          response.data.message || 'No matching requests found with required dates and skills.'
        );
        closeLocationModal();
      }
    } catch (err) {
      console.error('Error fetching matching requests:', err);
      Alert.alert(
        'Error',
        'Failed to fetch matching requests: ' + (err.response?.data?.message || err.message)
      );
      closeLocationModal();
    } finally {
      setLocationLoading(false);
    }
  };

  const closeLocationModal = () => {
    setIsLocationModalOpen(false);
    setSelectedSessionForLocation(null);
    setMatchingRequests([]);
    setSelectedLocation(null);
    setLocationAddress(null);
  };

  const handleSelectLocation = async (request) => {
    setSelectedLocation(request);
    setLocationAddress(null);
    
    // Fetch address for selected location
    if (request.latitude && request.longitude) {
      const address = await getLocationAddress(request.latitude, request.longitude);
      setLocationAddress(address);
    }
  };

  const handleAcceptWithLocation = async () => {
    if (!selectedLocation) {
      Alert.alert('Selection Required', 'Please select a location first.');
      return;
    }

    const sessionId = selectedSessionForLocation;
    const key = `${sessionId}-accept`;
    
    if (processingState.has(key)) {
      return;
    }

    Alert.alert(
      'Accept Request',
      'Are you sure you want to accept this session request with the selected location?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: async () => {
            const newProcessingState = new Map(processingState);
            newProcessingState.set(key, true);
            setProcessingState(newProcessingState);
            
            try {
              const masterId = await AsyncStorage.getItem('masterId');

              const response = await axios.post(
                `${BASE_URL}/MasterApi/RespondToRequest`,
                {
                  SessionId: sessionId,
                  MasterId: parseInt(masterId),
                  Action: 'accept',
                  Latitude: selectedLocation.latitude,
                  Longitude: selectedLocation.longitude
                },
                {
                  headers: {
                    'Content-Type': 'application/json',
                  }
                }
              );

              if (response.data.success) {
                Alert.alert(
                  'Success',
                  response.data.message || 'Request accepted successfully!'
                );
                
                closeLocationModal();
                setRequests((prev) => prev.filter((r) => r.sessionId !== sessionId));
                
                if (selectedRequest && selectedRequest.sessionId === sessionId) {
                  closeDetailsModal();
                }
                
                fetchRequests();
              } else {
                Alert.alert(
                  'Error',
                  response.data.message || 'Failed to accept request'
                );
              }
            } catch (error) {
              console.error('Error:', error);
              Alert.alert(
                'Error',
                error.response?.data?.message ||
                error.message ||
                'Failed to process request'
              );
            } finally {
              setProcessingState((prev) => {
                const newState = new Map(prev);
                newState.delete(key);
                return newState;
              });
            }
          },
        },
      ]
    );
  };

  const handleRespond = async (sessionId, action) => {
    if (action === 'accept') {
      openLocationModal(sessionId);
      return;
    }

    const key = `${sessionId}-${action}`;

    if (processingState.has(key)) {
      return;
    }

    Alert.alert(
      'Reject Request',
      'Are you sure you want to reject this session request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          onPress: async () => {
            const newProcessingState = new Map(processingState);
            newProcessingState.set(key, true);
            setProcessingState(newProcessingState);

            try {
              const masterId = await AsyncStorage.getItem('masterId');

              const response = await axios.post(
                `${BASE_URL}/MasterApi/RespondToRequest`,
                {
                  SessionId: sessionId,
                  MasterId: parseInt(masterId),
                  Action: action,
                },
                {
                  headers: {
                    'Content-Type': 'application/json',
                  }
                }
              );

              if (response.data.success) {
                Alert.alert(
                  'Success',
                  response.data.message || `Request ${action}ed successfully!`
                );
                
                setRequests((prev) => prev.filter((r) => r.sessionId !== sessionId));
                
                if (selectedRequest && selectedRequest.sessionId === sessionId) {
                  closeDetailsModal();
                }
                
                fetchRequests();
              } else {
                Alert.alert(
                  'Error',
                  response.data.message || `Failed to ${action} request`
                );
              }
            } catch (error) {
              console.error('Error:', error);
              Alert.alert(
                'Error',
                error.response?.data?.message ||
                error.message ||
                `Failed to process request`
              );
            } finally {
              setProcessingState((prev) => {
                const newState = new Map(prev);
                newState.delete(key);
                return newState;
              });
            }
          },
        },
      ]
    );
  };

  const openDetailsModal = (request) => {
    setSelectedRequest(request);
    setIsModalOpen(true);
  };

  const closeDetailsModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedRequest(null), 200);
  };

  const stats = useMemo(() => {
    const totalRequests = requests.length;
    return { totalRequests };
  }, [requests]);

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  if (loading && requests.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00A3E0" />
        <Text style={styles.loadingText}>Loading session requests...</Text>
      </View>
    );
  }

  if (error && requests.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <MaterialCommunityIcons name="alert-circle" size={48} color="#EF4444" />
        <Text style={styles.errorText}>Error: {error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchRequests}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#00A3E0" />

      {/* Header */}
      <LinearGradient
        colors={['#00A3E0', '#0077B6']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIconWrapper}>
              <MaterialCommunityIcons name="school" size={28} color="#fff" />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>Session Requests</Text>
              <Text style={styles.headerSubtitle}>Review training requests</Text>
            </View>
          </View>
          <View style={styles.statBadge}>
            <MaterialCommunityIcons name="school" size={18} color="#00A3E0" />
            <Text style={styles.statBadgeText}>{stats.totalRequests} Pending</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {requests.length === 0 ? (
          <View style={styles.noResults}>
            <Text style={styles.noResultsIcon}>📚</Text>
            <Text style={styles.noResultsTitle}>No Pending Requests</Text>
            <Text style={styles.noResultsText}>
              You don't have any pending training session requests at the moment.
            </Text>
          </View>
        ) : (
          requests.map((request) => {
            const isAccepting = processingState.has(`${request.sessionId}-accept`);
            const isRejecting = processingState.has(`${request.sessionId}-reject`);
            const isAnyProcessing = isAccepting || isRejecting;

            return (
              <View key={request.sessionId} style={styles.requestCard}>
                <View style={styles.requestHeader}>
                  <Text style={styles.requestTitle} numberOfLines={2}>
                    {request.sessionTitle}
                  </Text>
                </View>

                <View style={styles.durationRow}>
                  <MaterialCommunityIcons name="calendar-month" size={16} color="#6B7280" />
                  <Text style={styles.durationText}>{request.duration}</Text>
                </View>

                <View style={styles.detailsContainer}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Start Date:</Text>
                    <Text style={styles.detailValue}>
                      {new Date(request.startDate).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>End Date:</Text>
                    <Text style={styles.detailValue}>
                      {new Date(request.endDate).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Trainees:</Text>
                    <Text style={styles.detailValue}>{request.traineeCount} enrolled</Text>
                  </View>
                </View>

                <View style={styles.skillsSection}>
                  <Text style={styles.skillsLabel}>Skills to Teach:</Text>
                  <View style={styles.skillsList}>
                    {request.skills.slice(0, 3).map((skill, idx) => (
                      <View key={idx} style={styles.skillBadge}>
                        <Text style={styles.skillText}>✓ {skill.skillName}</Text>
                      </View>
                    ))}
                    {request.skills.length > 3 && (
                      <View style={styles.skillMore}>
                        <Text style={styles.skillMoreText}>
                          +{request.skills.length - 3} more
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.viewButton}
                  onPress={() => openDetailsModal(request)}
                  disabled={isAnyProcessing}
                >
                  <MaterialCommunityIcons name="eye" size={16} color="#00A3E0" />
                  <Text style={styles.viewButtonText}>View Full Details</Text>
                </TouchableOpacity>

                <View style={styles.actionButtons}>
                  <TouchableOpacity
                    style={styles.acceptButton}
                    onPress={() => handleRespond(request.sessionId, 'accept')}
                    disabled={isAnyProcessing}
                  >
                    <LinearGradient
                      colors={['#10B981', '#059669']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.buttonGradient}
                    >
                      {isAccepting ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <MaterialCommunityIcons name="check-circle" size={16} color="#FFFFFF" />
                      )}
                      <Text style={styles.buttonText}>
                        {isAccepting ? 'Processing...' : 'Accept'}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.rejectButton}
                    onPress={() => handleRespond(request.sessionId, 'reject')}
                    disabled={isAnyProcessing}
                  >
                    <LinearGradient
                      colors={['#EF4444', '#DC2626']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.buttonGradient}
                    >
                      {isRejecting ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <MaterialCommunityIcons name="close-circle" size={16} color="#FFFFFF" />
                      )}
                      <Text style={styles.buttonText}>
                        {isRejecting ? 'Processing...' : 'Reject'}
                      </Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Details Modal */}
      <Modal
        visible={isModalOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={closeDetailsModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <LinearGradient
              colors={['#00A3E0', '#0077B6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.modalHeader}
            >
              <Text style={styles.modalTitle}>Session Request Details</Text>
              <TouchableOpacity style={styles.modalCloseButton} onPress={closeDetailsModal}>
                <MaterialCommunityIcons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {selectedRequest && (
                <>
                  <View style={styles.modalSection}>
                    <View style={styles.modalSectionTitle}>
                      <Text style={styles.modalSectionIcon}>📚</Text>
                      <Text style={styles.modalSectionText}>Session Information</Text>
                    </View>
                    <View style={styles.infoGrid}>
                      <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>Session Title:</Text>
                        <Text style={styles.infoValue}>{selectedRequest.sessionTitle}</Text>
                      </View>
                      <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>Duration:</Text>
                        <Text style={styles.infoValue}>{selectedRequest.duration}</Text>
                      </View>
                      <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>Start Date:</Text>
                        <Text style={styles.infoValue}>
                          {new Date(selectedRequest.startDate).toLocaleDateString()}
                        </Text>
                      </View>
                      <View style={styles.infoItem}>
                        <Text style={styles.infoLabel}>End Date:</Text>
                        <Text style={styles.infoValue}>
                          {new Date(selectedRequest.endDate).toLocaleDateString()}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.modalSection}>
                    <View style={styles.modalSectionTitle}>
                      <Text style={styles.modalSectionIcon}>🛠️</Text>
                      <Text style={styles.modalSectionText}>Skills to Teach</Text>
                    </View>
                    {selectedRequest.skills.map((skill, index) => (
                      <View key={index} style={styles.skillItem}>
                        <MaterialCommunityIcons
                          name="check-circle"
                          size={20}
                          color="#10B981"
                        />
                        <View style={styles.skillInfo}>
                          <Text style={styles.skillName}>{skill.skillName}</Text>
                          <Text style={styles.skillCategory}>{skill.category}</Text>
                        </View>
                      </View>
                    ))}
                  </View>

                  <View style={styles.modalSection}>
                    <View style={styles.modalSectionTitle}>
                      <Text style={styles.modalSectionIcon}>👥</Text>
                      <Text style={styles.modalSectionText}>
                        Enrolled Trainees ({selectedRequest.traineeCount})
                      </Text>
                    </View>
                    {selectedRequest.trainees.map((trainee, index) => (
                      <View key={index} style={styles.traineeItem}>
                        <LinearGradient
                          colors={['#00A3E0', '#0077B6']}
                          style={styles.traineeAvatar}
                        >
                          <Text style={styles.traineeAvatarText}>
                            {getInitials(trainee.name)}
                          </Text>
                        </LinearGradient>
                        <View style={styles.traineeInfo}>
                          <Text style={styles.traineeName}>{trainee.name}</Text>
                          <Text style={styles.traineeContact}>{trainee.email}</Text>
                        </View>
                      </View>
                    ))}
                  </View>

                  <View style={styles.modalActions}>
                    <TouchableOpacity
                      style={styles.modalAcceptButton}
                      onPress={() => handleRespond(selectedRequest.sessionId, 'accept')}
                      disabled={
                        processingState.has(`${selectedRequest.sessionId}-accept`) ||
                        processingState.has(`${selectedRequest.sessionId}-reject`)
                      }
                    >
                      <LinearGradient
                        colors={['#10B981', '#059669']}
                        style={styles.modalButtonGradient}
                      >
                        <MaterialCommunityIcons name="check-circle" size={20} color="#FFFFFF" />
                        <Text style={styles.modalButtonText}>Accept Request</Text>
                      </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.modalRejectButton}
                      onPress={() => handleRespond(selectedRequest.sessionId, 'reject')}
                      disabled={
                        processingState.has(`${selectedRequest.sessionId}-accept`) ||
                        processingState.has(`${selectedRequest.sessionId}-reject`)
                      }
                    >
                      <LinearGradient
                        colors={['#EF4444', '#DC2626']}
                        style={styles.modalButtonGradient}
                      >
                        <MaterialCommunityIcons name="close-circle" size={20} color="#FFFFFF" />
                        <Text style={styles.modalButtonText}>Reject Request</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Location Selection Modal */}
      <Modal
        visible={isLocationModalOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={closeLocationModal}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: '90%' }]}>
            <LinearGradient
              colors={['#00A3E0', '#0077B6']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.modalHeader}
            >
              <Text style={styles.modalTitle}>Select Training Location</Text>
              <TouchableOpacity style={styles.modalCloseButton} onPress={closeLocationModal}>
                <MaterialCommunityIcons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </LinearGradient>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {locationLoading ? (
                <View style={styles.locationLoadingContainer}>
                  <ActivityIndicator size="large" color="#00A3E0" />
                  <Text style={styles.locationLoadingText}>Loading matching requests...</Text>
                </View>
              ) : matchingRequests.length === 0 ? (
                <View style={styles.noMatchesContainer}>
                  <Text style={styles.noMatchesText}>No matching requests found.</Text>
                </View>
              ) : (
                <>
                  <View style={styles.locationInstructionContainer}>
                    <Text style={styles.locationInstructionText}>
                      Select a location from your matching requests where you'll conduct the training session.
                    </Text>
                  </View>

                  <View style={styles.matchingRequestsList}>
                    {matchingRequests.map((request, index) => {
                      const isSelected = selectedLocation?.requestId === request.requestId;
                      return (
                        <TouchableOpacity
                          key={index}
                          onPress={() => handleSelectLocation(request)}
                          style={[
                            styles.matchingRequestCard,
                            isSelected && styles.matchingRequestCardSelected
                          ]}
                        >
                          <View style={styles.matchingRequestContent}>
                            <View style={[
                              styles.radioButton,
                              isSelected && styles.radioButtonSelected
                            ]}>
                              {isSelected && <View style={styles.radioButtonInner} />}
                            </View>
                            <View style={styles.matchingRequestDetails}>
                              <View style={styles.matchingRequestHeader}>
                                <Text style={styles.matchingRequestTitle}>
                                  Request #{request.requestId}
                                </Text>
                                <View style={[
                                  styles.statusBadge,
                                  request.requestStatus === 'ongoing' 
                                    ? styles.statusBadgeOngoing 
                                    : styles.statusBadgeScheduled
                                ]}>
                                  <Text style={[
                                    styles.statusBadgeText,
                                    request.requestStatus === 'ongoing'
                                      ? styles.statusBadgeTextOngoing
                                      : styles.statusBadgeTextScheduled
                                  ]}>
                                    {request.requestStatus}
                                  </Text>
                                </View>
                              </View>
                              <View style={styles.matchingRequestInfo}>
                                <MaterialCommunityIcons name="map-marker" size={14} color="#6B7280" />
                                <Text style={styles.matchingRequestInfoText}>
                                  Lat: {request.latitude}, Long: {request.longitude}
                                </Text>
                              </View>
                              <View style={styles.matchingRequestInfo}>
                                <Text style={styles.matchingRequestInfoText}>
                                  📅 {request.totalRequestDays} days • {request.requestSubServices?.length || 0} services
                                </Text>
                              </View>
                            </View>
                          </View>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  {locationAddress && selectedLocation && (
                    <LinearGradient
                      colors={['#F0FDF4', '#DCFCE7']}
                      style={styles.addressContainer}
                    >
                      <View style={styles.addressHeader}>
                        <MaterialCommunityIcons name="map-marker" size={20} color="#10B981" />
                        <Text style={styles.addressTitle}>Selected Location Address</Text>
                      </View>
                      
                      <View style={styles.addressDetails}>
                        <View style={styles.addressRow}>
                          <Text style={styles.addressLabel}>Area:</Text>
                          <Text style={styles.addressValue}>{locationAddress.area}</Text>
                        </View>
                        <View style={styles.addressRow}>
                          <Text style={styles.addressLabel}>City:</Text>
                          <Text style={styles.addressValue}>{locationAddress.city}</Text>
                        </View>
                        <View style={styles.addressRow}>
                          <Text style={styles.addressLabel}>Postal Code:</Text>
                          <Text style={styles.addressValue}>{locationAddress.postalCode}</Text>
                        </View>
                        <View style={styles.addressRow}>
                          <Text style={styles.addressLabel}>State:</Text>
                          <Text style={styles.addressValue}>{locationAddress.state}</Text>
                        </View>
                        <View style={styles.addressRow}>
                          <Text style={styles.addressLabel}>Country:</Text>
                          <Text style={styles.addressValue}>{locationAddress.country}</Text>
                        </View>
                      </View>

                      <View style={styles.addressCoordinates}>
                        <Text style={styles.addressCoordinatesText}>
                          <Text style={styles.addressCoordinatesLabel}>Coordinates:</Text> {selectedLocation.latitude}, {selectedLocation.longitude}
                        </Text>
                      </View>
                    </LinearGradient>
                  )}

                  <View style={styles.locationModalActions}>
                    <TouchableOpacity
                      style={styles.locationCancelButton}
                      onPress={closeLocationModal}
                    >
                      <Text style={styles.locationCancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={[
                        styles.locationConfirmButton,
                        !selectedLocation && styles.locationConfirmButtonDisabled
                      ]}
                      onPress={handleAcceptWithLocation}
                      disabled={!selectedLocation || processingState.has(`${selectedSessionForLocation}-accept`)}
                    >
                      <LinearGradient
                        colors={
                          !selectedLocation 
                            ? ['#9CA3AF', '#6B7280'] 
                            : ['#10B981', '#059669']
                        }
                        style={styles.locationConfirmButtonGradient}
                      >
                        {processingState.has(`${selectedSessionForLocation}-accept`) ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <MaterialCommunityIcons name="check-circle" size={20} color="#FFFFFF" />
                        )}
                        <Text style={styles.locationConfirmButtonText}>
                          {processingState.has(`${selectedSessionForLocation}-accept`) 
                            ? 'Processing...' 
                            : 'Confirm & Accept'}
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                </>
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
    backgroundColor: '#F0F9FF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748B',
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 20,
  },
  errorText: {
    marginTop: 12,
    fontSize: 16,
    color: '#64748B',
    fontWeight: '600',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#00A3E0',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  header: {
    paddingVertical: 20,
    paddingHorizontal: 20,
    paddingTop: 60,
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
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerIconWrapper: {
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
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F7FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#00A3E0',
  },
  statBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#004B6B',
    marginLeft: 6,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },
  noResults: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  noResultsIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  noResultsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  noResultsText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  requestTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    flex: 1,
    marginRight: 12,
  },
  urgentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  urgentText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 6,
  },
  durationText: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  detailsContainer: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  detailLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 13,
    color: '#1F2937',
    fontWeight: '600',
  },
  skillsSection: {
    marginBottom: 12,
  },
  skillsLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillBadge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#00A3E0',
  },
  skillText: {
    fontSize: 11,
    color: '#0077B6',
    fontWeight: '600',
  },
  skillMore: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  skillMoreText: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '600',
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginBottom: 12,
    gap: 6,
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00A3E0',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  acceptButton: {
    flex: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  rejectButton: {
    flex: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 500,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalBody: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  modalSection: {
    marginBottom: 24,
  },
  modalSectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  modalSectionIcon: {
    fontSize: 20,
  },
  modalSectionText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
  },
  infoGrid: {
    gap: 12,
  },
  infoItem: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#00A3E0',
  },
  infoLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '600',
  },
  skillItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    gap: 12,
  },
  skillInfo: {
    flex: 1,
  },
  skillName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 2,
  },
  skillCategory: {
    fontSize: 12,
    color: '#6B7280',
  },
  traineeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    gap: 12,
  },
  traineeAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  traineeAvatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  traineeInfo: {
    flex: 1,
  },
  traineeName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  traineeContact: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
  },
  modalActions: {
    gap: 12,
    paddingBottom: 10,
  },
  modalAcceptButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  modalRejectButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  modalButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    gap: 8,
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  locationLoadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  locationLoadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  noMatchesContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  noMatchesText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  locationInstructionContainer: {
    backgroundColor: '#EFF6FF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 3,
    borderLeftColor: '#3B82F6',
  },
  locationInstructionText: {
    fontSize: 13,
    color: '#1E40AF',
    lineHeight: 18,
  },
  matchingRequestsList: {
    marginBottom: 16,
  },
  matchingRequestCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  matchingRequestCardSelected: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
  },
  matchingRequestContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  radioButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#9CA3AF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  radioButtonSelected: {
    borderColor: '#10B981',
  },
  radioButtonInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#10B981',
  },
  matchingRequestDetails: {
    flex: 1,
  },
  matchingRequestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  matchingRequestTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusBadgeOngoing: {
    backgroundColor: '#FEF3C7',
  },
  statusBadgeScheduled: {
    backgroundColor: '#DBEAFE',
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  statusBadgeTextOngoing: {
    color: '#92400E',
  },
  statusBadgeTextScheduled: {
    color: '#1E40AF',
  },
  matchingRequestInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  matchingRequestInfoText: {
    fontSize: 12,
    color: '#6B7280',
  },
  addressContainer: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#10B981',
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  addressTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#065F46',
  },
  addressDetails: {
    gap: 8,
  },
  addressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  addressLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#047857',
  },
  addressValue: {
    fontSize: 13,
    color: '#065F46',
    fontWeight: '500',
  },
  addressCoordinates: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#BBF7D0',
  },
  addressCoordinatesText: {
    fontSize: 12,
    color: '#047857',
  },
  addressCoordinatesLabel: {
    fontWeight: '700',
  },
  locationModalActions: {
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 10,
  },
  locationCancelButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  locationCancelButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#6B7280',
  },
  locationConfirmButton: {
    flex: 2,
    borderRadius: 12,
    overflow: 'hidden',
  },
  locationConfirmButtonDisabled: {
    opacity: 0.6,
  },
  locationConfirmButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    gap: 8,
  },
  locationConfirmButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});