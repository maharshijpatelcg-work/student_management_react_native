import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppTheme } from '@/constants/theme';
import {
  createTeacher,
  fetchTeachers,
  updateTeacherStatus,
  type Teacher,
  type TeacherStatus,
} from '@/services/teachers-api';

export default function TeachersScreen() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [modalVisible, setModalVisible] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const loadTeachers = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const result = await fetchTeachers();
      setTeachers(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load teachers.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadTeachers();
    }, [loadTeachers])
  );

  const activeCount = teachers.filter(
    (teacher) => teacher.status === 'active'
  ).length;

  const resetForm = () => {
    setFullName('');
    setEmail('');
    setPassword('');
  };

  const handleCreate = async () => {
    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      Alert.alert('Invalid name', 'Enter the teacher full name.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      Alert.alert('Invalid email', 'Enter a valid email address.');
      return;
    }

    if (password.length < 8 || password.length > 72) {
      Alert.alert(
        'Invalid password',
        'Initial password must contain 8 to 72 characters.'
      );
      return;
    }

    try {
      setSaving(true);

      await createTeacher({
        fullName: cleanName,
        email: cleanEmail,
        password,
      });

      setModalVisible(false);
      resetForm();
      await loadTeachers();

      Alert.alert(
        'Teacher created',
        'Teacher account was created successfully. Share the initial password securely with the teacher.'
      );
    } catch (err) {
      Alert.alert(
        'Creation failed',
        err instanceof Error ? err.message : 'Unable to create teacher.'
      );
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = (teacher: Teacher) => {
    const nextStatus: TeacherStatus =
      teacher.status === 'active' ? 'inactive' : 'active';

    Alert.alert(
      `${nextStatus === 'active' ? 'Activate' : 'Deactivate'} teacher?`,
      `Are you sure you want to ${nextStatus === 'active' ? 'activate' : 'deactivate'} ${teacher.fullName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: nextStatus === 'active' ? 'Activate' : 'Deactivate',
          style: nextStatus === 'inactive' ? 'destructive' : 'default',
          onPress: () => {
            void (async () => {
              try {
                const updated = await updateTeacherStatus(
                  teacher.id,
                  nextStatus
                );

                setTeachers((current) =>
                  current.map((item) =>
                    item.id === teacher.id ? updated : item
                  )
                );
              } catch (err) {
                Alert.alert(
                  'Update failed',
                  err instanceof Error
                    ? err.message
                    : 'Unable to update teacher status.'
                );
              }
            })();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>INSTITUTE MANAGEMENT</Text>
            <Text style={styles.heading}>Teachers</Text>
            <Text style={styles.subtitle}>
              Manage your institute teaching staff.
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <MaterialIcons
              name="supervisor-account"
              size={27}
              color={AppTheme.colors.primaryLight}
            />
          </View>
        </View>

        <View style={styles.statsCard}>
          <View style={styles.statsIcon}>
            <MaterialIcons
              name="groups"
              size={23}
              color={AppTheme.colors.primaryLight}
            />
          </View>

          <View style={styles.statsDetails}>
            <Text style={styles.statsValue}>{teachers.length}</Text>
            <Text style={styles.statsLabel}>Total teachers</Text>
          </View>

          <View style={styles.activeInfo}>
            <Text style={styles.activeValue}>{activeCount}</Text>
            <Text style={styles.activeLabel}>Active</Text>
          </View>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={() => {
            resetForm();
            setModalVisible(true);
          }}
        >
          <MaterialIcons name="person-add" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add Teacher</Text>
        </Pressable>

        <View style={styles.listHeader}>
          <View>
            <Text style={styles.sectionTitle}>Teaching staff</Text>
            <Text style={styles.sectionSubtitle}>
              Institute teacher accounts
            </Text>
          </View>

          <Pressable
            style={styles.refreshButton}
            onPress={() => void loadTeachers()}
          >
            <MaterialIcons
              name="refresh"
              size={20}
              color={AppTheme.colors.primaryLight}
            />
          </Pressable>
        </View>

        {loading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator color={AppTheme.colors.primaryLight} />
            <Text style={styles.stateText}>Loading teachers...</Text>
          </View>
        ) : error ? (
          <View style={styles.stateCard}>
            <MaterialIcons
              name="cloud-off"
              size={30}
              color={AppTheme.colors.danger}
            />
            <Text style={styles.stateText}>{error}</Text>

            <Pressable
              style={styles.retryButton}
              onPress={() => void loadTeachers()}
            >
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : teachers.length === 0 ? (
          <View style={styles.stateCard}>
            <MaterialIcons
              name="school"
              size={37}
              color={AppTheme.colors.primaryLight}
            />
            <Text style={styles.emptyTitle}>No teachers added yet</Text>
            <Text style={styles.stateText}>
              Create teacher accounts to manage your teaching staff.
            </Text>
          </View>
        ) : (
          <View style={styles.teacherList}>
            {teachers.map((teacher, index) => {
              const active = teacher.status === 'active';

              return (
                <View key={teacher.id} style={styles.teacherCard}>
                  <View style={styles.teacherTop}>
                    <View style={styles.teacherAvatar}>
                      <Text style={styles.avatarText}>
                        {teacher.fullName.trim().charAt(0).toUpperCase()}
                      </Text>
                    </View>

                    <View style={styles.teacherInfo}>
                      <Text style={styles.teacherName}>
                        {teacher.fullName}
                      </Text>
                      <Text style={styles.teacherEmail}>
                        {teacher.email}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor: active ? '#123822' : '#352323',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          { color: active ? '#22C55E' : '#EF4444' },
                        ]}
                      >
                        {active ? 'ACTIVE' : 'INACTIVE'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.teacherFooter}>
                    <Text style={styles.teacherNumber}>
                      Teacher #{index + 1}
                    </Text>

                    <Pressable
                      onPress={() => changeStatus(teacher)}
                      style={styles.statusAction}
                    >
                      <MaterialIcons
                        name={active ? 'block' : 'check-circle'}
                        size={15}
                        color={active ? '#EF4444' : '#22C55E'}
                      />
                      <Text
                        style={[
                          styles.statusActionText,
                          { color: active ? '#EF4444' : '#22C55E' },
                        ]}
                      >
                        {active ? 'Deactivate' : 'Activate'}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <Text style={styles.footerNote}>
          Teacher accounts belong to this institute and use secure authentication.
        </Text>
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Add teacher</Text>
                <Text style={styles.modalSubtitle}>
                  Create a new teacher account.
                </Text>
              </View>

              <Pressable onPress={() => setModalVisible(false)}>
                <MaterialIcons
                  name="close"
                  size={24}
                  color={AppTheme.colors.textSecondary}
                />
              </Pressable>
            </View>

            <Text style={styles.inputLabel}>Full name</Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Enter teacher name"
              placeholderTextColor={AppTheme.colors.textMuted}
              style={styles.input}
              autoCapitalize="words"
            />

            <Text style={styles.inputLabel}>Email address</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="teacher@example.com"
              placeholderTextColor={AppTheme.colors.textMuted}
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>Initial password</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Minimum 8 characters"
              placeholderTextColor={AppTheme.colors.textMuted}
              style={styles.input}
              secureTextEntry
            />

            <Text style={styles.passwordNote}>
              Share this initial password securely. The teacher can use their institute slug to log in.
            </Text>

            <Pressable
              disabled={saving}
              onPress={handleCreate}
              style={[
                styles.submitButton,
                saving && styles.disabledButton,
              ]}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>Create teacher account</Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>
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
    marginBottom: 24,
  },
  eyebrow: {
    color: AppTheme.colors.primaryLight,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  heading: {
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
  headerIcon: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppTheme.colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    padding: 16,
    marginBottom: 16,
  },
  statsIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: '#292044',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsDetails: {
    flex: 1,
    marginLeft: 13,
  },
  statsValue: {
    color: AppTheme.colors.textPrimary,
    fontSize: 24,
    fontWeight: '900',
  },
  statsLabel: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
    marginTop: 3,
  },
  activeInfo: {
    alignItems: 'flex-end',
  },
  activeValue: {
    color: '#22C55E',
    fontSize: 21,
    fontWeight: '900',
  },
  activeLabel: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
    marginTop: 3,
  },
  addButton: {
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: AppTheme.colors.primary,
    borderRadius: 12,
    marginBottom: 26,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 13,
  },
  sectionTitle: {
    color: AppTheme.colors.textPrimary,
    fontSize: 17,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
    marginTop: 4,
  },
  refreshButton: {
    padding: 9,
    borderRadius: 10,
    backgroundColor: AppTheme.colors.surface,
  },
  teacherList: {
    gap: 11,
  },
  teacherCard: {
    padding: 14,
    backgroundColor: AppTheme.colors.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
  },
  teacherTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  teacherAvatar: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: '#292044',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: AppTheme.colors.primaryLight,
    fontSize: 17,
    fontWeight: '900',
  },
  teacherInfo: {
    flex: 1,
  },
  teacherName: {
    color: AppTheme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '800',
  },
  teacherEmail: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 8,
    fontWeight: '900',
  },
  teacherFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: AppTheme.colors.border,
    marginTop: 13,
    paddingTop: 11,
  },
  teacherNumber: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
  },
  statusAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    padding: 4,
  },
  statusActionText: {
    fontSize: 10,
    fontWeight: '800',
  },
  stateCard: {
    minHeight: 155,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 11,
    padding: 22,
    backgroundColor: AppTheme.colors.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
  },
  stateText: {
    color: AppTheme.colors.textSecondary,
    fontSize: 11,
    textAlign: 'center',
  },
  emptyTitle: {
    color: AppTheme.colors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  retryButton: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 9,
    backgroundColor: AppTheme.colors.primary,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  footerNote: {
    color: AppTheme.colors.textMuted,
    textAlign: 'center',
    fontSize: 10,
    marginTop: 21,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.75)',
    padding: 19,
  },
  modalCard: {
    padding: 20,
    backgroundColor: AppTheme.colors.backgroundElevated,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 21,
  },
  modalTitle: {
    color: AppTheme.colors.textPrimary,
    fontSize: 19,
    fontWeight: '900',
  },
  modalSubtitle: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
    marginTop: 4,
  },
  inputLabel: {
    color: AppTheme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 7,
    marginTop: 13,
  },
  input: {
    minHeight: 47,
    paddingHorizontal: 13,
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: 10,
    color: AppTheme.colors.textPrimary,
    fontSize: 12,
  },
  passwordNote: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 12,
  },
  submitButton: {
    minHeight: 49,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppTheme.colors.primary,
    borderRadius: 11,
    marginTop: 21,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  disabledButton: {
    opacity: 0.5,
  },
});