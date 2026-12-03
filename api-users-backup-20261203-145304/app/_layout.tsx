import { useEffect } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import {
  DrawerContentScrollView,
  DrawerItem,
} from '@react-navigation/drawer';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Drawer } from 'expo-router/drawer';
import { router, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AppTheme } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/context/auth-context';

export const unstable_settings = {
  anchor: '(tabs)',
};

type DrawerRoute = {
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  href: '/' | '/students' | '/api' | '/profile' | '/reports' | '/teachers';
};

const drawerRoutes: DrawerRoute[] = [
  { label: 'Dashboard', icon: 'dashboard', href: '/' },
  { label: 'Students', icon: 'groups', href: '/students' },
  { label: 'API Center', icon: 'cloud-download', href: '/api' },
  { label: 'Teachers', icon: 'supervisor-account', href: '/teachers' },
  { label: 'Reports', icon: 'assessment', href: '/reports' },
  { label: 'My Profile', icon: 'person', href: '/profile' },
];

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: AppTheme.colors.primary,
    background: AppTheme.colors.background,
    card: AppTheme.colors.surface,
    text: AppTheme.colors.textPrimary,
    border: AppTheme.colors.border,
    notification: AppTheme.colors.danger,
  },
};

function AppDrawerContent(props: any) {
  const pathname = usePathname();
  const isLoginRoute = pathname === '/login';

  const openRoute = (href: DrawerRoute['href']) => {
    props.navigation.closeDrawer();
    router.push(href as never);
  };

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={styles.drawerContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.drawerHeader}>
        <View style={styles.logoContainer}>
          <MaterialIcons name="school" size={29} color="#FFFFFF" />
        </View>

        <Text style={styles.drawerTitle}>Insteva</Text>
        <Text style={styles.drawerSubtitle}>
          SMARTER INSTITUTIONS. BETTER EXPERIENCES.
        </Text>
      </View>

      <Text style={styles.sectionLabel}>WORKSPACE</Text>

      {drawerRoutes.map((route) => {
        const focused =
          pathname === route.href ||
          (route.href === '/' && pathname === '/index');

        return (
          <DrawerItem
            key={route.href}
            label={route.label}
            focused={focused}
            onPress={() => openRoute(route.href)}
            activeTintColor={AppTheme.colors.primaryLight}
            inactiveTintColor={AppTheme.colors.textSecondary}
            activeBackgroundColor="#292044"
            labelStyle={styles.drawerLabel}
            style={styles.drawerItem}
            icon={({ color, size }) => (
              <MaterialIcons name={route.icon} size={size} color={color} />
            )}
          />
        );
      })}

      <View style={styles.drawerFooter}>
        <View style={styles.footerIcon}>
          <MaterialIcons
            name="verified-user"
            size={18}
            color={AppTheme.colors.success}
          />
        </View>

        <View>
          <Text style={styles.footerTitle}>Insteva Workspace</Text>
          <Text style={styles.footerText}>Version 1.0.0</Text>
        </View>
      </View>
    </DrawerContentScrollView>
  );
}

