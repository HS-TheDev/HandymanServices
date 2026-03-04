import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  FlatList,
  StatusBar,
  Alert,
  Image,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { BASE_URL } from '../../../config/apiconfig';
import { launchImageLibrary } from 'react-native-image-picker';
import{useNavigation} from'@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AddCertification = () => {
  const [selectedServices, setSelectedServices] = useState([]);
  const [certificateForms, setCertificateForms] = useState({});
  const [showInstituteModal, setShowInstituteModal] = useState(false);
  const [activeFormId, setActiveFormId] = useState(null);
  const [servicesFromDB, setServicesFromDB] = useState([]);
  const [institutesData, setInstitutesData] = useState({});
  const navigation=useNavigation();


  useEffect(() => {
    fetchServicesFromDB();
  }, []);

  const fetchServicesFromDB = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/ServiceApi/GetService`);
      const data = res.data;
      console.log("Raw Response from Service API:", data);
      if (data.status === "success") {
        console.log("Services fetched from DB:", data.data.services);
        setServicesFromDB(data.data.services);
      } else {
        console.error("Failed to fetch services from DB:");
      }
    } catch (error) {
      console.error("Error fetching services from DB:", error);
    }
  };

  const fetchInstitutesForService = async (serviceName) => {
    try {
      const res = await axios.get(`${BASE_URL}/InstituteApi/GetInstitutesByService/serviceName?serviceName=${serviceName}`);
      const data = res.data;
      console.log(`Raw Response for institutes of ${serviceName}:`, data);
      if (data.success) {
        console.log(`Institutes fetched for ${serviceName}:`, data.institutes);
        // Transform the API response to match our format
        const transformedInstitutes = data.institutes.map(inst => ({
          id: inst.institute_id.toString(),
          name: inst.institute_name
        }));
        
        // Update institutesData state
        setInstitutesData(prevData => ({
          ...prevData,
          [serviceName]: transformedInstitutes
        }));
        
        return transformedInstitutes;
      } else {
        console.error(`Failed to fetch institutes for ${serviceName}:`);
        return [];
      }
    } catch (error) {
      console.error(`Error fetching institutes for ${serviceName}:`, error);
      return [];
    }
  };

  const handleServiceToggle = async (serviceId) => {
    const service = servicesFromDB.find(s => s.id === serviceId);
    
    if (selectedServices.includes(serviceId)) {
      // Remove service and its form data
      setSelectedServices(selectedServices.filter(id => id !== serviceId));
      const newForms = { ...certificateForms };
      delete newForms[serviceId];
      setCertificateForms(newForms);
    } else {
      // Add service and initialize form data
      setSelectedServices([...selectedServices, serviceId]);
      setCertificateForms({
        ...certificateForms,
        [serviceId]: {
          serviceName: service.title,
          institute: '',
          experience: '',
          certificateImage: null,
        },
      });
      
      // Fetch institutes for this service
      await fetchInstitutesForService(service.title);
    }
  };

  const handleInstituteSelect = (institute) => {
    if (activeFormId) {
      setCertificateForms({
        ...certificateForms,
        [activeFormId]: {
          ...certificateForms[activeFormId],
          institute: institute.name,
        },
      });
    }
    setShowInstituteModal(false);
    setActiveFormId(null);
  };

  const handleExperienceChange = (serviceId, value) => {
    setCertificateForms({
      ...certificateForms,
      [serviceId]: {
        ...certificateForms[serviceId],
        experience: value,
      },
    });
  };

  const handlePickImage = (serviceId) => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1920,
      maxHeight: 1920,
    };

    launchImageLibrary(options, (response) => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorCode) {
        console.log('ImagePicker Error: ', response.errorMessage);
        Alert.alert('Error', 'Failed to pick image');
      } else if (response.assets && response.assets[0]) {
        const imageData = response.assets[0];
        setCertificateForms({
          ...certificateForms,
          [serviceId]: {
            ...certificateForms[serviceId],
            certificateImage: imageData,
          },
        });
      }
    });
  };

  const openInstituteModal = (serviceId) => {
    setActiveFormId(serviceId);
    setShowInstituteModal(true);
  };

  // const handleSave = async () => {
  //   if (selectedServices.length === 0) {
  //     Alert.alert('Error', 'Please select at least one service');
  //     return;
  //   }

  //   // Validate all forms
  //   for (const serviceId of selectedServices) {
  //     const form = certificateForms[serviceId];
  //     if (!form.institute) {
  //       Alert.alert('Error', `Please select an institute for ${form.serviceName}`);
  //       return;
  //     }
  //     if (!form.experience) {
  //       Alert.alert('Error', `Please enter experience for ${form.serviceName}`);
  //       return;
  //     }
  //   }

  //   try{
  //     const res=await axios.post(`${BASE_URL}/HandymanApi/Certificates/Upload`,{
  //       h_id:await AsyncStorage.getItem('handymanId'),
  //     });

  //   }catch(error){
  //     console.error("Error saving certificates:", error);
  //     Alert.alert('Error', 'Failed to save certificates. Please try again.');
  //     return;
  //   }

  //   Alert.alert('Success', 'All certificates saved successfully!');
  // };

  const handleSave = async () => {
  if (selectedServices.length === 0) {
    Alert.alert('Error', 'Please select at least one service');
    return;
  }

  // Validate all forms
  for (const serviceId of selectedServices) {
    const form = certificateForms[serviceId];
    if (!form.institute) {
      Alert.alert('Error', `Please select an institute for ${form.serviceName}`);
      return;
    }
    if (!form.experience) {
      Alert.alert('Error', `Please enter experience for ${form.serviceName}`);
      return;
    }
  }

  try {
    const handymanId = await AsyncStorage.getItem('handymanId');
    
    if (!handymanId) {
      Alert.alert('Error', 'Handyman ID not found');
      return;
    }

    // Upload certificates one by one
    const uploadPromises = selectedServices.map(async (serviceId) => {
      const form = certificateForms[serviceId];
      const service = servicesFromDB.find(s => s.id === serviceId);
      
      // Get institute_id from the selected institute name
      const serviceInstitutes = institutesData[form.serviceName] || [];
      const selectedInstitute = serviceInstitutes.find(inst => inst.name === form.institute);
      
      if (!selectedInstitute) {
        throw new Error(`Institute not found for ${form.serviceName}`);
      }

      // Create FormData
      const formData = new FormData();
      formData.append('h_id', handymanId);
      formData.append('s_id', serviceId.toString());
      formData.append('institute_id', selectedInstitute.id);
      formData.append('experience_year', form.experience);

      // Add certificate image if exists
      if (form.certificateImage) {
        formData.append('file', {
          uri: form.certificateImage.uri,
          type: form.certificateImage.type || 'image/jpeg',
          name: form.certificateImage.fileName || `certificate_${serviceId}.jpg`,
        });
      }
      // Send request
      const response = await axios.post(
        `${BASE_URL}/HandymanApi/Certificates/Upload`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    });

    // Wait for all uploads to complete
    await Promise.all(uploadPromises);

    Alert.alert('Success', 'All certificates saved successfully!', [
      {
        text: 'OK',
        onPress: () => navigation.navigate('ViewCertifications'),
      },
    ]);
    // Reset form
    setSelectedServices([]);
    setCertificateForms({});
    
  } catch (error) {
    console.error('Error saving certificates:', error);
    
    let errorMessage = 'Failed to save certificates. Please try again.';
    if (error.response) {
      errorMessage = error.response.data?.message || errorMessage;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    Alert.alert('Error', errorMessage);
  }
};
  
  const getAvailableInstitutes = () => {
    if (!activeFormId) return [];
    const serviceName = certificateForms[activeFormId]?.serviceName;
    return institutesData[serviceName] || [];
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0891B2" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
        onPress={()=>{navigation.goBack();}}
        style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Certificates</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Services Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Services</Text>
          <Text style={styles.sectionSubtitle}>
            Choose one or more services for which you want to add certification
          </Text>
          
          <View style={styles.servicesContainer}>
            {servicesFromDB.map((service) => {
              const isSelected = selectedServices.includes(service.id);
              return (
                <TouchableOpacity
                  key={service.id}
                  style={[
                    styles.serviceCard,
                    isSelected && styles.serviceCardSelected,
                  ]}
                  onPress={() => handleServiceToggle(service.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.serviceContent}>
                    <View
                      style={[
                        styles.checkbox,
                        isSelected && styles.checkboxSelected,
                      ]}
                    >
                      {isSelected && (
                        <MaterialCommunityIcons name="check" size={16} color="#FFFFFF" />
                      )}
                    </View>
                    <Text
                      style={[
                        styles.serviceName,
                        isSelected && styles.serviceNameSelected,
                      ]}
                    >
                      {service.title}
                    </Text>
                  </View>
                  {isSelected && (
                    <View style={styles.selectedBadge}>
                      <MaterialCommunityIcons name="certificate" size={18} color="#0891B2" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Certificate Details Forms - One for each selected service */}
        {selectedServices.map((serviceId) => {
          const form = certificateForms[serviceId];
          if (!form) return null;

          return (
            <View key={serviceId} style={styles.section}>
              <View style={styles.formHeader}>
                <MaterialCommunityIcons name="certificate" size={24} color="#0891B2" />
                <Text style={styles.formTitle}>Add {form.serviceName} Certificate</Text>
              </View>
              <Text style={styles.sectionSubtitle}>
                Enter your certification information for {form.serviceName}
              </Text>

              {/* Institute Dropdown */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>
                  Institute <Text style={styles.required}>*</Text>
                </Text>
                <TouchableOpacity
                  style={styles.dropdown}
                  onPress={() => openInstituteModal(serviceId)}
                >
                  <Text
                    style={[
                      styles.dropdownText,
                      !form.institute && styles.dropdownPlaceholder,
                    ]}
                  >
                    {form.institute || 'Select Institute'}
                  </Text>
                  <MaterialCommunityIcons name="chevron-down" size={20} color="#64748B" />
                </TouchableOpacity>
              </View>

              {/* Experience Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>
                  Experience (Years) <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter years of experience"
                  placeholderTextColor="#94A3B8"
                  value={form.experience}
                  onChangeText={(value) => handleExperienceChange(serviceId, value)}
                  keyboardType="numeric"
                />
              </View>

              {/* Certificate Image Upload */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>
                  Certificate Image <Text style={styles.optional}>(Optional)</Text>
                </Text>
                <TouchableOpacity
                  style={styles.uploadButton}
                  onPress={() => handlePickImage(serviceId)}
                >
                  <View style={styles.uploadContent}>
                    <MaterialCommunityIcons name="cloud-upload-outline" size={24} color="#0891B2" />
                    <View style={styles.uploadTextContainer}>
                      <Text style={styles.uploadTitle}>
                        {form.certificateImage ? form.certificateImage.fileName || 'Image Selected' : 'Upload Certificate Image'}
                      </Text>
                      <Text style={styles.uploadSubtitle}>
                        JPG, PNG (Max 5MB)
                      </Text>
                    </View>
                  </View>
                  <MaterialCommunityIcons name="camera" size={20} color="#64748B" />
                </TouchableOpacity>
                
                {/* Image Preview */}
                {form.certificateImage && (
                  <View style={styles.imagePreviewContainer}>
                    <Image
                      source={{ uri: form.certificateImage.uri }}
                      style={styles.imagePreview}
                      resizeMode="cover"
                    />
                    <TouchableOpacity
                      style={styles.removeImageButton}
                      onPress={() => {
                        setCertificateForms({
                          ...certificateForms,
                          [serviceId]: {
                            ...certificateForms[serviceId],
                            certificateImage: null,
                          },
                        });
                      }}
                    >
                      <MaterialCommunityIcons name="close-circle" size={24} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          );
        })}

        {/* Empty State */}
        {selectedServices.length === 0 && (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="certificate-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyStateTitle}>No Services Selected</Text>
            <Text style={styles.emptyStateText}>
              Select one or more services above to add your certificates
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Save Button */}
      {selectedServices.length > 0 && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="check-circle" size={22} color="#FFFFFF" />
            <Text style={styles.saveButtonText}>
              Save {selectedServices.length} Certificate{selectedServices.length > 1 ? 's' : ''}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Institute Selection Modal */}
      <Modal
        visible={showInstituteModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => {
          setShowInstituteModal(false);
          setActiveFormId(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Select Institute for {activeFormId && certificateForms[activeFormId]?.serviceName}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setShowInstituteModal(false);
                  setActiveFormId(null);
                }}
              >
                <MaterialCommunityIcons name="close" size={24} color="#475569" />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={getAvailableInstitutes()}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const currentInstitute = activeFormId && certificateForms[activeFormId]?.institute;
                return (
                  <TouchableOpacity
                    style={styles.modalItem}
                    onPress={() => handleInstituteSelect(item)}
                  >
                    <Text style={styles.modalItemText}>{item.name}</Text>
                    {currentInstitute === item.name && (
                      <MaterialCommunityIcons name="check" size={20} color="#0891B2" />
                    )}
                  </TouchableOpacity>
                );
              }}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              ListEmptyComponent={
                <View style={styles.emptyModalState}>
                  <Text style={styles.emptyModalText}>No institutes available</Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0891B2',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: 48,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 6,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 20,
    lineHeight: 20,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 10,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
  },
  servicesContainer: {
    gap: 12,
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  serviceCardSelected: {
    backgroundColor: '#ECFEFF',
    borderColor: '#0891B2',
  },
  serviceContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#0891B2',
    borderColor: '#0891B2',
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#475569',
  },
  serviceNameSelected: {
    color: '#0891B2',
    fontWeight: '700',
  },
  selectedBadge: {
    backgroundColor: '#E0F2FE',
    borderRadius: 20,
    padding: 6,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 10,
  },
  required: {
    color: '#EF4444',
  },
  optional: {
    color: '#94A3B8',
    fontWeight: '400',
    fontSize: 13,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  dropdownText: {
    fontSize: 15,
    color: '#1E293B',
    fontWeight: '500',
  },
  dropdownPlaceholder: {
    color: '#94A3B8',
    fontWeight: '400',
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: '#1E293B',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    fontWeight: '500',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0F9FF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
    borderStyle: 'dashed',
  },
  uploadContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  uploadTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  uploadTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0891B2',
    marginBottom: 2,
  },
  uploadSubtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  imagePreviewContainer: {
    marginTop: 12,
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
  },
  removeImageButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 2,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#475569',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    paddingBottom: 24,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0891B2',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#0891B2',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 8,
    letterSpacing: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '70%',
    paddingTop: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    flex: 1,
    marginRight: 10,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  modalItemText: {
    fontSize: 15,
    color: '#334155',
    fontWeight: '500',
    flex: 1,
  },
  separator: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginHorizontal: 20,
  },
  emptyModalState: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyModalText: {
    fontSize: 15,
    color: '#94A3B8',
  },
});

export default AddCertification;