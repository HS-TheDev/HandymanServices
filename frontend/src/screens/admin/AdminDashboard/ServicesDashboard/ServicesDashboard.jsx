import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, StatusBar } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export default function ServicesDashboard({ navigation }) {

  const handleClick = (option) => {
    if (option === 'Services') {
      console.log('Navigating to Services');
      navigation.navigate('AllServices');
    } else if (option === 'Pricing') {
      console.log('Navigating to Pricing');
      navigation.navigate('PricingPlans');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#4ECAEF" barStyle="light-content" />
      
      {/* Header with Gradient */}
      <LinearGradient
        colors={['#4ECAEF', '#0096FF']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.headerContainer}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <MaterialCommunityIcons name="arrow-left" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Our Services</Text>
        <View style={styles.headerSpacer} />
      </LinearGradient>

      {/* Content */}
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Text style={styles.mainTitle}>Manage Your Services</Text>
          <Text style={styles.subtitle}>Choose an option to continue</Text>

          {/* Show Services Card */}
          <TouchableOpacity 
            style={styles.card}
            onPress={() => handleClick('Services')}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={['#4ECAEF', '#0096FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.cardGradient}>
              <View style={styles.cardContent}>
                <View style={styles.iconContainer}>
                  <MaterialCommunityIcons name="wrench" size={32} color="#FFFFFF" />
                </View>
                <Text style={styles.cardTitle}>Show Services</Text>
                <View style={styles.arrowContainer}>
                  <MaterialCommunityIcons name="chevron-right" size={28} color="#FFFFFF" />
                </View>
              </View>
            </LinearGradient>
            <View style={styles.cardFooter}>
              <MaterialCommunityIcons name="information-outline" size={20} color="#666666" />
              <Text style={styles.cardDescription}>View and manage all available services</Text>
            </View>
          </TouchableOpacity>

          {/* Set Pricing Card */}
          <TouchableOpacity 
            style={styles.card}
            onPress={() => handleClick('Pricing')}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={['#4ECAEF', '#0096FF']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.cardGradient}>
              <View style={styles.cardContent}>
                <View style={styles.iconContainer}>
                  <MaterialCommunityIcons name="currency-usd" size={32} color="#FFFFFF" />
                </View>
                <Text style={styles.cardTitle}>Set Pricing</Text>
                <View style={styles.arrowContainer}>
                  <MaterialCommunityIcons name="chevron-right" size={28} color="#FFFFFF" />
                </View>
              </View>
            </LinearGradient>
            <View style={styles.cardFooter}>
              <MaterialCommunityIcons name="information-outline" size={20} color="#666666" />
              <Text style={styles.cardDescription}>Define or update service prices</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  headerContainer: {
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    padding: 4,
    width: 40,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  headerSpacer: {
    width: 40,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    padding: 20,
    paddingTop: 30,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#2D2D2D',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 16,
    color: '#999999',
    textAlign: 'center',
    marginBottom: 40,
    fontWeight: '400',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    overflow: 'hidden',
  },
  cardGradient: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingVertical: 24,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  arrowContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingLeft: 20,
    backgroundColor: '#FFFFFF',
  },
  cardDescription: {
    fontSize: 15,
    color: '#666666',
    marginLeft: 8,
    flex: 1,
    lineHeight: 20,
  },
});