function RootNavigator() {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();
  const isLoginRoute = pathname === '/login';

  useEffect(() => {
    if (isLoading) {
      return;
    }

    const isLoginRoute = pathname === '/login';

    if (!user && !isLoginRoute) {
      router.replace('/login');
    } else if (user && isLoginRoute) {
      router.replace('/');
    }
  }, [isLoading, user, isLoginRoute]);

  const showBootScreen =
    isLoading ||
    (!user && !isLoginRoute) ||
    (!!user && isLoginRoute);

  return (
    <View style={styles.navigatorContainer}>
      <Drawer
        drawerContent={
          user
            ? (props) => <AppDrawerContent {...props} />
            : () => null
        }
        screenOptions={{
          swipeEnabled: Boolean(user),

          headerStyle: {
            backgroundColor: AppTheme.colors.background,
          },
          headerTintColor: AppTheme.colors.textPrimary,
          headerTitleStyle: {
            fontSize: 17,
            fontWeight: '800',
          },
          headerShadowVisible: false,
          headerTitleAlign: 'left',

          drawerStyle: {
            backgroundColor: AppTheme.colors.backgroundElevated,
            width: 300,
            borderRightWidth: 1,
            borderRightColor: AppTheme.colors.border,
          },
          drawerActiveTintColor: AppTheme.colors.primaryLight,
          drawerInactiveTintColor: AppTheme.colors.textSecondary,
          drawerActiveBackgroundColor: '#292044',

          sceneStyle: {
            backgroundColor: AppTheme.colors.background,
          },
        }}
      >
        <Drawer.Screen
          name="login"
          options={{
            headerShown: false,
            drawerItemStyle: { display: 'none' },
            swipeEnabled: false,
          }}
        />

        <Drawer.Screen
          name="(tabs)"
          options={{
            drawerLabel: 'Dashboard',
            title: 'Insteva',
            drawerItemStyle: user ? undefined : { display: 'none' },
          }}
        />

        <Drawer.Screen
          name="profile"
          options={{
            drawerLabel: 'My Profile',
            title: 'My Profile',
            drawerItemStyle: user ? undefined : { display: 'none' },
          }}
        />
      <Drawer.Screen
        name="reports"
        options={{
          drawerLabel: 'Reports',
          title: 'Reports & Analytics',
        }}
      />            <Drawer.Screen
        name="teachers"
        options={{
          drawerLabel: 'Teachers',
          title: 'Teacher Management',
        }}
      />
</Drawer>

      {showBootScreen && (
        <View style={styles.bootScreen}>
          <View style={styles.bootLogo}>
            <MaterialIcons name="school" size={38} color="#FFFFFF" />
          </View>

          <Text style={styles.bootTitle}>Insteva</Text>
          <Text style={styles.bootSubtitle}>
            SMARTER INSTITUTIONS. BETTER EXPERIENCES.
          </Text>

          <ActivityIndicator
            size="small"
            color={AppTheme.colors.primaryLight}
            style={styles.bootIndicator}
          />
        </View>
      )}
    </View>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <AuthProvider>
        <ThemeProvider value={navigationTheme}>
          <RootNavigator />
          <StatusBar style="light" />
        </ThemeProvider>
      </AuthProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AppTheme.colors.background,
  },
  navigatorContainer: {
    flex: 1,
    backgroundColor: AppTheme.colors.background,
  },
  drawerContent: {
    flexGrow: 1,
    paddingTop: 0,
  },
  drawerHeader: {
    paddingHorizontal: 21,
    paddingTop: 34,
    paddingBottom: 27,
    borderBottomWidth: 1,
    borderBottomColor: AppTheme.colors.border,
    marginBottom: 23,
  },
  logoContainer: {
    width: 55,
    height: 55,
    borderRadius: 17,
    backgroundColor: AppTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 17,
  },
  drawerTitle: {
    color: AppTheme.colors.textPrimary,
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  drawerSubtitle: {
    color: AppTheme.colors.primaryLight,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 7,
  },
  sectionLabel: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.6,
    marginLeft: 20,
    marginBottom: 9,
  },
  drawerItem: {
    borderRadius: 13,
    marginHorizontal: 12,
    marginVertical: 4,
  },
  drawerLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  drawerFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 'auto',
    marginHorizontal: 17,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: AppTheme.colors.border,
  },
  footerIcon: {
    width: 37,
    height: 37,
    backgroundColor: AppTheme.colors.surface,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerTitle: {
    color: AppTheme.colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  footerText: {
    color: AppTheme.colors.textMuted,
    fontSize: 10,
    marginTop: 3,
  },
  bootScreen: {
    ...StyleSheet.absoluteFill,
    backgroundColor: AppTheme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  bootLogo: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: AppTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bootTitle: {
    color: AppTheme.colors.textPrimary,
    fontSize: 29,
    fontWeight: '900',
    marginTop: 15,
  },
  bootSubtitle: {
    color: AppTheme.colors.primaryLight,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 7,
  },
  bootIndicator: {
    marginTop: 27,
  },
});
