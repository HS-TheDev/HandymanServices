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
import{useNavigation} from '@react-navigation/native';

export default function AddServiceForm() {
  const [serviceName, setServiceName] = useState('');
  const [serviceImage, setServiceImage] = useState(null);
  const navigation=useNavigation();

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
          setServiceImage(asset);
        }
      }
    });
  };

  const handleSubmit = async () => {
    if (!serviceName || !serviceImage) {
      Alert.alert('Error', 'Please enter service name and select an image.');
      return;
    }

    try {
      const role = await AsyncStorage.getItem('userRole') || 'admin'  ;
      if (!role) {
        Alert.alert('Error', 'User role not found.');
        return;
      }

      const formData = new FormData();
      formData.append('serviceName', serviceName);
      formData.append('serviceImage', {
        uri: serviceImage.uri,
        type: serviceImage.type || 'image/jpeg', // fallback if type is missing
        name: serviceImage.fileName || 'upload.jpg',
      });

      const response = await axios.post(
        `${BASE_URL}/ServiceApi/PostService/${role}`,
        formData,
        {
          headers: {
            Accept: 'application/json',
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      console.log('Service added successfully:', response.data);
      Alert.alert('Success', 'Service added successfully!');
      navigation.navigate('AddSubServiceForm',{serviceId:response.data.serviceId,serviceName:response.data.serviceName} );
      
      setServiceName('');
      setServiceImage(null);
      
    } catch (error) {
      let message = 'Service Add failed';

      if (error.response?.data?.errors) {
        message = error.response.data.errors.join('\n');
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      } else {
        message = error.message || 'Network error';
      }

      Alert.alert('Error', message);
      console.error('Full error:', error.response || error);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>Add Service</Text>
        <Text style={styles.headerSubtitle}>Create a new service category</Text>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Service Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Name"
          placeholderTextColor="#888"
          value={serviceName}
          onChangeText={setServiceName}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Service Image</Text>
        <TouchableOpacity style={styles.imageUploadBox} onPress={pickImage}>
          {serviceImage ? (
            <Image
              source={{ uri: serviceImage.uri }}
              style={styles.previewImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.uploadPlaceholder}>
              <Icon name="file-image-outline" size={35} color="#56c7fb" />
              <Text style={styles.uploadText}>Choose an image file</Text>
              <Text style={styles.uploadHint}>Supports: JPG, PNG (Max 5MB)</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Icon name="plus" size={20} color="#fff" />
        <Text style={styles.submitButtonText}>Add Service</Text>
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
