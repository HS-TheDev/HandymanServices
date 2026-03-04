import axios from 'axios';
import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { BASE_URL } from '../../config/apiconfig';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SetPriceModal = ({ 
  visible, 
  onClose, 
  onSave, 
  subServiceName,
  AveragePrice,
  maxPrice,
  currentPrice,
  //subServiceId
}) => {

   // console.log("Sub Service Id on Price Modal:",subServiceId);

  const [slideAnim] = useState(new Animated.Value(0));
  const [price, setPrice] = useState('');

  useEffect(() => {
    if (visible) {
      setPrice(currentPrice ? String(currentPrice) : '');
      Animated.spring(slideAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 50,
        friction: 8,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const handleSave = async () => {
    const numPrice = parseFloat(price);
    if (!price || isNaN(numPrice) || numPrice < AveragePrice || numPrice > maxPrice) {
      alert(`Please enter a valid price between Rs ${AveragePrice} and Rs ${maxPrice}`);
      return;
    }
    onSave(numPrice);
    setPrice('');
    const userid=await AsyncStorage.getItem('userId');
    // const payload=[
    //     userId= userid,
    //     subId=

    // ]
    // console.log("Data before sending:",userid,subServiceId,numPrice)
    // const res=await axios.put(`${BASE_URL}/HandymanPrice/UpdatePrice`,{
    //     userId:userid,
    //     subId:subServiceId,
    //     newPrice:numPrice
    // });
    // console.log("Response of Update Price API",res.data);
  };

  const handleCancel = () => {
    setPrice('');
    onClose();
  };

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [600, 0],
  });

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={handleCancel}>
      <TouchableWithoutFeedback onPress={handleCancel}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <Animated.View 
              style={[
                styles.modalContainer,
                { transform: [{ translateY }] }
              ]}>
              {/* Handle Bar */}
              <View style={styles.handleBar} />

              {/* Title */}
              <Text style={styles.title}>Set Your Price</Text>
              
              {/* Subservice Name */}
              <Text style={styles.subServiceName}>{subServiceName}</Text>

              {/* Price Range */}
              <View style={styles.priceRangeContainer}>
                <View style={styles.priceBox}>
                  <Text style={styles.priceLabel}>Average Price</Text>
                  <Text style={styles.priceValue}>Rs {AveragePrice}</Text>
                </View>
                <View style={styles.priceBox}>
                  <Text style={styles.priceLabel}>Max Price</Text>
                  <Text style={styles.priceValue}>Rs {maxPrice}</Text>
                </View>
              </View>

              {/* Price Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.currencySymbol}>Rs</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your price"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  value={price}
                  onChangeText={setPrice}
                  autoFocus
                />
              </View>

              {/* Buttons */}
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={handleCancel}
                  activeOpacity={0.8}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSave}
                  activeOpacity={0.8}>
                  <Text style={styles.saveText}>Save</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: wp(5),
    paddingBottom: hp(4),
    paddingTop: hp(2),
    minHeight: hp(45),
  },
  handleBar: {
    width: wp(12),
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: hp(2),
  },
  title: {
    fontSize: wp(5.5),
    fontWeight: '700',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: hp(1),
  },
  subServiceName: {
    fontSize: wp(4.2),
    fontWeight: '500',
    color: '#27B0F7',
    textAlign: 'center',
    marginBottom: hp(3),
  },
  priceRangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: hp(3),
    gap: wp(3),
  },
  priceBox: {
    flex: 1,
    backgroundColor: '#E0F2FE',
    borderRadius: 12,
    paddingVertical: hp(2),
    paddingHorizontal: wp(3),
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: wp(3.2),
    color: '#64748B',
    marginBottom: hp(0.5),
  },
  priceValue: {
    fontSize: wp(4.5),
    fontWeight: '700',
    color: '#27B0F7',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.8),
    marginBottom: hp(3),
  },
  currencySymbol: {
    fontSize: wp(4.5),
    fontWeight: '600',
    color: '#64748B',
    marginRight: wp(2),
  },
  input: {
    flex: 1,
    fontSize: wp(4.2),
    color: '#1E293B',
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: wp(3),
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingVertical: hp(1.8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: wp(4),
    fontWeight: '600',
    color: '#64748B',
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#27B0F7',
    borderRadius: 12,
    paddingVertical: hp(1.8),
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#27B0F7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  saveText: {
    fontSize: wp(4),
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default SetPriceModal;