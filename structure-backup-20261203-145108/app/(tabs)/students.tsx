import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  type Student,
  type StudentStatus,
} from '@/services/student-storage';

import {
  createStudent,
  deleteStudentById,
  fetchStudents,
  updateStudent,
} from '@/services/student-api';

type FilterType = 'all' | StudentStatus;

export default function StudentsScreen() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  const [modalVisible, setModalVisible] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [course, setCourse] = useState('');
  const [status, setStatus] = useState<StudentStatus>('active');

  useEffect(() => {
    let mounted = true;

    fetchStudents()
      .then((data) => {
        if (mounted) {
          setStudents(data);
        }
      })
      .catch((error: unknown) => {
        console.error('Student loading error:', error);

        if (mounted) {
          setLoadError(
            error instanceof Error
              ? error.message
              : 'Unable to load student records.'
          );
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const activeCount = students.filter(
    (student) => student.status === 'active'
  ).length;

  const inactiveCount = students.length - activeCount;

  const filteredStudents = students.filter((student) => {
    const query = search.trim().toLowerCase();

    const matchesSearch =
      student.fullName.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query) ||
      student.course.toLowerCase().includes(query);

    const matchesFilter =
      filter === 'all' || student.status === filter;

    return matchesSearch && matchesFilter;
  });

  const resetForm = () => {
    setFullName('');
    setEmail('');
    setPhone('');
    setCourse('');
    setStatus('active');
    setEditingStudent(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setFullName(student.fullName);
    setEmail(student.email);
    setPhone(student.phone);
    setCourse(student.course);
    setStatus(student.status);
    setModalVisible(true);
  };

  const handleSave = async () => {
    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanCourse = course.trim();

    if (!cleanName || !cleanCourse) {
      Alert.alert(
        'Required information',
        'Please enter the student name and course.'
      );
      return;
    }

    if (
      cleanEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    if (cleanPhone && !/^[+\d\s()-]{7,20}$/.test(cleanPhone)) {
      Alert.alert('Invalid phone', 'Please enter a valid phone number.');
      return;
    }

    try {
      setSaving(true);

      const studentData = {
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        course: cleanCourse,
        status,
      };

      let savedStudent: Student;

      if (editingStudent) {
        savedStudent = await updateStudent(
          editingStudent.id,
          studentData
        );

        setStudents((currentStudents) =>
          currentStudents.map((student) =>
            student.id === editingStudent.id
              ? savedStudent
              : student
          )
        );
      } else {
        savedStudent = await createStudent(studentData);

        setStudents((currentStudents) => [
          savedStudent,
          ...currentStudents,
        ]);
      }

      setModalVisible(false);
      resetForm();

      Alert.alert(
        'Success',
        editingStudent
          ? 'Student details updated successfully.'
          : 'New student added successfully.'
      );
    } catch (error) {
      console.error('Student save error:', error);

      Alert.alert(
        'Save failed',
        error instanceof Error
          ? error.message
          : 'Unable to save student details. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };
  const deleteStudent = (student: Student) => {
    Alert.alert(
      'Delete student?',
      `Are you sure you want to delete ${student.fullName}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                await deleteStudentById(student.id);

                setStudents((currentStudents) =>
                  currentStudents.filter(
                    (item) => item.id !== student.id
                  )
                );

                Alert.alert(
                  'Success',
                  'Student deleted successfully.'
                );
              } catch (error) {
                console.error('Student deletion error:', error);

                Alert.alert(
                  'Delete failed',
                  error instanceof Error
                    ? error.message
                    : 'Unable to delete this student. Please try again.'
                );
              }
            })();
          },
        },
      ]
    );
  };
  const renderFilter = (label: string, value: FilterType, count: number) => (
    <Pressable
      onPress={() => setFilter(value)}
      style={[
        styles.filterButton,
        filter === value && styles.filterButtonActive,
      ]}
    >
      <Text
        style={[
          styles.filterText,
          filter === value && styles.filterTextActive,
        ]}
      >
        {label}
      </Text>

      <Text
        style={[
          styles.filterCount,
          filter === value && styles.filterCountActive,
        ]}
      >
        {count}
      </Text>
    </Pressable>
  );

  const renderStudent = ({ item }: { item: Student }) => {
    const initials = item.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase();

    return (
      <View style={styles.studentCard}>
        <View style={styles.studentTop}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials || 'S'}</Text>
          </View>

          <View style={styles.studentInfo}>
            <Text style={styles.studentName}>{item.fullName}</Text>
            <Text style={styles.studentCourse}>{item.course}</Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              item.status === 'active'
                ? styles.activeBadge
                : styles.inactiveBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                item.status === 'active'
                  ? styles.activeText
                  : styles.inactiveText,
              ]}
            >
              {item.status === 'active' ? 'Active' : 'Inactive'}
            </Text>
          </View>
        </View>

        <View style={styles.studentDetails}>
          <View style={styles.detailRow}>
            <MaterialIcons
              name="mail-outline"
              size={16}
              color={AppColors.muted}
            />
            <Text style={styles.detailText}>
              {item.email || 'No email added'}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <MaterialIcons
              name="phone-iphone"
              size={16}
              color={AppColors.muted}
            />
            <Text style={styles.detailText}>
              {item.phone || 'No phone added'}
            </Text>
          </View>
        </View>

        <View style={styles.cardActions}>
          <Pressable
            style={styles.editButton}
            onPress={() => openEditModal(item)}
          >
            <MaterialIcons name="edit" size={16} color={AppColors.purpleLight} />
            <Text style={styles.editButtonText}>Edit details</Text>
          </Pressable>

          <Pressable
            style={styles.deleteButton}
            onPress={() => deleteStudent(item)}
          >
            <MaterialIcons
              name="delete-outline"
              size={17}
              color={AppColors.danger}
            />
            <Text style={styles.deleteButtonText}>Delete</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const listHeader = (
    <View>
      <Text style={styles.eyebrow}>INSTITUTE MANAGEMENT</Text>

      <View style={styles.headerRow}>
        <View>
          <Text style={styles.heading}>Students</Text>
          <Text style={styles.subtitle}>
            Manage your student directory.
          </Text>
        </View>

        <Pressable style={styles.addButton} onPress={openAddModal}>
          <MaterialIcons name="add" size={22} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add</Text>
        </Pressable>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{students.length}</Text>
          <Text style={styles.summaryLabel}>Total students</Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={[styles.summaryValue, styles.greenValue]}>
            {activeCount}
          </Text>
          <Text style={styles.summaryLabel}>Active</Text>
        </View>

        <View style={styles.summaryCard}>
          <Text style={[styles.summaryValue, styles.grayValue]}>
            {inactiveCount}
          </Text>
          <Text style={styles.summaryLabel}>Inactive</Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <MaterialIcons
          name="search"
          size={22}
          color={AppColors.muted}
        />

        <TextInput
          style={styles.searchInput}
          placeholder="Search name, email or course..."
          placeholderTextColor={AppColors.muted}
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
        />

        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <MaterialIcons
              name="close"
              size={19}
              color={AppColors.secondary}
            />
          </Pressable>
        )}
      </View>

      <View style={styles.filterHeader}>
        <Text style={styles.sectionTitle}>Student directory</Text>
        <MaterialIcons
          name="filter-list"
          color={AppColors.purpleLight}
          size={20}
        />
      </View>

      <View style={styles.filters}>
        {renderFilter('All', 'all', students.length)}
        {renderFilter('Active', 'active', activeCount)}
        {renderFilter('Inactive', 'inactive', inactiveCount)}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={AppColors.purpleLight} />
          <Text style={styles.loadingText}>Loading students...</Text>
        </View>
      ) : (
        <>
          {loadError ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{loadError}</Text>
              <Pressable
                onPress={() => {
                  setLoading(true);
                  setLoadError('');

                  fetchStudents()
                    .then(setStudents)
                    .catch(() => setLoadError('Unable to load student records.'))
                    .finally(() => setLoading(false));
                }}
              >
                <Text style={styles.retryText}>Retry</Text>
              </Pressable>
            </View>
          ) : null}

          <FlatList
            data={filteredStudents}
            keyExtractor={(item) => item.id}
            renderItem={renderStudent}
            ListHeaderComponent={listHeader}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIcon}>
                  <MaterialIcons
                    name="groups"
                    size={34}
                    color={AppColors.purpleLight}
                  />
                </View>

                <Text style={styles.emptyTitle}>
                  {students.length === 0
                    ? 'No students yet'
                    : 'No matching students'}
                </Text>

                <Text style={styles.emptyText}>
                  {students.length === 0
                    ? 'Start building your institute directory by adding your first student.'
                    : 'Try another search term or change the selected filter.'}
                </Text>

                {students.length === 0 && (
                  <Pressable
                    style={styles.emptyAction}
                    onPress={openAddModal}
                  >
                    <MaterialIcons name="add" size={19} color="#FFFFFF" />
                    <Text style={styles.emptyActionText}>Add first student</Text>
                  </Pressable>
                )}
              </View>
            }
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          />
        </>
      )}

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {editingStudent ? 'Edit student' : 'Add new student'}
                </Text>
                <Text style={styles.modalSubtitle}>
                  Enter student information.
                </Text>
              </View>

              <Pressable
                style={styles.closeButton}
                disabled={saving}
                onPress={() => setModalVisible(false)}
              >
                <MaterialIcons
                  name="close"
                  size={22}
                  color={AppColors.secondary}
                />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.inputLabel}>Full name *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter full name"
                placeholderTextColor={AppColors.muted}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
                maxLength={80}
              />

              <Text style={styles.inputLabel}>Email address</Text>
              <TextInput
                style={styles.input}
                placeholder="student@example.com"
                placeholderTextColor={AppColors.muted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                maxLength={120}
              />

              <Text style={styles.inputLabel}>Phone number</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter phone number"
                placeholderTextColor={AppColors.muted}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                maxLength={20}
              />

              <Text style={styles.inputLabel}>Course *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Computer Science"
                placeholderTextColor={AppColors.muted}
                value={course}
                onChangeText={setCourse}
                maxLength={80}
              />

              <Text style={styles.inputLabel}>Student status</Text>

              <View style={styles.statusOptions}>
                <Pressable
                  style={[
                    styles.statusOption,
                    status === 'active' && styles.statusOptionActive,
                  ]}
                  onPress={() => setStatus('active')}
                >
                  <Text
                    style={[
                      styles.statusOptionText,
                      status === 'active' && styles.statusOptionTextActive,
                    ]}
                  >
                    Active
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.statusOption,
                    status === 'inactive' && styles.statusOptionInactive,
                  ]}
                  onPress={() => setStatus('inactive')}
                >
                  <Text
                    style={[
                      styles.statusOptionText,
                      status === 'inactive' && styles.statusOptionTextActive,
                    ]}
                  >
                    Inactive
                  </Text>
                </Pressable>
              </View>

              <Pressable
                style={[
                  styles.saveButton,
                  saving && styles.disabledButton,
                ]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    {editingStudent ? 'Save changes' : 'Add student'}
                  </Text>
                )}
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const AppColors = {
  background: '#09090F',
  surface: '#151521',
  surfaceElevated: '#1C1C2A',
  border: '#29293A',
  purple: '#8B5CF6',
  purpleLight: '#A78BFA',
  text: '#F8FAFC',
  secondary: '#A1A1AA',
  muted: '#71717A',
  green: '#22C55E',
  danger: '#EF4444',
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 35,
    flexGrow: 1,
  },
  eyebrow: {
    color: AppColors.purpleLight,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.7,
    marginBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 23,
  },
  heading: {
    color: AppColors.text,
    fontSize: 30,
    fontWeight: '800',
  },
  subtitle: {
    color: AppColors.secondary,
    fontSize: 12,
    marginTop: 6,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: AppColors.purple,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: AppColors.surface,
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 14,
    padding: 13,
  },
  summaryValue: {
    color: AppColors.purpleLight,
    fontSize: 23,
    fontWeight: '800',
  },
  greenValue: {
    color: AppColors.green,
  },
  grayValue: {
    color: AppColors.secondary,
  },
  summaryLabel: {
    color: AppColors.muted,
    fontSize: 10,
    marginTop: 5,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.surface,
    borderColor: AppColors.border,
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 13,
    height: 51,
    gap: 10,
    marginBottom: 25,
  },
  searchInput: {
    flex: 1,
    color: AppColors.text,
    fontSize: 12,
    height: '100%',
  },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    color: AppColors.text,
    fontSize: 17,
    fontWeight: '800',
  },
  filters: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 19,
  },
  filterButton: {
    flexDirection: 'row',
    gap: 7,
    alignItems: 'center',
    backgroundColor: AppColors.surface,
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  filterButtonActive: {
    backgroundColor: '#292044',
    borderColor: AppColors.purple,
  },
  filterText: {
    color: AppColors.secondary,
    fontSize: 11,
    fontWeight: '600',
  },
  filterTextActive: {
    color: AppColors.purpleLight,
  },
  filterCount: {
    color: AppColors.muted,
    fontSize: 10,
    fontWeight: '700',
  },
  filterCountActive: {
    color: AppColors.purpleLight,
  },
  studentCard: {
    backgroundColor: AppColors.surface,
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 17,
    padding: 15,
    marginBottom: 12,
  },
  studentTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  avatar: {
    height: 45,
    width: 45,
    borderRadius: 14,
    backgroundColor: '#292044',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: AppColors.purpleLight,
    fontSize: 15,
    fontWeight: '800',
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    color: AppColors.text,
    fontSize: 13,
    fontWeight: '800',
  },
  studentCourse: {
    color: AppColors.secondary,
    fontSize: 11,
    marginTop: 5,
  },
  statusBadge: {
    borderRadius: 15,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  activeBadge: {
    backgroundColor: '#123323',
  },
  inactiveBadge: {
    backgroundColor: '#27272A',
  },
  statusText: {
    fontSize: 9,
    fontWeight: '800',
  },
  activeText: {
    color: AppColors.green,
  },
  inactiveText: {
    color: '#A1A1AA',
  },
  studentDetails: {
    gap: 9,
    marginTop: 17,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  detailText: {
    color: AppColors.secondary,
    fontSize: 11,
    flex: 1,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#292044',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  editButtonText: {
    color: AppColors.purpleLight,
    fontSize: 11,
    fontWeight: '700',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  deleteButtonText: {
    color: AppColors.danger,
    fontSize: 11,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 45,
  },
  emptyIcon: {
    height: 67,
    width: 67,
    borderRadius: 21,
    backgroundColor: '#292044',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    color: AppColors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  emptyText: {
    color: AppColors.muted,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 9,
  },
  emptyAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: AppColors.purple,
    borderRadius: 11,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginTop: 20,
  },
  emptyActionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  loadingText: {
    color: AppColors.secondary,
    fontSize: 12,
  },
  errorBanner: {
    backgroundColor: '#34191D',
    padding: 12,
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  errorText: {
    color: '#FCA5A5',
    fontSize: 11,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.78)',
  },
  modalCard: {
    maxHeight: '92%',
    backgroundColor: AppColors.background,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 21,
    paddingTop: 23,
    paddingBottom: 30,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  modalTitle: {
    color: AppColors.text,
    fontSize: 21,
    fontWeight: '800',
  },
  modalSubtitle: {
    color: AppColors.secondary,
    fontSize: 11,
    marginTop: 5,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: AppColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputLabel: {
    color: AppColors.text,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 9,
    marginTop: 9,
  },
  input: {
    height: 49,
    backgroundColor: AppColors.surface,
    borderColor: AppColors.border,
    borderWidth: 1,
    borderRadius: 11,
    paddingHorizontal: 13,
    color: AppColors.text,
    fontSize: 13,
    marginBottom: 9,
  },
  statusOptions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  statusOption: {
    flex: 1,
    backgroundColor: AppColors.surface,
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 10,
    alignItems: 'center',
    padding: 12,
  },
  statusOptionActive: {
    backgroundColor: '#123323',
    borderColor: AppColors.green,
  },
  statusOptionInactive: {
    backgroundColor: '#292044',
    borderColor: AppColors.purple,
  },
  statusOptionText: {
    color: AppColors.secondary,
    fontSize: 12,
    fontWeight: '700',
  },
  statusOptionTextActive: {
    color: AppColors.text,
  },
  saveButton: {
    height: 51,
    borderRadius: 12,
    backgroundColor: AppColors.purple,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  disabledButton: {
    opacity: 0.5,
  },
});

