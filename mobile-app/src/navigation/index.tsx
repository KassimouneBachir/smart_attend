import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Ionicons } from '@expo/vector-icons'
import { useAuthStore } from '@/store/auth.store'
import type { Student } from '@/types'

import LoginScreen from '@/screens/auth/LoginScreen'
import DashboardScreen from '@/screens/student/DashboardScreen'
import ModulesScreen from '@/screens/student/ModulesScreen'
import ModuleDetailScreen from '@/screens/student/ModuleDetailScreen'
import NotificationsScreen from '@/screens/student/NotificationsScreen'
import ProfileScreen from '@/screens/student/ProfileScreen'
import EnrollmentScreen from '@/screens/student/EnrollmentScreen'
import ScannerScreen from '@/screens/scanner/ScannerScreen'

// ─── Types ────────────────────────────────────────────────────────────────────
export type RootStackParams = {
  Auth: undefined
  App: undefined
}

export type AuthStackParams = {
  Login: undefined
}

export type TabParams = {
  Dashboard: undefined
  Modules: undefined
  Notifications: undefined
  Profile: undefined
}

export type AppStackParams = {
  Tabs: undefined
  ModuleDetail: { moduleId: string; moduleNom: string }
}

export type ScannerStackParams = {
  Scanner: undefined
}

export type EnrollStackParams = {
  Enrollment: undefined
}

// ─── Navigators ───────────────────────────────────────────────────────────────
const Root        = createNativeStackNavigator<RootStackParams>()
const AuthStack   = createNativeStackNavigator<AuthStackParams>()
const AppStack    = createNativeStackNavigator<AppStackParams>()
const ScanStack   = createNativeStackNavigator<ScannerStackParams>()
const EnrollStack = createNativeStackNavigator<EnrollStackParams>()
const Tab         = createBottomTabNavigator<TabParams>()

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
    </AuthStack.Navigator>
  )
}

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#0B1F4B',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          paddingBottom: 4, height: 60,
          borderTopWidth: 1, borderTopColor: '#E5E7EB',
          backgroundColor: '#fff',
        },
        tabBarLabelStyle: { fontSize: 11, marginBottom: 2, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => {
          type IoniconsName = React.ComponentProps<typeof Ionicons>['name']
          const icons: Record<string, [IoniconsName, IoniconsName]> = {
            Dashboard:     ['home',          'home-outline'],
            Modules:       ['layers',        'layers-outline'],
            Notifications: ['notifications', 'notifications-outline'],
            Profile:       ['person',        'person-outline'],
          }
          const [active, inactive] = icons[route.name] ?? ['ellipse', 'ellipse-outline']
          return <Ionicons name={focused ? active : inactive} size={size} color={color} />
        },
      })}
    >
      <Tab.Screen name="Dashboard"     component={DashboardScreen}     options={{ title: 'Accueil' }} />
      <Tab.Screen name="Modules"       component={ModulesScreen}       options={{ title: 'Modules' }} />
      <Tab.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Alertes' }} />
      <Tab.Screen name="Profile"       component={ProfileScreen}       options={{ title: 'Profil' }} />
    </Tab.Navigator>
  )
}

function StudentNavigator() {
  return (
    <AppStack.Navigator>
      <AppStack.Screen name="Tabs" component={TabNavigator} options={{ headerShown: false }} />
      <AppStack.Screen
        name="ModuleDetail"
        component={ModuleDetailScreen}
        options={({ route }) => ({ title: route.params.moduleNom })}
      />
    </AppStack.Navigator>
  )
}

function ScannerNavigator() {
  return (
    <ScanStack.Navigator screenOptions={{ headerShown: false }}>
      <ScanStack.Screen name="Scanner" component={ScannerScreen} />
    </ScanStack.Navigator>
  )
}

function EnrollNavigator() {
  return (
    <EnrollStack.Navigator screenOptions={{ headerShown: false }}>
      <EnrollStack.Screen name="Enrollment" component={EnrollmentScreen} />
    </EnrollStack.Navigator>
  )
}

function AppNavigator() {
  const user    = useAuthStore((s) => s.user)
  const student = user as Student | null

  const isTeacher      = user?.role === 'ENSEIGNANT' || user?.role === 'CAPTEUR'
  const needsEnrollment = user?.role === 'ETUDIANT' && student?.biometricEnrolled === false

  if (isTeacher)       return <ScannerNavigator />
  if (needsEnrollment) return <EnrollNavigator />
  return <StudentNavigator />
}

export default function RootNavigator() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  return (
    <NavigationContainer>
      <Root.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <Root.Screen name="App" component={AppNavigator} />
        ) : (
          <Root.Screen name="Auth" component={AuthNavigator} />
        )}
      </Root.Navigator>
    </NavigationContainer>
  )
}
