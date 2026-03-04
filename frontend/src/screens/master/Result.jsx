import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Dimensions
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../../config/apiconfig';

const { width } = Dimensions.get('window');

const Result = () => {
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statistics, setStatistics] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [masterId, setMasterId] = useState('');

  useEffect(() => {
    loadMasterId();
  }, []);

  const loadMasterId = async () => {
    try {
      const id = await AsyncStorage.getItem('masterId');
      if (id) {
        setMasterId(id);
        fetchSessions(id);
      } else {
        Alert.alert('Error', 'Master ID not found');
        setLoading(false);
      }
    } catch (error) {
      console.error('Error loading master ID:', error);
      setLoading(false);
    }
  };

  const fetchSessions = async (id) => {
    try {
      setLoading(true);
      const response = await fetch(
        `${BASE_URL}/MasterApi/GetSessionsForGrading/${id}`
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setSessions(data.sessions || []);
      } else {
        throw new Error(data.message || 'Failed to fetch sessions');
      }
    } catch (err) {
      Alert.alert('Error', err.message);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async (sessionId) => {
    try {
      setLoadingStats(true);
      const response = await fetch(
        `${BASE_URL}/MasterApi/GetGradeStatistics/${sessionId}`
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setStatistics(data.statistics);
      }
    } catch (err) {
      console.error('Statistics fetch error:', err);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleSessionSelect = (session) => {
    setSelectedSession(session);
    setEnrollments(session.enrollments);
    fetchStatistics(session.sessionId);
  };

  const handleGradeChange = (enrollmentId, sessionSkillId, newGrade) => {
    setEnrollments(prevEnrollments =>
      prevEnrollments.map(enrollment =>
        enrollment.enrollmentId === enrollmentId
          ? {
              ...enrollment,
              grades: enrollment.grades.map(grade =>
                grade.sessionSkillId === sessionSkillId
                  ? { ...grade, grade: newGrade }
                  : grade
              )
            }
          : enrollment
      )
    );
  };

  const handleSaveGrades = async () => {
    setSaving(true);

    try {
      const gradesToSave = [];
      enrollments.forEach(enrollment => {
        enrollment.grades.forEach(grade => {
          gradesToSave.push({
            gradeId: grade.gradeId,
            enrollmentId: enrollment.enrollmentId,
            sessionSkillId: grade.sessionSkillId,
            grade: grade.grade || null
          });
        });
      });

      const response = await fetch(
        `${BASE_URL}/MasterApi/SaveGrades`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            grades: gradesToSave
          })
        }
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        Alert.alert(
          'Success',
          `Successfully saved grades! Updated: ${data.summary.gradesUpdated}, Unchanged: ${data.summary.gradesUnchanged}`
        );

        if (selectedSession) {
          fetchStatistics(selectedSession.sessionId);
        }
      } else {
        throw new Error(data.message || 'Failed to save grades');
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to save grades: ' + err.message);
      console.error('Save error:', err);
    } finally {
      setSaving(false);
    }
  };

  const getGradeColor = (grade) => {
    switch (grade) {
      case 'A': return '#10b981';
      case 'B': return '#3b82f6';
      case 'C': return '#f59e0b';
      case 'D': return '#ef4444';
      case 'F': return '#991b1b';
      default: return '#6b7280';
    }
  };

  const calculateProgress = (grades) => {
    const totalGrades = grades.length;
    const assignedGrades = grades.filter(g => g.grade !== null && g.grade !== '').length;
    return totalGrades > 0 ? Math.round((assignedGrades / totalGrades) * 100) : 0;
  };

  const GradeButton = ({ grade, label, currentGrade, onPress }) => (
    <TouchableOpacity
      style={[
        styles.gradeButton,
        currentGrade === grade && { backgroundColor: getGradeColor(grade), borderColor: getGradeColor(grade) }
      ]}
      onPress={() => onPress(grade)}
    >
      <Text
        style={[
          styles.gradeButtonText,
          currentGrade === grade && { color: '#fff' }
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8b5cf6" />
        <Text style={styles.loadingText}>Loading sessions...</Text>
      </View>
    );
  }

  if (!selectedSession) {
    return (
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIconWrapper}>
              <MaterialCommunityIcons name="trophy-award" size={32} color="#fff" />
            </View>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>Session Results & Grades</Text>
              <Text style={styles.headerSubtitle}>Assign grades to trainees</Text>
            </View>
          </View>
          <View style={styles.statBadge}>
            <MaterialCommunityIcons name="book-open-variant" size={20} color="#8b5cf6" />
            <Text style={styles.statBadgeText}>{sessions.length} Sessions</Text>
          </View>
        </View>

        {/* Session List */}
        <Text style={styles.sectionTitle}>Select a Session</Text>
        {sessions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>📚</Text>
            <Text style={styles.emptyStateTitle}>No Sessions Available</Text>
            <Text style={styles.emptyStateText}>
              You don't have any ongoing or completed sessions to grade.
            </Text>
          </View>
        ) : (
          sessions.map(session => (
            <TouchableOpacity
              key={session.sessionId}
              style={styles.sessionCard}
              onPress={() => handleSessionSelect(session)}
            >
              <View style={styles.sessionHeader}>
                <Text style={styles.sessionTitle}>{session.sessionTitle}</Text>
                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor:
                        session.status === 'completed' ? '#10b981' : '#f59e0b'
                    }
                  ]}
                >
                  <Text style={styles.statusBadgeText}>
                    {session.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={styles.sessionDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Duration:</Text>
                  <Text style={styles.detailValue}>
                    {new Date(session.startDate).toLocaleDateString()} -{' '}
                    {new Date(session.endDate).toLocaleDateString()}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Trainees:</Text>
                  <Text style={styles.detailValue}>{session.enrollments.length}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Skills:</Text>
                  <Text style={styles.detailValue}>{session.skills.length}</Text>
                </View>
              </View>

              <View style={styles.sessionButton}>
                <Text style={styles.sessionButtonText}>Assign Grades</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    );
  }

  // Grade Assignment View
  return (
    <ScrollView style={styles.container}>
      {/* Session Info Header */}
      <View style={styles.selectedSessionHeader}>
        <View style={styles.selectedSessionInfo}>
          <Text style={styles.selectedSessionTitle}>{selectedSession.sessionTitle}</Text>
          <Text style={styles.selectedSessionDate}>
            {new Date(selectedSession.startDate).toLocaleDateString()} -{' '}
            {new Date(selectedSession.endDate).toLocaleDateString()}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            setSelectedSession(null);
            setStatistics(null);
          }}
          style={styles.backButton}
        >
          <MaterialCommunityIcons name="arrow-left" size={20} color="#8b5cf6" />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="account-group" size={18} color="#8b5cf6" />
          <Text style={styles.statCardText}>{selectedSession.enrollments.length} Trainees</Text>
        </View>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="book-open-variant" size={18} color="#8b5cf6" />
          <Text style={styles.statCardText}>{selectedSession.skills.length} Skills</Text>
        </View>
        {statistics && (
          <View style={styles.statCard}>
            <MaterialCommunityIcons name="chart-line" size={18} color="#8b5cf6" />
            <Text style={styles.statCardText}>{statistics.completionPercentage}% Graded</Text>
          </View>
        )}
      </View>

      {/* Grade Distribution */}
      {statistics && statistics.gradeDistribution && statistics.gradeDistribution.length > 0 && (
        <View style={styles.gradeDistribution}>
          <Text style={styles.distributionTitle}>Grade Distribution</Text>
          <View style={styles.distributionGrid}>
            {statistics.gradeDistribution.map(dist => (
              <View
                key={dist.grade}
                style={[
                  styles.distributionCard,
                  { borderColor: getGradeColor(dist.grade) }
                ]}
              >
                <Text style={[styles.distributionGrade, { color: getGradeColor(dist.grade) }]}>
                  {dist.grade}
                </Text>
                <Text style={styles.distributionCount}>{dist.count}</Text>
                <Text style={styles.distributionPercent}>({dist.percentage}%)</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Skills List */}
      <View style={styles.skillsList}>
        <Text style={styles.skillsTitle}>Skills to Grade:</Text>
        <View style={styles.skillsGrid}>
          {selectedSession.skills.map(skill => (
            <View key={skill.sessionSkillId} style={styles.skillBadge}>
              <Text style={styles.skillBadgeText}>{skill.skillName}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Trainees Grading */}
      {enrollments.map((enrollment, idx) => {
        const progress = calculateProgress(enrollment.grades);

        return (
          <View key={enrollment.enrollmentId} style={styles.traineeCard}>
            {/* Trainee Header */}
            <View style={styles.traineeHeader}>
              <View style={styles.traineeInfo}>
                <View style={styles.traineeAvatar}>
                  <Text style={styles.traineeAvatarText}>
                    {enrollment.traineeName
                      .split(' ')
                      .map(n => n[0])
                      .join('')
                      .substring(0, 2)}
                  </Text>
                </View>
                <View>
                  <Text style={styles.traineeName}>{enrollment.traineeName}</Text>
                  <Text style={styles.traineeEmail}>{enrollment.email}</Text>
                </View>
              </View>
              <View
                style={[
                  styles.progressBadge,
                  {
                    backgroundColor: progress === 100 ? '#d1fae5' : '#fef3c7',
                    borderColor: progress === 100 ? '#10b981' : '#f59e0b'
                  }
                ]}
              >
                <MaterialCommunityIcons
                  name="school"
                  size={16}
                  color={progress === 100 ? '#10b981' : '#f59e0b'}
                />
                <Text
                  style={[
                    styles.progressBadgeText,
                    { color: progress === 100 ? '#065f46' : '#92400e' }
                  ]}
                >
                  {progress}% Graded
                </Text>
              </View>
            </View>

            {/* Skills Grading */}
            {enrollment.grades.map(grade => {
              const skill = selectedSession.skills.find(
                s => s.sessionSkillId === grade.sessionSkillId
              );

              return (
                <View key={grade.gradeId} style={styles.gradeSection}>
                  <Text style={styles.gradeLabel}>{skill?.skillName}</Text>
                  <View style={styles.gradeButtons}>
                    <GradeButton
                      grade="A"
                      label="A"
                      currentGrade={grade.grade}
                      onPress={newGrade =>
                        handleGradeChange(
                          enrollment.enrollmentId,
                          grade.sessionSkillId,
                          newGrade
                        )
                      }
                    />
                    <GradeButton
                      grade="B"
                      label="B"
                      currentGrade={grade.grade}
                      onPress={newGrade =>
                        handleGradeChange(
                          enrollment.enrollmentId,
                          grade.sessionSkillId,
                          newGrade
                        )
                      }
                    />
                    <GradeButton
                      grade="C"
                      label="C"
                      currentGrade={grade.grade}
                      onPress={newGrade =>
                        handleGradeChange(
                          enrollment.enrollmentId,
                          grade.sessionSkillId,
                          newGrade
                        )
                      }
                    />
                    <GradeButton
                      grade="D"
                      label="D"
                      currentGrade={grade.grade}
                      onPress={newGrade =>
                        handleGradeChange(
                          enrollment.enrollmentId,
                          grade.sessionSkillId,
                          newGrade
                        )
                      }
                    />
                    <GradeButton
                      grade="F"
                      label="F"
                      currentGrade={grade.grade}
                      onPress={newGrade =>
                        handleGradeChange(
                          enrollment.enrollmentId,
                          grade.sessionSkillId,
                          newGrade
                        )
                      }
                    />
                  </View>
                </View>
              );
            })}
          </View>
        );
      })}

      {/* Save Button */}
      <TouchableOpacity
        style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        onPress={handleSaveGrades}
        disabled={saving}
      >
        {saving ? (
          <>
            <ActivityIndicator size="small" color="#fff" />
            <Text style={styles.saveButtonText}>Saving Grades...</Text>
          </>
        ) : (
          <>
            <MaterialCommunityIcons name="content-save" size={20} color="#fff" />
            <Text style={styles.saveButtonText}>Save All Grades</Text>
          </>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
    padding: 16
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9fafb'
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  headerIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#8b5cf6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  headerText: {
    flex: 1
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 4
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280'
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3e8ff',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#8b5cf6'
  },
  statBadgeText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '600',
    color: '#581c87'
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 16
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginTop: 24
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 8
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    paddingHorizontal: 32
  },
  sessionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e5e7eb'
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  sessionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    flex: 1,
    marginRight: 8
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff'
  },
  sessionDetails: {
    marginBottom: 16
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  detailLabel: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600'
  },
  detailValue: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '600'
  },
  sessionButton: {
    backgroundColor: '#8b5cf6',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center'
  },
  sessionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700'
  },
  selectedSessionHeader: {
    backgroundColor: '#f3e8ff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#8b5cf6'
  },
  selectedSessionInfo: {
    marginBottom: 12
  },
  selectedSessionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#581c87',
    marginBottom: 4
  },
  selectedSessionDate: {
    fontSize: 14,
    color: '#7c3aed'
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#8b5cf6',
    alignSelf: 'flex-start'
  },
  backButtonText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '600',
    color: '#8b5cf6'
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#c4b5fd'
  },
  statCardText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#581c87'
  },
  gradeDistribution: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e5e7eb'
  },
  distributionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 12
  },
  distributionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  distributionCard: {
    flex: 1,
    minWidth: 80,
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center'
  },
  distributionGrade: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4
  },
  distributionCount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937'
  },
  distributionPercent: {
    fontSize: 12,
    color: '#6b7280'
  },
  skillsList: {
    backgroundColor: '#faf5ff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e9d5ff'
  },
  skillsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#581c87',
    marginBottom: 12
  },
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  skillBadge: {
    backgroundColor: '#8b5cf6',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8
  },
  skillBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600'
  },
  traineeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#e5e7eb'
  },
  traineeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  traineeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  traineeAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#8b5cf6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  traineeAvatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700'
  },
  traineeName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: 2
  },
  traineeEmail: {
    fontSize: 12,
    color: '#6b7280'
  },
  progressBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 2
  },
  progressBadgeText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '700'
  },
  gradeSection: {
    marginBottom: 16
  },
  gradeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4b5563',
    marginBottom: 8
  },
  gradeButtons: {
    flexDirection: 'row',
    gap: 8
  },
  gradeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#d1d5db',
    backgroundColor: '#fff',
    alignItems: 'center'
  },
  gradeButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6b7280'
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10b981',
    padding: 16,
    borderRadius: 10,
    marginVertical: 24,
    gap: 8
  },
  saveButtonDisabled: {
    backgroundColor: '#cccccc'
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8
  }
});

export default Result;