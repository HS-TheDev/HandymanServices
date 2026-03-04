// // InstituteNavbar.jsx
// import React, { useEffect, useState, useRef } from 'react';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
//   StatusBar,
//   KeyboardAvoidingView,
//   Platform,
//   BackHandler,
//   ToastAndroid,
// } from 'react-native';
// import { SvgXml } from 'react-native-svg';
// import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// // Screens
// import InstituteDashbaord from './InstituteDashboard';
// import InstituteProfile from './InstituteProfile';

// // SVG Icons
// const homeIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9.5L12 4l9 5.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>`;
// const profileIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;

// export default function InstituteNavbar({ navigation, route }) {
//   const [activeTab, setActiveTab] = useState(route.params?.activeTab || 'Home');
//   const backPressCount = useRef(0);

//   // Double Back Press to exit
//   useEffect(() => {
//     const backAction = () => {
//       if (backPressCount.current === 0) {
//         backPressCount.current = 1;
//         ToastAndroid.show("Press back again to exit", ToastAndroid.SHORT);
//         setTimeout(() => (backPressCount.current = 0), 2000);
//         return true;
//       } else {
//         BackHandler.exitApp();
//         return true;
//       }
//     };
//     const handler = BackHandler.addEventListener("hardwareBackPress", backAction);
//     return () => handler.remove();
//   }, []);

//   useEffect(() => {
//     if (route.params?.activeTab) setActiveTab(route.params.activeTab);
//   }, [route.params?.activeTab]);

//   return (
//     <KeyboardAvoidingView
//       style={styles.container}
//       behavior={Platform.OS === "ios" ? "padding" : undefined}
//     >
//       <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />

//       {/* Header */}
//       {/* <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()}>
//           <Icon name="arrow-left" size={26} color="#FFF" />
//         </TouchableOpacity>

//         <Text style={styles.headerTitle}>Your Dashboard</Text>

//         <View style={{ width: 26 }} /> 
//       </View> */}

//       {/* Dynamic Screen */}
//       <View style={styles.contentContainer}>
//         {activeTab === 'Home' && <InstituteDashbaord />}
//         {activeTab === 'Profile' && <InstituteProfile />}
//       </View>

//       {/* Bottom Navigation */}
//       <View style={styles.bottomNav}>
//         {/* Home */}
//         <TouchableOpacity
//           style={[styles.navItem, activeTab === 'Home' && styles.navItemActive]}
//           onPress={() => setActiveTab('Home')}
//         >
//           <SvgXml xml={homeIcon} width={24} height={24} />
//           {activeTab === 'Home' && <Text style={styles.navText}>Home</Text>}
//         </TouchableOpacity>

//         {/* Profile */}
//         <TouchableOpacity
//           style={[styles.navItem, activeTab === 'Profile' && styles.navItemActive]}
//           onPress={() => setActiveTab('Profile')}
//         >
//           <SvgXml xml={profileIcon} width={24} height={24} />
//           {activeTab === 'Profile' && <Text style={styles.navText}>Profile</Text>}
//         </TouchableOpacity>
//       </View>
//     </KeyboardAvoidingView>
//   );
// }

// // ===================================================================
// // STYLES
// // ===================================================================
// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#F5FBFF' },

//   header: {
//     backgroundColor: '#4ECAEF',
//     paddingVertical: 18,
//     paddingHorizontal: 15,
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     elevation: 4,
//   },
//   headerTitle: {
//     color: '#FFF',
//     fontSize: 20,
//     fontWeight: '700',
//   },

//   contentContainer: { flex: 1 },

//   bottomNav: {
//     flexDirection: 'row',
//     backgroundColor: '#00A3E0',
//     paddingVertical: 10,
//     paddingHorizontal: 30,
//     justifyContent: 'space-around',
//     alignItems: 'center',
//     borderTopLeftRadius: 25,
//     borderTopRightRadius: 25,
//     elevation: 15,
//     shadowColor: '#000',
//   },

//   navItem: {
//     alignItems: 'center',
//     justifyContent: 'center',
//     paddingVertical: 8,
//     paddingHorizontal: 20,
//   },

//   navItemActive: {
//     backgroundColor: '#E8F4F8',
//     borderRadius: 20,
//     flexDirection: 'row',
//     paddingHorizontal: 30,
//   },

//   navText: {
//     color: '#0f0f0f',
//     fontSize: 15,
//     fontWeight: '700',
//     marginLeft: 8,
//   },
// });
// InstituteNavbar.jsx
import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  BackHandler,
  ToastAndroid,
} from 'react-native';

// Screens
import InstituteDashboard from './InstituteDashboard';

export default function InstituteNavbar({ navigation, route }) {
  const backPressCount = useRef(0);

  // Double Back Press to exit
  useEffect(() => {
    const backAction = () => {
      if (backPressCount.current === 0) {
        backPressCount.current = 1;
        ToastAndroid.show("Press back again to exit", ToastAndroid.SHORT);
        setTimeout(() => (backPressCount.current = 0), 2000);
        return true;
      } else {
        BackHandler.exitApp();
        return true;
      }
    };
    const handler = BackHandler.addEventListener("hardwareBackPress", backAction);
    return () => handler.remove();
  }, []);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="light-content" backgroundColor="#4ECAEF" />

      {/* Dashboard Screen - Full Screen */}
      <View style={styles.contentContainer}>
        <InstituteDashboard />
      </View>
    </KeyboardAvoidingView>
  );
}

// ===================================================================
// STYLES
// ===================================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5FBFF' },
  contentContainer: { flex: 1 },
});
