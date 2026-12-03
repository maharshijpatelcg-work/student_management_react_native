import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  ActivityIndicator,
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
  fetchInstituteReport,
  type InstituteReport,
  type ReportTrend,
} from '@/services/reports-api';

function getToday(): string {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function shiftDate(value: string, days: number): string {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + days);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function money(value: number): string {
  return `₹${Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })}`;
}

function displayDay(value: string): string {
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    weekday: 'short',
  });
}

function MetricCard({
  title,
  value,
  subtitle,
  icon,
  color,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  color: string;
}) {
  return (
    <View style={styles.metricCard}>
      <View style={[styles.metricIcon, { backgroundColor: `${color}20` }]}>
        <MaterialIcons name={icon} size={21} color={color} />
      </View>

      <Text style={styles.metricTitle}>{title}</Text>
      <Text style={[styles.metricValue, { color }]} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.metricSubtitle}>{subtitle}</Text>
    </View>
  );
}

function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionSubtitle}>{subtitle}</Text>
    </View>
  );
}

function TrendRow({ item }: { item: ReportTrend }) {
  const attendanceTotal =
    item.present + item.absent + item.late + item.leave;

  const attended = item.present + item.late;

  const percentage =
    attendanceTotal > 0
      ? Math.round((attended / attendanceTotal) * 100)
      : 0;

  return (
    <View style={styles.trendRow}>
      <View style={styles.trendTop}>
        <Text style={styles.trendDate}>{displayDay(item.date)}</Text>
        <Text style={styles.trendRate}>{percentage}% attendance</Text>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${percentage}%` },
          ]}
        />
      </View>

      <View style={styles.trendBottom}>
        <Text style={styles.trendDetail}>
          Present {item.present} · Absent {item.absent} · Late {item.late}
        </Text>
        <Text style={styles.trendCollection}>
          {money(item.collectedAmount)}
        </Text>
      </View>
    </View>
  );
}

export default function ReportsScreen() {
  const today = getToday();
  const initialFrom = shiftDate(today, -6);

  const [fromInput, setFromInput] = useState(initialFrom);
  const [toInput, setToInput] = useState(today);

  const [fromDate, setFromDate] = useState(initialFrom);
  const [toDate, setToDate] = useState(today);

  const [report, setReport] = useState<InstituteReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setLoading(true);
      setError('');

      fetchInstituteReport(fromDate, toDate)
        .then((data) => {
          if (active) setReport(data);
        })
        .catch((err: unknown) => {
          if (active) {
            setError(
              err instanceof Error
                ? err.message
                : 'Unable to load institute reports.'
            );
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });

      return () => {
        active = false;
      };
    }, [fromDate, toDate, reloadKey])
  );

  const applyRange = () => {
    setFromDate(fromInput.trim());
    setToDate(toInput.trim());
  };

  const resetRange = () => {
    const current = getToday();
    const start = shiftDate(current, -6);

    setFromInput(start);
    setToInput(current);
    setFromDate(start);
    setToDate(current);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>INSTITUTE INSIGHTS</Text>
            <Text style={styles.heading}>Reports</Text>
            <Text style={styles.subtitle}>
              Your institute performance at a glance.
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <MaterialIcons
              name="analytics"
              size={26}
              color={AppTheme.colors.primaryLight}
            />
          </View>
        </View>

        <View style={styles.filterCard}>
          <Text style={styles.filterTitle}>Report date range</Text>

          <View style={styles.dateInputs}>
            <View style={styles.dateInputGroup}>
              <Text style={styles.inputLabel}>From</Text>
              <TextInput
                value={fromInput}
                onChangeText={setFromInput}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={AppTheme.colors.textMuted}
                style={styles.dateInput}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.dateInputGroup}>
              <Text style={styles.inputLabel}>To</Text>
              <TextInput
                value={toInput}
                onChangeText={setToInput}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={AppTheme.colors.textMuted}
                style={styles.dateInput}
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.filterActions}>
            <Pressable style={styles.applyButton} onPress={applyRange}>
              <MaterialIcons name="filter-list" size={18} color="#FFFFFF" />
              <Text style={styles.applyButtonText}>Apply range</Text>
            </Pressable>

            <Pressable style={styles.resetButton} onPress={resetRange}>
              <Text style={styles.resetButtonText}>Last 7 days</Text>
            </Pressable>
          </View>
        </View>

        {loading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator color={AppTheme.colors.primaryLight} />
            <Text style={styles.stateText}>Generating institute report...</Text>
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
              onPress={() => setReloadKey((value) => value + 1)}
            >
              <Text style={styles.retryText}>Retry report</Text>
            </Pressable>
          </View>
        ) : report ? (
          <>
            <SectionTitle
              title="Student overview"
              subtitle="Current institute enrollment"
            />

            <View style={styles.metricGrid}>
              <MetricCard
                title="Total students"
                value={String(report.students.totalStudents)}
                subtitle="All records"
                icon="groups"
                color="#A78BFA"
              />

              <MetricCard
                title="Active"
                value={String(report.students.activeStudents)}
                subtitle="Currently active"
                icon="check-circle"
                color="#22C55E"
              />

              <MetricCard
                title="Inactive"
                value={String(report.students.inactiveStudents)}
                subtitle="Currently inactive"
                icon="person-off"
                color="#F59E0B"
              />
            </View>

            <SectionTitle
              title="Attendance analytics"
              subtitle="Selected reporting period"
            />

            <View style={styles.attendanceCard}>
              <View style={styles.attendanceHero}>
                <View>
                  <Text style={styles.attendanceLabel}>
                    Attendance rate
                  </Text>
                  <Text style={styles.attendanceValue}>
                    {report.attendance.attendanceRate}%
                  </Text>
                </View>

                <View style={styles.attendanceIcon}>
                  <MaterialIcons
                    name="fact-check"
                    size={28}
                    color="#38BDF8"
                  />
                </View>
              </View>

              <View style={styles.attendanceCounts}>
                {([
                  ['Present', report.attendance.present, '#22C55E'],
                  ['Absent', report.attendance.absent, '#EF4444'],
                  ['Late', report.attendance.late, '#F59E0B'],
                  ['Leave', report.attendance.leave, '#38BDF8'],
                ] as const).map(([label, value, color]) => (
                  <View key={label} style={styles.attendanceCount}>
                    <View style={[styles.legendDot, { backgroundColor: color }]} />
                    <Text style={styles.attendanceCountLabel}>{label}</Text>
                    <Text style={styles.attendanceCountValue}>{value}</Text>
                  </View>
                ))}
              </View>

              <Text style={styles.markedText}>
                {report.attendance.totalMarked} attendance records marked
              </Text>
            </View>

            <SectionTitle
              title="Financial overview"
              subtitle="Institute fee records and collections"
            />

            <View style={styles.metricGrid}>
              <MetricCard
                title="Total assigned"
                value={money(report.fees.totalAssigned)}
                subtitle="All fee records"
                icon="receipt-long"
                color="#A78BFA"
              />

              <MetricCard
                title="Collected"
                value={money(report.fees.totalCollected)}
                subtitle="All-time payments"
                icon="check-circle"
                color="#22C55E"
              />

              <MetricCard
                title="Outstanding"
                value={money(report.fees.outstandingAmount)}
                subtitle="Remaining balance"
                icon="pending-actions"
                color="#F59E0B"
              />

              <MetricCard
                title="Period collection"
                value={money(report.fees.collectedInRange)}
                subtitle="Payments in selected dates"
                icon="payments"
                color="#38BDF8"
              />
            </View>

            <SectionTitle
              title="Daily trends"
              subtitle="Attendance and fee collections"
            />

            <View style={styles.trendCard}>
              {report.trends.map((item) => (
                <TrendRow key={item.date} item={item} />
              ))}

              {report.trends.length === 0 && (
                <Text style={styles.stateText}>No trend data available.</Text>
              )}
            </View>

            <Text style={styles.footer}>
              Report data is retrieved from your institute database.
            </Text>
          </>
        ) : null}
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
    marginBottom: 22,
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
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterCard: {
    padding: 15,
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: 15,
    marginBottom: 25,
  },
  filterTitle: {
    color: AppTheme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 13,
  },
  dateInputs: {
    flexDirection: 'row',
    gap: 9,
  },
  dateInputGroup: {
    flex: 1,
  },
  inputLabel: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 6,
  },
  dateInput: {
    minHeight: 43,
    paddingHorizontal: 10,
    color: AppTheme.colors.textPrimary,
    fontSize: 11,
    backgroundColor: AppTheme.colors.backgroundElevated,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: 9,
  },
  filterActions: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 12,
  },
  applyButton: {
    flex: 1,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderRadius: 9,
    backgroundColor: AppTheme.colors.primary,
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  resetButton: {
    minHeight: 42,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 9,
    backgroundColor: '#292044',
  },
  resetButtonText: {
    color: AppTheme.colors.primaryLight,
    fontSize: 10,
    fontWeight: '800',
  },
  sectionHeader: {
    marginBottom: 13,
    marginTop: 2,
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
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 25,
  },
  metricCard: {
    width: '48%',
    minHeight: 138,
    padding: 13,
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: 15,
    justifyContent: 'center',
  },
  metricIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    marginBottom: 10,
  },
  metricTitle: {
    color: AppTheme.colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  metricValue: {
    fontSize: 19,
    fontWeight: '900',
    marginTop: 5,
  },
  metricSubtitle: {
    color: AppTheme.colors.textMuted,
    fontSize: 9,
    marginTop: 4,
  },
  attendanceCard: {
    padding: 16,
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: 16,
    marginBottom: 25,
  },
  attendanceHero: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 17,
    borderBottomWidth: 1,
    borderBottomColor: AppTheme.colors.border,
  },
  attendanceLabel: {
    color: AppTheme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  attendanceValue: {
    color: '#38BDF8',
    fontSize: 33,
    fontWeight: '900',
    marginTop: 5,
  },
  attendanceIcon: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: '#102A3A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  attendanceCounts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 13,
    marginTop: 16,
  },
  attendanceCount: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  attendanceCountLabel: {
    flex: 1,
    color: AppTheme.colors.textSecondary,
    fontSize: 10,
  },
  attendanceCountValue: {
    color: AppTheme.colors.textPrimary,
    fontSize: 12,
    fontWeight: '800',
  },
  markedText: {
    color: AppTheme.colors.textMuted,
    fontSize: 9,
    marginTop: 16,
  },
  trendCard: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    backgroundColor: AppTheme.colors.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
  },
  trendRow: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: AppTheme.colors.border,
  },
  trendTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  trendDate: {
    color: AppTheme.colors.textPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
  trendRate: {
    color: AppTheme.colors.primaryLight,
    fontSize: 10,
    fontWeight: '800',
  },
  progressTrack: {
    height: 7,
    overflow: 'hidden',
    backgroundColor: AppTheme.colors.backgroundElevated,
    borderRadius: 5,
  },
  progressFill: {
    height: 7,
    backgroundColor: AppTheme.colors.primary,
    borderRadius: 5,
  },
  trendBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  trendDetail: {
    flex: 1,
    color: AppTheme.colors.textMuted,
    fontSize: 9,
  },
  trendCollection: {
    color: '#22C55E',
    fontSize: 10,
    fontWeight: '800',
  },
  stateCard: {
    minHeight: 150,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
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
  retryButton: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    backgroundColor: AppTheme.colors.primary,
    borderRadius: 9,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  footer: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 22,
  },
});