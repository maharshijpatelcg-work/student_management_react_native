import { useCallback, useState } from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useFocusEffect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppTheme } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { fetchDashboardStats, type StudentStats } from '@/services/dashboard-api';

type IconName = keyof typeof MaterialIcons.glyphMap;

type MetricItem = {
  label: string;
  value: string;
  note: string;
  icon: IconName;
  accent: string;
};

const shortcuts: {
  title: string;
  description: string;
  icon: IconName;
  href: '/students' | '/api' | '/profile';
}[] = [
  {
    title: 'Students',
    description: 'View student directory',
    icon: 'groups',
    href: '/students',
  },
  {
    title: 'API Center',
    description: 'Explore API integration',
    icon: 'cloud-sync',
    href: '/api',
  },
  {
    title: 'My Profile',
    description: 'View your profile',
    icon: 'account-circle',
    href: '/profile',
  },
];

function MetricCard({
  label,
  value,
  note,
  icon,
  accent,
}: MetricItem) {
  return (
    <View style={styles.metricCard}>
      <View style={styles.metricTop}>
        <View style={[styles.metricIcon, { backgroundColor: `${accent}18` }]}>
          <MaterialIcons name={icon} size={22} color={accent} />
        </View>

        <MaterialIcons
          name="more-horiz"
          size={22}
          color={AppTheme.colors.textMuted}
        />
      </View>

      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricNote}>{note}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const { user, isLoading: authLoading } = useAuth();
  const [stats, setStats] = useState<StudentStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState('');

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      if (authLoading || !user) {
        if (!authLoading) {
          setStats(null);
          setStatsError('');
        }

        setStatsLoading(authLoading);

        return () => {
          isActive = false;
        };
      }

      setStatsLoading(true);
      setStatsError('');

      fetchDashboardStats()
        .then((data) => {
          if (isActive) {
            setStats(data);
          }
        })
        .catch((error: unknown) => {
          console.error('Dashboard statistics error:', error);

          if (isActive) {
            setStatsError(
              error instanceof Error
                ? error.message
                : 'Unable to load dashboard statistics.'
            );
          }
        })
        .finally(() => {
          if (isActive) {
            setStatsLoading(false);
          }
        });

      return () => {
        isActive = false;
      };
    }, [authLoading, user])
  );

  const metrics: MetricItem[] = [
    {
      label: 'Total Students',
      value: statsError ? '—' : statsLoading && !stats ? '...' : stats ? String(stats.totalStudents) : '—',
      note: statsError ? 'Data unavailable' : 'Across your institute',
      icon: 'groups',
      accent: '#A78BFA',
    },
    {
      label: 'Active Students',
      value: statsError ? '—' : statsLoading && !stats ? '...' : stats ? String(stats.activeStudents) : '—',
      note: statsError ? 'Data unavailable' : 'Currently active',
      icon: 'verified-user',
      accent: '#22C55E',
    },
    {
      label: 'Inactive Students',
      value: statsError ? '—' : statsLoading && !stats ? '...' : stats ? String(stats.inactiveStudents) : '—',
      note: statsError ? 'Data unavailable' : 'Currently inactive',
      icon: 'person-off',
      accent: '#F59E0B',
    },
    {
      label: 'Attendance',
      value: '—',
      note: 'Attendance module not connected',
      icon: 'fact-check',
      accent: '#38BDF8',
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View style={styles.brandSection}>
            <View style={styles.logo}>
              <MaterialIcons name="school" size={25} color="#FFFFFF" />
            </View>

            <View>
              <Text style={styles.brandName}>Insteva</Text>
              <Text style={styles.brandCaption}>INSTITUTE WORKSPACE</Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            style={styles.profileButton}
            onPress={() => router.push('/profile')}
          >
            <MaterialIcons
              name="person-outline"
              size={25}
              color={AppTheme.colors.textPrimary}
            />
          </Pressable>
        </View>

        <View style={styles.headingSection}>
          <Text style={styles.eyebrow}>YOUR WORKSPACE</Text>
          <Text style={styles.heading}>Dashboard</Text>
          <Text style={styles.subtitle}>
            Your institute, organized in one place.
          </Text>
        </View>

        <View style={styles.heroCard}>
          <View style={styles.heroContent}>
            <View style={styles.heroBadge}>
              <MaterialIcons
                name="auto-awesome"
                size={13}
                color="#E9D5FF"
              />
              <Text style={styles.heroBadgeText}>WELCOME TO INSTEvA</Text>
            </View>

            <Text style={styles.heroTitle}>
              Smarter institutions.{'\n'}Better experiences.
            </Text>

            <Text style={styles.heroSubtitle}>
              Manage your institute with one connected workspace.
            </Text>

            <Pressable
              style={({ pressed }) => [
                styles.heroButton,
                pressed && styles.pressed,
              ]}
              onPress={() => router.push('/students')}
            >
              <Text style={styles.heroButtonText}>Explore students</Text>
              <MaterialIcons
                name="arrow-forward"
                size={17}
                color="#FFFFFF"
              />
            </Pressable>
          </View>

          <View style={styles.heroDecoration}>
            <MaterialIcons
              name="school"
              size={100}
              color="rgba(255,255,255,0.12)"
            />
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Institute overview</Text>
            <Text style={styles.sectionSubtitle}>
              Your key performance indicators
            </Text>
          </View>

          <View style={styles.liveBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.liveBadgeText}>OVERVIEW</Text>
          </View>
        </View>

        <View style={styles.metricsGrid}>
          {metrics.map((metric) => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </View>

        <View style={styles.dataNotice}>
          <MaterialIcons
            name="info-outline"
            color={AppTheme.colors.primaryLight}
            size={19}
          />

          <Text style={styles.dataNoticeText}>
            {statsError
              ? `Unable to load student metrics: ${statsError}`
              : statsLoading
                ? 'Loading student metrics from your institute database...'
                : 'Student counts are synced from your institute database.'}
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Quick access</Text>
            <Text style={styles.sectionSubtitle}>
              Navigate your workspace
            </Text>
          </View>
        </View>

        <View style={styles.shortcuts}>
          {shortcuts.map((item) => (
            <Pressable
              key={item.title}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.shortcutCard,
                pressed && styles.pressed,
              ]}
              onPress={() => router.push(item.href)}
            >
              <View style={styles.shortcutIcon}>
                <MaterialIcons
                  name={item.icon}
                  size={24}
                  color={AppTheme.colors.primaryLight}
                />
              </View>

              <View style={styles.shortcutContent}>
                <Text style={styles.shortcutTitle}>{item.title}</Text>
                <Text style={styles.shortcutDescription}>
                  {item.description}
                </Text>
              </View>

              <MaterialIcons
                name="chevron-right"
                size={23}
                color={AppTheme.colors.textMuted}
              />
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Recent activity</Text>
            <Text style={styles.sectionSubtitle}>
              Updates from your institute
            </Text>
          </View>
        </View>

        <View style={styles.emptyActivity}>
          <View style={styles.emptyIcon}>
            <MaterialIcons
              name="notifications-none"
              size={30}
              color={AppTheme.colors.primaryLight}
            />
          </View>

          <Text style={styles.emptyTitle}>Nothing to report yet</Text>

          <Text style={styles.emptyDescription}>
            Your student, attendance and payment updates will appear here
            once those modules are connected.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerBrand}>INSTEvA</Text>
          <Text style={styles.footerText}>
            Smarter Institutions. Better Experiences.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: AppTheme.colors.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 35,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 34,
  },
  brandSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  logo: {
    height: 45,
    width: 45,
    borderRadius: 14,
    backgroundColor: AppTheme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandName: {
    color: AppTheme.colors.textPrimary,
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  brandCaption: {
    color: AppTheme.colors.primaryLight,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginTop: 3,
  },
  profileButton: {
    height: 43,
    width: 43,
    borderRadius: 14,
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headingSection: {
    marginBottom: 23,
  },
  eyebrow: {
    color: AppTheme.colors.primaryLight,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: 9,
  },
  heading: {
    color: AppTheme.colors.textPrimary,
    fontSize: 31,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  subtitle: {
    color: AppTheme.colors.textSecondary,
    fontSize: 13,
    marginTop: 7,
  },
  heroCard: {
    minHeight: 242,
    backgroundColor: AppTheme.colors.primaryDark,
    borderRadius: 22,
    padding: 21,
    marginBottom: 30,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  heroContent: {
    zIndex: 2,
    alignItems: 'flex-start',
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 16,
  },
  heroBadgeText: {
    color: '#E9D5FF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 31,
    maxWidth: 270,
  },
  heroSubtitle: {
    color: '#E9D5FF',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 9,
    maxWidth: 250,
  },
  heroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#6D28D9',
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 11,
    marginTop: 19,
  },
  heroButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  heroDecoration: {
    position: 'absolute',
    right: -13,
    bottom: 4,
    transform: [{ rotate: '-15deg' }],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
    marginTop: 4,
  },
  sectionTitle: {
    color: AppTheme.colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: AppTheme.colors.textMuted,
    fontSize: 11,
    marginTop: 5,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: AppTheme.colors.surface,
    borderColor: AppTheme.colors.border,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  statusDot: {
    height: 6,
    width: 6,
    borderRadius: 3,
    backgroundColor: AppTheme.colors.primaryLight,
  },
  liveBadgeText: {
    color: AppTheme.colors.textSecondary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  metricCard: {
    width: '48%',
    minHeight: 157,
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: 17,
    padding: 15,
  },
  metricTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  metricIcon: {
    height: 39,
    width: 39,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricValue: {
    color: AppTheme.colors.textPrimary,
    fontSize: 27,
    fontWeight: '800',
  },
  metricLabel: {
    color: AppTheme.colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 3,
  },
  metricNote: {
    color: AppTheme.colors.textMuted,
    fontSize: 9,
    marginTop: 6,
  },
  dataNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#171326',
    borderColor: '#393052',
    borderWidth: 1,
    borderRadius: 13,
    padding: 13,
    marginTop: 14,
    marginBottom: 28,
  },
  dataNoticeText: {
    color: AppTheme.colors.textSecondary,
    fontSize: 11,
    lineHeight: 17,
    flex: 1,
  },
  shortcuts: {
    gap: 11,
    marginBottom: 28,
  },
  shortcutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: 15,
    padding: 14,
  },
  shortcutIcon: {
    height: 43,
    width: 43,
    borderRadius: 13,
    backgroundColor: '#292044',
    justifyContent: 'center',
    alignItems: 'center',
  },
  shortcutContent: {
    flex: 1,
    marginLeft: 13,
  },
  shortcutTitle: {
    color: AppTheme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  shortcutDescription: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
    marginTop: 4,
  },
  pressed: {
    opacity: 0.75,
  },
  emptyActivity: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppTheme.colors.surface,
    borderWidth: 1,
    borderColor: AppTheme.colors.border,
    borderRadius: 18,
    paddingHorizontal: 24,
    paddingVertical: 25,
  },
  emptyIcon: {
    height: 55,
    width: 55,
    borderRadius: 18,
    backgroundColor: '#292044',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 13,
  },
  emptyTitle: {
    color: AppTheme.colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  emptyDescription: {
    color: AppTheme.colors.textMuted,
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 8,
  },
  footer: {
    alignItems: 'center',
    paddingTop: 29,
  },
  footerBrand: {
    color: AppTheme.colors.primaryLight,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
  },
  footerText: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
    marginTop: 6,
  },
});
