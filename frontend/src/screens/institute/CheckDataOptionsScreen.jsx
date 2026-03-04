import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  StatusBar,
  ScrollView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';

export default function CheckDataOptionsScreen() {
  const navigation = useNavigation();

  // Animations
  const headerAnim = useRef(new Animated.Value(0)).current;
  const card1Anim = useRef(new Animated.Value(0)).current;
  const card2Anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(200, [
      Animated.timing(headerAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(card1Anim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.timing(card2Anim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0096FF" />

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ---------------- HEADER ---------------- */}
        <LinearGradient
          colors={['#4ECAEF', '#0096FF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          {/* Back Button */}
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Icon name="chevron-left" size={28} color="white" />
          </TouchableOpacity>

          <Animated.View
            style={{
              opacity: headerAnim,
              transform: [
                {
                  translateY: headerAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-20, 0],
                  }),
                },
              ],
            }}
          >
            <Text style={styles.headerTitle}>Institute Data</Text>
            <Text style={styles.headerSubtitle}>
              Manage students and check requests
            </Text>
          </Animated.View>
        </LinearGradient>
        {/* ---------------- END HEADER ---------------- */}

        {/* Action Cards Container */}
        <View style={styles.cardsWrapper}>
          {/* Students Card */}
          <Animated.View
            style={{
              opacity: card1Anim,
              transform: [
                {
                  scale: card1Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.9, 1],
                  }),
                },
                {
                  translateY: card1Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            }}
          >
            <TouchableOpacity
              style={styles.dataCard}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('RegisteredStudentsScreen')}
            >
              <LinearGradient
                colors={['#0096FF', '#0071C5']}
                
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardGradient}
              >
                <View style={styles.cardIconWrapper}>
                  <View style={styles.cardIconContainer}>
                    <Icon name="users" size={32} color="#00B4DB" />
                  </View>
                </View>
                
                <View style={styles.cardTextContainer}>
                  <Text style={styles.cardTitle}>Students</Text>
                  <Text style={styles.cardSubtitle}>
                    View and manage all student records
                  </Text>
                </View>

                <View style={styles.cardArrowWrapper}>
                  <View style={styles.cardArrowContainer}>
                    <Icon name="chevron-right" size={24} color="#00B4DB" />
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Check Request Card */}
          <Animated.View
            style={{
              opacity: card2Anim,
              transform: [
                {
                  scale: card2Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.9, 1],
                  }),
                },
                {
                  translateY: card2Anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            }}
          >
            <TouchableOpacity
              style={styles.dataCard}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('CheckRequest')}
            >
              <LinearGradient
                colors={['#0096FF', '#0071C5']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cardGradient}
              >
                <View style={styles.cardIconWrapper}>
                  <View style={styles.cardIconContainer}>
                    <Icon name="clipboard" size={32} color="#0071C5" />
                  </View>
                </View>
                
                <View style={styles.cardTextContainer}>
                  <Text style={styles.cardTitle}>Check Request</Text>
                  <Text style={styles.cardSubtitle}>
                    Review and manage institute requests
                  </Text>
                </View>

                <View style={styles.cardArrowWrapper}>
                  <View style={styles.cardArrowContainer}>
                    <Icon name="chevron-right" size={24} color="#0071C5" />
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
}

// --------------------- STYLES -----------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F6FBFF',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 50,
    paddingBottom: 120,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    position: 'relative',
  },

  backBtn: {
    position: 'absolute',
    left: 20,
    top: 50,
    zIndex: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    //marginBottom: 8,
    marginTop: 70,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },

  cardsWrapper: {
    paddingHorizontal: 24,
    marginTop: -60,
    gap: 20,
  },

  dataCard: {
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#0096FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },

  cardGradient: {
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 140,
  },

  cardIconWrapper: {
    marginRight: 18,
  },

  cardIconContainer: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },

  cardTextContainer: {
    flex: 1,
  },

  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#F6FBFF',
    marginBottom: 6,
  },

  cardSubtitle: {
    fontSize: 14,
    color: '#F6FBFF',
    lineHeight: 20,
  },

  cardArrowWrapper: {
    marginLeft: 12,
  },

  cardArrowContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  bottomSpacing: {
    height: 40,
  },
});