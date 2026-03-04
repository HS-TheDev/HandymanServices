import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import  MaterialCommunityIcons  from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
export  default function TrainingDashboard (){
  const navigation = useNavigation();
  const sessions = [
    {
      id: 1,
      title: "Plumbing Basics Training",
      trainer: "John Smith",
      date: "2025-12-20",
      time: "10:00 AM - 12:00 PM",
      status: "ongoing",
      participants: 15,
      location: "Training Center A"
    },
    {
      id: 2,
      title: "Electrical Safety Course",
      trainer: "Sarah Johnson",
      date: "2025-12-18",
      time: "2:00 PM - 4:00 PM",
      status: "completed",
      participants: 20,
      location: "Training Center B"
    },
    {
      id: 3,
      title: "Carpentry Advanced",
      trainer: "Mike Wilson",
      date: "2025-12-22",
      time: "9:00 AM - 11:00 AM",
      status: "ongoing",
      participants: 12,
      location: "Workshop C"
    },
    {
      id: 4,
      title: "HVAC Maintenance",
      trainer: "Emily Davis",
      date: "2025-12-15",
      time: "1:00 PM - 3:00 PM",
      status: "completed",
      participants: 18,
      location: "Training Center A"
    },
  ];

  const ongoingCount = sessions.filter(s => s.status === 'ongoing').length;
  const completedCount = sessions.filter(s => s.status === 'completed').length;
  const totalParticipants = sessions.reduce((acc, s) => acc + s.participants, 0);

  const handleViewSessions = () => {
    console.log('Navigate to View Sessions');
     navigation.navigate('ViewSessions');
  };

  const handleCreateSession = () => {
    console.log('Navigate to Create Session');
     navigation.navigate('NeedTraining');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.iconContainer}>
            <MaterialIcons name="event" size={32} color="#fff" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Training Management</Text>
            <Text style={styles.headerSubtitle}>Schedule & View Training Sessions</Text>
          </View>
          <View style={styles.sparkleContainer}>
            <MaterialCommunityIcons name="shimmer" size={24} color="#fbbf24" />
          </View>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, styles.statCardBlue]}>
          <Text style={[styles.statNumber, {color: '#2563eb'}]}>{ongoingCount}</Text>
          <Text style={styles.statLabel}>Ongoing</Text>
        </View>
        <View style={[styles.statCard, styles.statCardAmber]}>
          <Text style={[styles.statNumber, {color: '#d97706'}]}>{completedCount}</Text>
          <Text style={styles.statLabel}>Completed</Text>
        </View>
        <View style={[styles.statCard, styles.statCardPurple]}>
          <Text style={[styles.statNumber, {color: '#9333ea'}]}>{totalParticipants}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
      </View>

      {/* Action Cards */}
      <View style={styles.cardsContainer}>
        {/* View Sessions Card */}
        <TouchableOpacity 
          style={styles.actionCard}
          onPress={handleViewSessions}
          activeOpacity={0.8}
        >
          <View style={styles.cardTopBorder} />
          <View style={styles.cardContent}>
            <View style={styles.cardHeader}>
              <View style={[styles.cardIcon, styles.cardIconBlue]}>
                <MaterialIcons name="history" size={32} color="#fff" />
              </View>
              <View style={styles.cardBadge}>
                <Text style={styles.cardBadgeText}>VIEW</Text>
              </View>
            </View>

            <Text style={styles.cardTitle}>View Training</Text>
            <Text style={styles.cardDescription}>
              Browse ongoing and past training sessions. Monitor session details, participants, and training progress.
            </Text>

            <View style={[styles.cardButton, styles.cardButtonBlue]}>
              <MaterialIcons name="visibility" size={18} color="#fff" style={{marginRight: 8}} />
              <Text style={styles.cardButtonText}>View All Training Sessions</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Create Session Card */}
        <TouchableOpacity 
          style={styles.actionCard}
          onPress={handleCreateSession}
          activeOpacity={0.8}
        >
          <View style={[styles.cardTopBorder, styles.cardTopBorderGreen]} />
          <View style={styles.cardContent}>
            <View style={styles.cardHeader}>
              <View style={[styles.cardIcon, styles.cardIconGreen]}>
                <MaterialIcons name="add-circle" size={32} color="#fff" />
              </View>
              <View style={[styles.cardBadge, styles.cardBadgeGreen]}>
                <Text style={[styles.cardBadgeText, styles.cardBadgeTextGreen]}>CREATE</Text>
              </View>
            </View>

            <Text style={styles.cardTitle}>Create Training</Text>
            <Text style={styles.cardDescription}>
              Schedule a new training session. Set up trainers and manage participant capacity.
            </Text>

            <View style={[styles.cardButton, styles.cardButtonGreen]}>
              <MaterialIcons name="add" size={18} color="#fff" style={{marginRight: 8}} />
              <Text style={styles.cardButtonText}>Create New Session</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  contentContainer: {
    padding: 20,
    paddingTop: 40,
  },
  header: {
    marginBottom: 32,
    paddingBottom: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#e0f2fe',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  headerText: {
    marginHorizontal: 16,
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0ea5e9',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  sparkleContainer: {
    marginLeft: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statCardBlue: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  statCardAmber: {
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  statCardPurple: {
    backgroundColor: '#faf5ff',
    borderWidth: 1,
    borderColor: '#e9d5ff',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '600',
  },
  cardsContainer: {
    gap: 24,
  },
  actionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 24,
  },
  cardTopBorder: {
    height: 4,
    backgroundColor: '#3b82f6',
  },
  cardTopBorderGreen: {
    backgroundColor: '#10b981',
  },
  cardContent: {
    padding: 24,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  cardIcon: {
    width: 64,
    height: 64,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  cardIconBlue: {
    backgroundColor: '#3b82f6',
  },
  cardIconGreen: {
    backgroundColor: '#10b981',
  },
  cardBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#dbeafe',
    borderWidth: 2,
    borderColor: '#bfdbfe',
  },
  cardBadgeGreen: {
    backgroundColor: '#d1fae5',
    borderColor: '#a7f3d0',
  },
  cardBadgeText: {
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  cardBadgeTextGreen: {
    color: '#047857',
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
  },
  cardDescription: {
    fontSize: 15,
    color: '#64748b',
    lineHeight: 22,
    marginBottom: 24,
  },
  cardButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  cardButtonBlue: {
    backgroundColor: '#3b82f6',
  },
  cardButtonGreen: {
    backgroundColor: '#10b981',
  },
  cardButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

