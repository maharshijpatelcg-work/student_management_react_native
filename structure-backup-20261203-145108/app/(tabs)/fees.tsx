import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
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

import { AppTheme } from '@/constants/theme';
import { fetchStudents } from '@/services/student-api';
import type { Student } from '@/services/student-storage';

import {
  createFee,
  fetchFees,
  recordFeePayment,
  type FeeRecord,
  type FeeStatus,
  type PaymentMethod,
} from '@/services/fees-api';

const methods: { label: string; value: PaymentMethod }[] = [
  { label: 'UPI', value: 'upi' },
  { label: 'Cash', value: 'cash' },
  { label: 'Bank', value: 'bank_transfer' },
  { label: 'Card', value: 'card' },
  { label: 'Other', value: 'other' },
];

const statusColors: Record<FeeStatus, string> = {
  paid: '#22C55E',
  partial: '#38BDF8',
  pending: '#F59E0B',
  overdue: '#EF4444',
};

function todayDate() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function money(value: number) {
  return `₹${Number(value).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

function SummaryCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  color: string;
}) {
  return (
    <View style={styles.summaryCard}>
      <MaterialIcons name={icon} size={20} color={color} />
      <Text style={[styles.summaryValue, { color }]} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

export default function FeesScreen() {
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [addModal, setAddModal] = useState(false);
  const [paymentModal, setPaymentModal] = useState(false);
  const [selectedFee, setSelectedFee] = useState<FeeRecord | null>(null);

  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(todayDate());

  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(todayDate());
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('upi');
  const [reference, setReference] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [feeData, studentData] = await Promise.all([
        fetchFees(),
        fetchStudents(),
      ]);

      setFees(feeData.fees);
      setStudents(studentData.filter((student) => student.status === 'active'));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load fee records.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, [loadData])
  );

  const summary = fees.reduce(
    (result, fee) => ({
      total: result.total + fee.amount,
      collected: result.collected + fee.paidAmount,
      outstanding: result.outstanding + fee.balanceAmount,
    }),
    { total: 0, collected: 0, outstanding: 0 }
  );

  const openAddModal = () => {
    setSelectedStudentId('');
    setTitle('');
    setAmount('');
    setDueDate(todayDate());
    setAddModal(true);
  };

  const handleCreateFee = async () => {
    const numericAmount = Number(amount);

    if (!selectedStudentId) {
      Alert.alert('Select student', 'Please select a student.');
      return;
    }

    if (title.trim().length < 2) {
      Alert.alert('Invalid title', 'Enter a fee title.');
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      Alert.alert('Invalid amount', 'Enter a valid fee amount.');
      return;
    }

    try {
      setSaving(true);

      await createFee({
        studentId: selectedStudentId,
        title: title.trim(),
        amount: numericAmount,
        dueDate,
      });

      setAddModal(false);
      await loadData();

      Alert.alert('Success', 'Fee assigned successfully.');
    } catch (err) {
      Alert.alert(
        'Fee assignment failed',
        err instanceof Error ? err.message : 'Unable to assign fee.'
      );
    } finally {
      setSaving(false);
    }
  };

  const openPaymentModal = (fee: FeeRecord) => {
    setSelectedFee(fee);
    setPaymentAmount(fee.balanceAmount.toFixed(2));
    setPaymentDate(todayDate());
    setPaymentMethod('upi');
    setReference('');
    setPaymentModal(true);
  };

  const handleRecordPayment = async () => {
    if (!selectedFee) return;

    const numericAmount = Number(paymentAmount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      Alert.alert('Invalid amount', 'Enter a valid payment amount.');
      return;
    }

    if (numericAmount > selectedFee.balanceAmount + 0.001) {
      Alert.alert(
        'Amount too high',
        'Payment cannot exceed the remaining balance.'
      );
      return;
    }

    try {
      setSaving(true);

      await recordFeePayment(selectedFee.id, {
        amount: numericAmount,
        paymentDate,
        method: paymentMethod,
        ...(reference.trim() ? { reference: reference.trim() } : {}),
      });

      setPaymentModal(false);
      setSelectedFee(null);
      await loadData();

      Alert.alert('Success', 'Payment recorded successfully.');
    } catch (err) {
      Alert.alert(
        'Payment failed',
        err instanceof Error ? err.message : 'Unable to record payment.'
      );
    } finally {
      setSaving(false);
    }
  };

  const renderInput = (
    label: string,
    value: string,
    setValue: (value: string) => void,
    placeholder: string,
    keyboardType: 'default' | 'numeric' = 'default'
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={setValue}
        placeholder={placeholder}
        placeholderTextColor={AppTheme.colors.textMuted}
        keyboardType={keyboardType}
        style={styles.input}
      />
    </View>
  );

  const statusLabel = (status: FeeStatus) => {
    const labels: Record<FeeStatus, string> = {
      paid: 'PAID',
      partial: 'PARTIAL',
      pending: 'PENDING',
      overdue: 'OVERDUE',
    };

    return labels[status];
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>FINANCE MANAGEMENT</Text>
            <Text style={styles.heading}>Fees</Text>
            <Text style={styles.subtitle}>
              Manage student fees and payments.
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <MaterialIcons
              name="account-balance-wallet"
              size={25}
              color={AppTheme.colors.primaryLight}
            />
          </View>
        </View>

        <View style={styles.summaryGrid}>
          <SummaryCard
            label="Total fees"
            value={money(summary.total)}
            icon="receipt-long"
            color="#A78BFA"
          />

          <SummaryCard
            label="Collected"
            value={money(summary.collected)}
            icon="check-circle"
            color="#22C55E"
          />

          <SummaryCard
            label="Outstanding"
            value={money(summary.outstanding)}
            icon="pending-actions"
            color="#F59E0B"
          />
        </View>

        <Pressable style={styles.addButton} onPress={openAddModal}>
          <MaterialIcons name="add" size={21} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Assign New Fee</Text>
        </Pressable>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Fee records</Text>
            <Text style={styles.sectionSubtitle}>
              Student-wise fee and payment details
            </Text>
          </View>

          <Pressable
            style={styles.refreshButton}
            onPress={() => void loadData()}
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
            <Text style={styles.stateText}>Loading fee records...</Text>
          </View>
        ) : error ? (
          <View style={styles.stateCard}>
            <Text style={styles.stateText}>{error}</Text>
            <Pressable
              style={styles.retryButton}
              onPress={() => void loadData()}
            >
              <Text style={styles.buttonText}>Retry</Text>
            </Pressable>
          </View>
        ) : fees.length === 0 ? (
          <View style={styles.stateCard}>
            <MaterialIcons
              name="receipt-long"
              size={36}
              color={AppTheme.colors.primaryLight}
            />
            <Text style={styles.emptyTitle}>No fee records yet</Text>
            <Text style={styles.stateText}>
              Assign a fee to a student to get started.
            </Text>
          </View>
        ) : (
          <View style={styles.feeList}>
            {fees.map((fee) => (
              <View key={fee.id} style={styles.feeCard}>
                <View style={styles.feeHeader}>
                  <View style={styles.feeIdentity}>
                    <View style={styles.feeIcon}>
                      <MaterialIcons
                        name="receipt"
                        size={20}
                        color={AppTheme.colors.primaryLight}
                      />
                    </View>

                    <View style={styles.feeDetails}>
                      <Text style={styles.feeTitle}>{fee.title}</Text>
                      <Text style={styles.feeStudent}>
                        {fee.studentName} · {fee.course}
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      { borderColor: statusColors[fee.status] },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusBadgeText,
                        { color: statusColors[fee.status] },
                      ]}
                    >
                      {statusLabel(fee.status)}
                    </Text>
                  </View>
                </View>

                <View style={styles.amountGrid}>
                  <View style={styles.amountItem}>
                    <Text style={styles.amountLabel}>Fee amount</Text>
                    <Text style={styles.amountValue}>
                      {money(fee.amount)}
                    </Text>
                  </View>

                  <View style={styles.amountItem}>
                    <Text style={styles.amountLabel}>Paid</Text>
                    <Text style={[styles.amountValue, { color: '#22C55E' }]}>
                      {money(fee.paidAmount)}
                    </Text>
                  </View>

                  <View style={styles.amountItem}>
                    <Text style={styles.amountLabel}>Balance</Text>
                    <Text style={[styles.amountValue, { color: '#F59E0B' }]}>
                      {money(fee.balanceAmount)}
                    </Text>
                  </View>
                </View>

                <View style={styles.feeFooter}>
                  <View>
                    <Text style={styles.dueLabel}>DUE DATE</Text>
                    <Text style={styles.dueDate}>{fee.dueDate}</Text>
                  </View>

                  {fee.balanceAmount > 0.001 ? (
                    <Pressable
                      style={styles.paymentButton}
                      onPress={() => openPaymentModal(fee)}
                    >
                      <MaterialIcons
                        name="payments"
                        size={16}
                        color="#FFFFFF"
                      />
                      <Text style={styles.paymentButtonText}>
                        Record payment
                      </Text>
                    </Pressable>
                  ) : (
                    <Text style={styles.paidText}>Fully paid</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        <Text style={styles.footer}>
          Payments are manually recorded and securely stored.
        </Text>
      </ScrollView>

      {/* ASSIGN FEE MODAL */}
      <Modal
        visible={addModal}
        transparent
        animationType="slide"
        onRequestClose={() => setAddModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Assign new fee</Text>
              <Pressable onPress={() => setAddModal(false)}>
                <MaterialIcons
                  name="close"
                  size={23}
                  color={AppTheme.colors.textSecondary}
                />
              </Pressable>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={styles.inputLabel}>Select student</Text>

              {students.length === 0 ? (
                <Text style={styles.stateText}>
                  No active students available.
                </Text>
              ) : (
                <View style={styles.studentChoices}>
                  {students.map((student) => (
                    <Pressable
                      key={student.id}
                      onPress={() => setSelectedStudentId(student.id)}
                      style={[
                        styles.studentChoice,
                        selectedStudentId === student.id &&
                          styles.studentChoiceSelected,
                      ]}
                    >
                      <Text
                        style={[
                          styles.studentChoiceText,
                          selectedStudentId === student.id &&
                            styles.selectedChoiceText,
                        ]}
                      >
                        {student.fullName}
                      </Text>
                      {selectedStudentId === student.id && (
                        <MaterialIcons
                          name="check-circle"
                          size={18}
                          color={AppTheme.colors.primaryLight}
                        />
                      )}
                    </Pressable>
                  ))}
                </View>
              )}

              {renderInput('Fee title', title, setTitle, 'e.g. Tuition Fee')}
              {renderInput('Amount (₹)', amount, setAmount, 'e.g. 15000', 'numeric')}
              {renderInput('Due date (YYYY-MM-DD)', dueDate, setDueDate, 'YYYY-MM-DD')}

              <Pressable
                disabled={saving || students.length === 0}
                onPress={handleCreateFee}
                style={[
                  styles.modalSubmit,
                  (saving || students.length === 0) && styles.disabledButton,
                ]}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.buttonText}>Assign fee</Text>
                )}
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* PAYMENT MODAL */}
      <Modal
        visible={paymentModal}
        transparent
        animationType="slide"
        onRequestClose={() => setPaymentModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Record payment</Text>
              <Pressable onPress={() => setPaymentModal(false)}>
                <MaterialIcons
                  name="close"
                  size={23}
                  color={AppTheme.colors.textSecondary}
                />
              </Pressable>
            </View>

            {selectedFee && (
              <Text style={styles.paymentInfo}>
                {selectedFee.studentName} · Balance {money(selectedFee.balanceAmount)}
              </Text>
            )}

            {renderInput(
              'Payment amount (₹)',
              paymentAmount,
              setPaymentAmount,
              'Enter amount',
              'numeric'
            )}

            {renderInput(
              'Payment date (YYYY-MM-DD)',
              paymentDate,
              setPaymentDate,
              'YYYY-MM-DD'
            )}

            {renderInput(
              'Reference (optional)',
              reference,
              setReference,
              'Transaction ID / receipt number'
            )}

            <Text style={styles.inputLabel}>Payment method</Text>

            <View style={styles.methodRow}>
              {methods.map((method) => (
                <Pressable
                  key={method.value}
                  onPress={() => setPaymentMethod(method.value)}
                  style={[
                    styles.methodButton,
                    paymentMethod === method.value &&
                      styles.methodButtonSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.methodText,
                      paymentMethod === method.value &&
                        styles.selectedChoiceText,
                    ]}
                  >
                    {method.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              disabled={saving}
              onPress={handleRecordPayment}
              style={[
                styles.modalSubmit,
                saving && styles.disabledButton,
              ]}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Save payment</Text>
              )}
            </Pressable>
          </View>
        </KeyboardAvoidingView>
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
    marginBottom: 23,
  },
  eyebrow: {
    color: AppTheme.colors.primaryLight,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.4,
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
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 17,
  },
  summaryCard: {
    flex: 1,
    minWidth: 0,
    padding: 10,
    minHeight: 111,
    backgroundColor: AppTheme.colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    justifyContent: 'center',
    gap: 7,
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '900',
  },
  summaryLabel: {
    color: AppTheme.colors.textMuted,
    fontSize: 9,
    fontWeight: '700',
  },
  addButton: {
    minHeight: 49,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    backgroundColor: AppTheme.colors.primary,
    borderRadius: 12,
    marginBottom: 26,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  feeList: {
    gap: 12,
  },
  feeCard: {
    padding: 14,
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: 16,
  },
  feeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 15,
  },
  feeIdentity: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  feeIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: '#292044',
    alignItems: 'center',
    justifyContent: 'center',
  },
  feeDetails: {
    flex: 1,
  },
  feeTitle: {
    color: AppTheme.colors.textPrimary,
    fontWeight: '800',
    fontSize: 13,
  },
  feeStudent: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 20,
  },
  statusBadgeText: {
    fontSize: 8,
    fontWeight: '900',
  },
  amountGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: AppTheme.colors.border,
  },
  amountItem: {
    flex: 1,
  },
  amountLabel: {
    color: AppTheme.colors.textMuted,
    fontSize: 9,
  },
  amountValue: {
    color: AppTheme.colors.textPrimary,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 5,
  },
  feeFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  dueLabel: {
    color: AppTheme.colors.textMuted,
    fontSize: 8,
    fontWeight: '800',
  },
  dueDate: {
    color: AppTheme.colors.textSecondary,
    fontSize: 11,
    marginTop: 3,
  },
  paymentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: AppTheme.colors.primary,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  paymentButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 10,
  },
  paidText: {
    color: '#22C55E',
    fontSize: 11,
    fontWeight: '800',
  },
  stateCard: {
    minHeight: 150,
    backgroundColor: AppTheme.colors.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 22,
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
    backgroundColor: AppTheme.colors.primary,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 9,
  },
  footer: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 22,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.72)',
  },
  modalCard: {
    maxHeight: '90%',
    padding: 21,
    paddingBottom: 30,
    backgroundColor: AppTheme.colors.backgroundElevated,
    borderTopLeftRadius: 23,
    borderTopRightRadius: 23,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  modalTitle: {
    color: AppTheme.colors.textPrimary,
    fontSize: 19,
    fontWeight: '900',
  },
  inputGroup: {
    marginTop: 15,
  },
  inputLabel: {
    color: AppTheme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 7,
  },
  input: {
    minHeight: 47,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    backgroundColor: AppTheme.colors.surface,
    borderRadius: 10,
    color: AppTheme.colors.textPrimary,
    fontSize: 13,
  },
  studentChoices: {
    gap: 7,
    marginTop: 5,
  },
  studentChoice: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: 9,
  },
  studentChoiceSelected: {
    borderColor: AppTheme.colors.primaryLight,
    backgroundColor: '#292044',
  },
  studentChoiceText: {
    color: AppTheme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  selectedChoiceText: {
    color: AppTheme.colors.primaryLight,
    fontWeight: '800',
  },
  paymentInfo: {
    color: AppTheme.colors.textSecondary,
    fontSize: 12,
    marginBottom: 6,
  },
  methodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 9,
  },
  methodButton: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: 9,
  },
  methodButtonSelected: {
    borderColor: AppTheme.colors.primaryLight,
    backgroundColor: '#292044',
  },
  methodText: {
    color: AppTheme.colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  modalSubmit: {
    minHeight: 49,
    marginTop: 23,
    backgroundColor: AppTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  disabledButton: {
    opacity: 0.5,
  },
});