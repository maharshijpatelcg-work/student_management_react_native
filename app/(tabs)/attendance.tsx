import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppTheme } from '@/constants/theme';

import {
  fetchAttendance,
  saveAttendance,
  type AttendanceStatus,
  type AttendanceStudent,
} from '@/services/attendance-api';

const options: {
  value: AttendanceStatus;
  label: string;
  color: string;
}[] = [
  { value: 'present', label: 'Present', color: '#22C55E' },
  { value: 'absent', label: 'Absent', color: '#EF4444' },
  { value: 'late', label: 'Late', color: '#F59E0B' },
  { value: 'leave', label: 'Leave', color: '#38BDF8' },
];

function localDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function moveDate(value: string, amount: number) {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + amount);
  return localDate(date);
}

function displayDate(value: string) {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function AttendanceScreen() {
  const [date, setDate] = useState(() => localDate(new Date()));
  const [students, setStudents] = useState<AttendanceStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setLoading(true);
      setError('');

      fetchAttendance(date)
        .then((result) => {
          if (active) setStudents(result.students);
        })
        .catch((err: unknown) => {
          if (active) {
            setError(
              err instanceof Error
                ? err.message
                : 'Unable to load attendance.'
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });

      return () => {
        active = false;
      };
    }, [date, reloadKey])
  );

  const summary = useMemo(() => {
    const counts = {
      total: students.length,
      present: 0,
      absent: 0,
      late: 0,
      leave: 0,
      unmarked: 0,
    };

    students.forEach((student) => {
      if (student.attendanceStatus) {
        counts[student.attendanceStatus] += 1;
      } else {
        counts.unmarked += 1;
      }
    });

    return counts;
  }, [students]);

  const selectStatus = (
    studentId: string,
    status: AttendanceStatus
  ) => {
    setStudents((current) =>
      current.map((student) =>
        student.studentId === studentId
          ? { ...student, attendanceStatus: status }
          : student
      )
    );
  };

  const handleSave = async () => {
    const records = students
      .filter((student) => student.attendanceStatus !== null)
      .map((student) => ({
        studentId: student.studentId,
        status: student.attendanceStatus as AttendanceStatus,
        ...(student.remarks ? { remarks: student.remarks } : {}),
      }));

    if (records.length === 0) {
      Alert.alert('No attendance marked', 'Select a status for at least one student.');
      return;
    }

    try {
      setSaving(true);

      const result = await saveAttendance(date, records);
      const refreshed = await fetchAttendance(date);

      setStudents(refreshed.students);

      Alert.alert(
        'Attendance saved',
        `${result.savedCount} records saved successfully.`
      );
    } catch (err) {
      Alert.alert(
        'Save failed',
        err instanceof Error ? err.message : 'Unable to save attendance.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>ACADEMIC MANAGEMENT</Text>
            <Text style={styles.title}>Attendance</Text>
            <Text style={styles.subtitle}>Track daily student attendance.</Text>
          </View>
          <MaterialIcons
            name="fact-check"
            size={30}
            color={AppTheme.colors.primaryLight}
          />
        </View>

        <View style={styles.dateCard}>
          <Text style={styles.dateText}>{displayDate(date)}</Text>

          <View style={styles.dateActions}>
            <Pressable
              style={styles.dateButton}
              onPress={() => setDate((value) => moveDate(value, -1))}
            >
              <Text style={styles.dateButtonText}>‹ Previous</Text>
            </Pressable>

            <Pressable
              style={styles.dateButton}
              onPress={() => setDate(localDate(new Date()))}
            >
              <Text style={styles.dateButtonText}>Today</Text>
            </Pressable>

            <Pressable
              style={styles.dateButton}
              onPress={() => setDate((value) => moveDate(value, 1))}
            >
              <Text style={styles.dateButtonText}>Next ›</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Daily overview</Text>

        <View style={styles.summaryGrid}>
          {([
            ['Total', summary.total, '#A78BFA'],
            ['Present', summary.present, '#22C55E'],
            ['Absent', summary.absent, '#EF4444'],
            ['Late', summary.late, '#F59E0B'],
            ['Leave', summary.leave, '#38BDF8'],
            ['Unmarked', summary.unmarked, '#A1A1AA'],
          ] as const).map(([label, value, color]) => (
            <View key={label} style={styles.summaryCard}>
              <Text style={[styles.summaryValue, { color }]}>{value}</Text>
              <Text style={styles.summaryLabel}>{label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Student records</Text>

        {loading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator color={AppTheme.colors.primaryLight} />
            <Text style={styles.stateText}>Loading attendance...</Text>
          </View>
        ) : error ? (
          <View style={styles.stateCard}>
            <Text style={styles.stateText}>{error}</Text>
            <Pressable
              style={styles.retryButton}
              onPress={() => setReloadKey((value) => value + 1)}
            >
              <Text style={styles.saveText}>Try again</Text>
            </Pressable>
          </View>
        ) : students.length === 0 ? (
          <View style={styles.stateCard}>
            <MaterialIcons
              name="people-outline"
              size={30}
              color={AppTheme.colors.primaryLight}
            />
            <Text style={styles.stateText}>
              No active students found. Add students first.
            </Text>
          </View>
        ) : (
          <View style={styles.studentList}>
            {students.map((student, index) => (
              <View key={student.studentId} style={styles.studentCard}>
                <View style={styles.studentHeader}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {student.fullName.trim().charAt(0).toUpperCase()}
                    </Text>
                  </View>

                  <View style={styles.studentInfo}>
                    <Text style={styles.studentName}>{student.fullName}</Text>
                    <Text style={styles.studentCourse}>
                      {student.course}
                      {student.admissionNumber
                        ? ` · ${student.admissionNumber}`
                        : ''}
                    </Text>
                  </View>

                  <Text style={styles.studentIndex}>#{index + 1}</Text>
                </View>

                <View style={styles.statusRow}>
                  {options.map((option) => {
                    const selected = student.attendanceStatus === option.value;

                    return (
                      <Pressable
                        key={option.value}
                        disabled={saving}
                        onPress={() =>
                          selectStatus(student.studentId, option.value)
                        }
                        style={[
                          styles.statusButton,
                          selected && {
                            borderColor: option.color,
                            backgroundColor: `${option.color}22`,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            selected && {
                              color: option.color,
                              fontWeight: '800',
                            },
                          ]}
                        >
                          {option.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>
        )}

        {!loading && !error && students.length > 0 && (
          <Pressable
            disabled={saving || summary.unmarked === students.length}
            onPress={handleSave}
            style={[
              styles.saveButton,
              (saving || summary.unmarked === students.length) &&
                styles.disabledButton,
            ]}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <MaterialIcons name="save" size={19} color="#FFFFFF" />
            )}
            <Text style={styles.saveText}>
              {saving ? 'Saving...' : 'Save Attendance'}
            </Text>
          </Pressable>
        )}

        <Text style={styles.footer}>
          Attendance is securely stored for your institute.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: AppTheme.colors.background,
  },
  container: {
    padding: 19,
    paddingBottom: 35,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 23,
  },
  eyebrow: {
    color: AppTheme.colors.primaryLight,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  title: {
    color: AppTheme.colors.textPrimary,
    fontSize: 29,
    fontWeight: '900',
    marginTop: 6,
  },
  subtitle: {
    color: AppTheme.colors.textSecondary,
    fontSize: 12,
    marginTop: 5,
  },
  dateCard: {
    padding: 16,
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: 16,
    marginBottom: 25,
  },
  dateText: {
    color: AppTheme.colors.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  dateActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 17,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: AppTheme.colors.border,
  },
  dateButton: {
    padding: 6,
  },
  dateButtonText: {
    color: AppTheme.colors.primaryLight,
    fontSize: 11,
    fontWeight: '700',
  },
  sectionTitle: {
    color: AppTheme.colors.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 13,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 9,
    marginBottom: 26,
  },
  summaryCard: {
    width: '31%',
    minHeight: 78,
    padding: 11,
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: 13,
  },
  summaryValue: {
    fontSize: 23,
    fontWeight: '900',
  },
  summaryLabel: {
    color: AppTheme.colors.textSecondary,
    fontSize: 10,
    marginTop: 4,
  },
  stateCard: {
    minHeight: 125,
    padding: 22,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    backgroundColor: AppTheme.colors.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
  },
  stateText: {
    color: AppTheme.colors.textSecondary,
    fontSize: 12,
    textAlign: 'center',
  },
  retryButton: {
    padding: 11,
    borderRadius: 9,
    backgroundColor: AppTheme.colors.primary,
  },
  studentList: {
    gap: 11,
  },
  studentCard: {
    padding: 13,
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: 15,
  },
  studentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 13,
    gap: 10,
  },
  avatar: {
    width: 39,
    height: 39,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#292044',
  },
  avatarText: {
    color: AppTheme.colors.primaryLight,
    fontSize: 16,
    fontWeight: '900',
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    color: AppTheme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  studentCourse: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
    marginTop: 4,
  },
  studentIndex: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
  },
  statusRow: {
    flexDirection: 'row',
    gap: 5,
  },
  statusButton: {
    flex: 1,
    minHeight: 35,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    backgroundColor: AppTheme.colors.backgroundElevated,
  },
  statusText: {
    color: AppTheme.colors.textMuted,
    fontSize: 9,
    fontWeight: '600',
  },
  saveButton: {
    minHeight: 51,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 21,
    borderRadius: 13,
    backgroundColor: AppTheme.colors.primary,
  },
  disabledButton: {
    opacity: 0.45,
  },
  saveText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  footer: {
    color: AppTheme.colors.textMuted,
    textAlign: 'center',
    fontSize: 10,
    marginTop: 17,
  },
});

