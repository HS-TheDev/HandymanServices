import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons  from 'react-native-vector-icons/MaterialCommunityIcons';

export default function HandymanCertificateOptions({ navigation }) {

  const handleClick = (option) => {
    if (option === 'AddCertificate') {
      console.log('Navigating to Add Certificate');
      navigation.navigate('AddCertifications');
    } else if (option === 'ViewCertifications') {
      console.log('Navigating to View Certificate');
       navigation.navigate('ViewCertifications');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>

       <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <MaterialCommunityIcons name="arrow-left" size={28} color="#0d0d0d" />
        {/* <Text style={styles.backLabel}>Back</Text> */}
      </TouchableOpacity>
      {/* Replace this image path */}
      {/* <Icon name="return" size={100} color="#2F80ED" /> */}
      <Image
        source={require('../../../../assets/images/handymanlogo.png')}
        style={styles.image}
        resizeMode="contain"
      />

      {/* Pricing Plans Button */}
      <TouchableOpacity onPress={() => handleClick('ViewCertifications')} activeOpacity={0.85}>
        <LinearGradient
          colors={['#8E2DE2', '#4A00E0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientButton}
        >
          <Text style={styles.buttonText}>View Certifications</Text>
        </LinearGradient>
      </TouchableOpacity>

      
      {/* Our Services Button */}
      <TouchableOpacity onPress={() => handleClick('AddCertificate')} activeOpacity={0.85}>
        <LinearGradient
          colors={['#56CCF2', '#2F80ED']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientButton}
        >
          <Text style={styles.buttonText}>Add Certification</Text>
        </LinearGradient>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#EAF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  image: {
    width: 300,
    height: 300,
    marginBottom: 30,
  },
  gradientButton: {
    width: '80%', // ✅ consistent button width (adjust as needed)
    minWidth: 250, // ✅ keeps it from getting too small on smaller screens
    alignSelf: 'center',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '500',
    letterSpacing: 0.5,
    fontFamily: 'System', // Optional: replace with 'Poppins-SemiBold' or similar
    textAlign: 'center',
  },
   backButton: {
    position: 'absolute',
    top: 40, // adjust for safe area if needed
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  backLabel: {
    color: '#2F80ED',
    fontSize: 18,
    fontWeight: '500',
    marginLeft: 6,
  },
});
