import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Switch,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function CustomerProfileOptions({ navigation }) {
  const [switchToHandyman, setSwitchToHandyman] = useState(false);
  const [logoutSwitch, setLogoutSwitch] = useState(false);

  const handleEditProfile = () => {
    navigation.navigate('EditProfileScreen'); 
  };

  const handleSwitchToHandyman = (value) => {
    setSwitchToHandyman(value);
    if (value) {
      navigation.navigate('HandymanHomeScreen');
    }
  };

  const handleLogout = (value) => {
    setLogoutSwitch(value);
    if (value) {
      navigation.navigate('LoginScreen');
    }
  };

  return (
    <View style={styles.container}>
      {/* ---------- EDIT PROFILE ---------- */}
      <TouchableOpacity style={styles.row} onPress={handleEditProfile}>
        <View style={styles.leftRow}>
          <Icon name="account-edit" size={22} color="#3C3C3C" />
          <Text style={styles.label}>Edit Profile</Text>
        </View>
        <Icon name="chevron-right" size={25} color="#3C3C3C" />
      </TouchableOpacity>

      <View style={styles.divider} />

      {/* ---------- SWITCH TO HANDYMAN ---------- */}
      <View style={styles.row}>
        <View style={styles.leftRow}>
            <Icon name="human-handsup" size={22} color="#3C3C3C" />
            <Text style={styles.label}>Switch to Handyman</Text>
        </View>

        <TouchableOpacity onPress={handleSwitchToHandyman}>
            <Icon name="autorenew" size={26} color="#2196F3" />
        </TouchableOpacity>
        </View>

      <View style={styles.divider} />

      {/* ---------- LOGOUT ---------- */}
      <View style={styles.row}>
        <View style={styles.leftRow}>
          <Icon name="logout" size={22} color="#3C3C3C" />
          <Text style={styles.label}>Logout</Text>
        </View>

        <Switch
          value={logoutSwitch}
          onValueChange={handleLogout}
          thumbColor={logoutSwitch ? '#FF5252' : '#efefef'}
          trackColor={{ true: '#2196F3', false: '#cfcfcf' }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 25,
    paddingVertical: 20,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
  },

  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  label: {
    marginLeft: 15,
    fontSize: 16,
    color: '#3C3C3C',
    fontWeight: '500',
  },

  divider: {
    borderBottomColor: '#DCDCDC',
    borderBottomWidth: 1,
    marginVertical: 5,
  },
});
