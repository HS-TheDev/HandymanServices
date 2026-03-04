import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Image,
  ScrollView,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchImageLibrary } from 'react-native-image-picker';
import axios from 'axios';
import { BASE_URL } from '../../../../config/apiconfig';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute } from '@react-navigation/native';

export default function AddSubServiceForm() {
  const [subServiceName, setSubServiceName] = useState('');
  const [serviceBasePrice, setBasePrice] = useState('');
  const [subServiceImage, setSubServiceImage] = useState(null);

  //get params from services form
  const root = useRoute();
  const { serviceId, serviceName } = root.params;
  // const serviceNameDisplay = serviceName || 'the selected service';

  const pickImage = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
    };

    launchImageLibrary(options, response => {
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.errorMessage) {
        console.log('ImagePicker Error: ', response.errorMessage);
      } else {
        const asset = response.assets?.[0];
        if (asset?.uri) {
          setSubServiceImage(asset);
        }
      }
    });
  };

  const handleSubmit = async () => {
    if (!subServiceName || !serviceBasePrice || !subServiceImage) {
      Alert.alert('Error', 'Please enter sub service name, base price and select an image.');
      return;
    }

    try {
      const role = (await AsyncStorage.getItem('userRole')) || 'admin';
      if (!role) {
        Alert.alert('Error', 'User role not found.');
        return;
      }

      // Create FormData properly for React Native
      const formData = new FormData();
      
      // Append text fields
      formData.append('subServiceName', subServiceName);
      formData.append('serviceId', String(serviceId));
      formData.append('serviceBasePrice', String(serviceBasePrice));
      
      // Append image - this is the critical part
      const imageUri = subServiceImage.uri;
      const imageType = subServiceImage.type || 'image/jpeg';
      const imageName = subServiceImage.fileName || `${Date.now()}_${subServiceName.replace(/\s+/g, '_')}.jpg`;
      
      formData.append('subServiceImage', {
        uri: imageUri,
        type: imageType,
        name: imageName,
      });

      console.log('FormData details:', {
        subServiceName,
        serviceId: String(serviceId),
        serviceBasePrice: String(serviceBasePrice),
        imageUri,
        imageType,
        imageName,
      });

      const response = await axios.post(
        `${BASE_URL}/SubServiceApi/PostSubService/${role}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Accept': 'application/json',
          },
          transformRequest: (data, headers) => {
            // Return the FormData as-is, don't let axios transform it
            return data;
          },
        }
      );

      console.log('Sub Service added successfully:', response.data);
      Alert.alert('Success', 'Sub Service added successfully!');
      
      // Clear form
      setSubServiceName('');
      setBasePrice('');
      setSubServiceImage(null);
      
    } catch (error) {
      let message = 'Sub Service Add failed';

      if (error.response?.data?.Message) {
        message = error.response.data.Message;
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.response?.data?.errors) {
        message = Array.isArray(error.response.data.errors) 
          ? error.response.data.errors.join('\n')
          : String(error.response.data.errors);
      } else if (error.message) {
        message = error.message;
      }

      Alert.alert('Error', message);
      console.error('Error details:', {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>Add Sub Service</Text>
        <Text style={styles.headerSubtitle}>
        <Icon name="wrench" size={20} color="#fff" />
          Create a new sub service for {serviceName}
        </Text>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Sub Service Name</Text>
        <TextInput
          style={styles.input}
          placeholder="sink leak repair..."
          placeholderTextColor="#888"
          value={subServiceName}
          onChangeText={setSubServiceName}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Base Price</Text>
        <TextInput
          style={styles.input}
          placeholder="0.00"
          placeholderTextColor="#888"
          value={serviceBasePrice}
          onChangeText={setBasePrice}
          keyboardType="decimal-pad"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Sub Service Image</Text>
        <TouchableOpacity style={styles.imageUploadBox} onPress={pickImage}>
          {subServiceImage ? (
            <Image
              source={{ uri: subServiceImage.uri }}
              style={styles.previewImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.uploadPlaceholder}>
              <Icon name="file-image-outline" size={35} color="#56c7fb" />
              <Text style={styles.uploadText}>Choose an image file</Text>
              <Text style={styles.uploadHint}>
                Supports: JPG, PNG (Max 5MB)
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Icon name="plus" size={20} color="#fff" />
        <Text style={styles.submitButtonText}>Add Sub Service</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#EAF6FF',
    padding: 20,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 30,
    backgroundColor: '#56c7fb',
    paddingVertical: 25,
    borderRadius: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#f0faff',
    marginTop: 4,
  },
  inputGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 16,
    color: '#333',
    marginBottom: 6,
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#d0d0d0',
  },
  imageUploadBox: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#d0d0d0',
    height: 130,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadPlaceholder: {
    alignItems: 'center',
  },
  uploadText: {
    color: '#56c7fb',
    fontWeight: '600',
    marginTop: 6,
  },
  uploadHint: {
    color: '#888',
    fontSize: 12,
    marginTop: 2,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  submitButton: {
    backgroundColor: '#f87d09',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 30,
    paddingVertical: 12,
    marginTop: 20,
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 6,
  },
});