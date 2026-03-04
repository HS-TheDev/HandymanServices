import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from "../../../config/apiconfig";

const PricingPlans = () => {
  const navigation = useNavigation();
  
  const [priceTiers, setPriceTiers] = useState([]);
  const [instituteTierBoosts, setInstituteTierBoosts] = useState([]);
  const [gradeBoosts, setGradeBoosts] = useState([]);
  const [courseLevelBoosts, setCourseLevelBoosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchBoostConfiguration();
  }, []);

  const fetchBoostConfiguration = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/AdminSubService/GetBoostConfiguration`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) throw new Error('Failed to fetch boost configuration');

      const data = await response.json();
      
      // Map API response
      const mappedPriceTiers = (data.ExpTiers || []).map(t => ({
        tier_id: t.Exptier_id,
        tier_name: t.tier_name,
        min_years: t.min_years,
        max_years: t.max_years,
        percentage: String(t.percentage || 0)
      }));
      
      const mappedInstituteBoosts = (data.instituteTierBoosts || []).map(b => ({
        ...b,
        boost_percentage: String(b.boost_percentage || 0)
      }));

      const mappedGradeBoosts = (data.gradeBoosts || []).map(b => ({
        ...b,
        boost_percentage: String(b.boost_percentage || 0)
      }));

      const mappedCourseBoosts = (data.courseLevelBoosts || []).map(b => ({
        ...b,
        boost_percentage: String(b.boost_percentage || 0)
      }));

      setPriceTiers(mappedPriceTiers);
      setInstituteTierBoosts(mappedInstituteBoosts);
      setGradeBoosts(mappedGradeBoosts);
      setCourseLevelBoosts(mappedCourseBoosts);
      
    } catch (error) {
      console.error('Error fetching boost configuration:', error);
      Alert.alert('Error', 'Failed to load boost configuration');
    } finally {
      setLoading(false);
    }
  };

  const handlePercentageChange = (category, id, value) => {
    const numericValue = value.replace(/[^0-9.]/g, '');
    let finalValue = numericValue;
    if (parseFloat(numericValue) > 100) {
      finalValue = "100";
    }

    switch (category) {
      case 'experience':
        setPriceTiers(prev => prev.map(t =>
          t.tier_id === id ? { ...t, percentage: finalValue } : t
        ));
        break;
      case 'institute':
        setInstituteTierBoosts(prev => prev.map(b =>
          b.institute_tier_id === id ? { ...b, boost_percentage: finalValue } : b
        ));
        break;
      case 'grade':
        setGradeBoosts(prev => prev.map(b =>
          b.grade_boost_id === id ? { ...b, boost_percentage: finalValue } : b
        ));
        break;
      case 'course':
        setCourseLevelBoosts(prev => prev.map(b =>
          b.course_level_id === id ? { ...b, boost_percentage: finalValue } : b
        ));
        break;
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        ExperienceTiers: priceTiers.map(t => ({
          Exptier_id: t.tier_id,
          tier_name: t.tier_name,
          boost_percentage: parseFloat(t.percentage) || 0
        })),
        InstituteTierBoosts: instituteTierBoosts.map(b => ({
          institute_tier_id: b.institute_tier_id,
          tier_name: b.tier_name,
          boost_percentage: parseFloat(b.boost_percentage) || 0
        })),
        GradeBoosts: gradeBoosts.map(g => ({
          grade_boost_id: g.grade_boost_id,
          grade: g.grade,
          boost_percentage: parseFloat(g.boost_percentage) || 0
        })),
        CourseLevelBoosts: courseLevelBoosts.map(c => ({
          course_level_id: c.course_level_id,
          course_level: c.course_level,
          boost_percentage: parseFloat(c.boost_percentage) || 0
        }))
      };

      const response = await fetch(`${BASE_URL}/AdminSubService/UpdateBoostConfiguration`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.message || 'Failed to save boost configuration');
      }
      
      if (result.success) {
        Alert.alert('Success', result.message || 'All settings saved successfully!');
      } else {
        throw new Error(result.message || 'Failed to save settings');
      }
      
    } catch (error) {
      console.error('Error saving boost configuration:', error);
      Alert.alert('Error', error.message || 'Failed to save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const renderPercentageInput = (value, onChangeText) => (
    <View style={styles.inputContainer}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType="numeric"
        placeholder="0"
        placeholderTextColor="#999"
        maxLength={5}
      />
      <Text style={styles.percentSymbol}>%</Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Price Boost Configuration</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#5DADE2" />
          <Text style={styles.loadingText}>Loading boost configuration...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Price Boost Configuration</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Experience Based Boosts */}
        <View style={styles.sectionHeader}>
          <View style={[styles.iconCircle, { backgroundColor: '#FFF3E0' }]}>
            <MaterialCommunityIcons name="briefcase" size={24} color="#FF9800" />
          </View>
          <View style={styles.sectionTitleContainer}>
            <Text style={styles.sectionTitle}>Experience-Based Price Boosts</Text>
            <Text style={styles.sectionSubtitle}>Price increases based on years of experience</Text>
          </View>
        </View>

        <View style={styles.card}>
          {priceTiers.length === 0 ? (
            <Text style={styles.emptyText}>No experience tiers found</Text>
          ) : (
            priceTiers.map((tier, idx) => (
              <View 
                key={tier.tier_id} 
                style={[styles.row, idx === priceTiers.length - 1 && styles.lastRow]}
              >
                <View style={styles.labelContainer}>
                  <Text style={styles.label}>{tier.tier_name}</Text>
                  <Text style={styles.description}>
                    {tier.min_years} - {tier.max_years ?? '∞'} years
                  </Text>
                </View>
                {renderPercentageInput(
                  tier.percentage,
                  (val) => handlePercentageChange('experience', tier.tier_id, val)
                )}
              </View>
            ))
          )}
        </View>

        {/* Institute Tier Boosts */}
        <View style={styles.sectionHeader}>
          <View style={[styles.iconCircle, { backgroundColor: '#E3F2FD' }]}>
            <MaterialCommunityIcons name="school" size={24} color="#2196F3" />
          </View>
          <View style={styles.sectionTitleContainer}>
            <Text style={styles.sectionTitle}>Institute Tier Boosts</Text>
            <Text style={styles.sectionSubtitle}>Price boosts based on institute reputation</Text>
          </View>
        </View>

        <View style={styles.card}>
          {instituteTierBoosts.length === 0 ? (
            <Text style={styles.emptyText}>No institute tier boosts found</Text>
          ) : (
            instituteTierBoosts.map((boost, idx) => (
              <View 
                key={boost.institute_tier_id} 
                style={[styles.row, idx === instituteTierBoosts.length - 1 && styles.lastRow]}
              >
                <View style={styles.labelContainer}>
                  <Text style={styles.label}>{boost.tier_name}</Text>
                  <Text style={styles.description}>Institute tier</Text>
                </View>
                {renderPercentageInput(
                  boost.boost_percentage,
                  (val) => handlePercentageChange('institute', boost.institute_tier_id, val)
                )}
              </View>
            ))
          )}
        </View>

        {/* Grade Boosts */}
        <View style={styles.sectionHeader}>
          <View style={[styles.iconCircle, { backgroundColor: '#F3E5F5' }]}>
            <MaterialCommunityIcons name="star" size={24} color="#9C27B0" />
          </View>
          <View style={styles.sectionTitleContainer}>
            <Text style={styles.sectionTitle}>Grade Boosts</Text>
            <Text style={styles.sectionSubtitle}>Price increases based on academic performance</Text>
          </View>
        </View>

        <View style={styles.card}>
          {gradeBoosts.length === 0 ? (
            <Text style={styles.emptyText}>No grade boosts found</Text>
          ) : (
            gradeBoosts.map((boost, idx) => (
              <View 
                key={boost.grade_boost_id} 
                style={[styles.row, idx === gradeBoosts.length - 1 && styles.lastRow]}
              >
                <View style={styles.labelContainer}>
                  <Text style={styles.label}>Grade {boost.grade}</Text>
                  <Text style={styles.description}>Academic grade</Text>
                </View>
                {renderPercentageInput(
                  boost.boost_percentage,
                  (val) => handlePercentageChange('grade', boost.grade_boost_id, val)
                )}
              </View>
            ))
          )}
        </View>

        {/* Course Level Boosts */}
        <View style={styles.sectionHeader}>
          <View style={[styles.iconCircle, { backgroundColor: '#E8F5E9' }]}>
            <MaterialCommunityIcons name="book-open-page-variant" size={24} color="#4CAF50" />
          </View>
          <View style={styles.sectionTitleContainer}>
            <Text style={styles.sectionTitle}>Course Level Boosts</Text>
            <Text style={styles.sectionSubtitle}>Price boosts based on course complexity</Text>
          </View>
        </View>

        <View style={styles.card}>
          {courseLevelBoosts.length === 0 ? (
            <Text style={styles.emptyText}>No course level boosts found</Text>
          ) : (
            courseLevelBoosts.map((boost, idx) => (
              <View 
                key={boost.course_level_id} 
                style={[styles.row, idx === courseLevelBoosts.length - 1 && styles.lastRow]}
              >
                <View style={styles.labelContainer}>
                  <Text style={styles.label}>{boost.course_level} Course</Text>
                  <Text style={styles.description}>Course difficulty level</Text>
                </View>
                {renderPercentageInput(
                  boost.boost_percentage,
                  (val) => handlePercentageChange('course', boost.course_level_id, val)
                )}
              </View>
            ))
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.saveButton, saving && styles.saveButtonDisabled]} 
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.saveButtonText}>Save All Changes</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8EAF6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#5DADE2',
    paddingHorizontal: 16,
    paddingVertical: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 12,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  sectionTitleContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  card: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  labelContainer: {
    flex: 1,
    marginRight: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 2,
  },
  description: {
    fontSize: 13,
    color: '#666',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1.5,
    borderColor: '#DDD',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
    minWidth: 90,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    textAlign: 'right',
    paddingVertical: 0,
  },
  percentSymbol: {
    fontSize: 16,
    color: '#666',
    marginLeft: 4,
  },
  footer: {
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  saveButton: {
    backgroundColor: '#5DADE2',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
});

export default PricingPlans;