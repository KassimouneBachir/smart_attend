import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Ionicons } from '@expo/vector-icons'
import { useAuthStore } from '@/store/auth.store'

import LoginScreen from '@/screens/auth/LoginScreen'
import DashboardScreen from '@/screens/student/DashboardScreen'
import HistoryScreen from '@/screens/student/HistoryScreen'
import ModuleDetailScreen from '@/screens/student/ModuleDetailScreen'
import NotificationsScreen from '@/screens/student/NotificationsScreen'
import ProfileScreen from '@/screens/student/ProfileScreen'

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
  History: undefined
  Notifications: undefined
  Profile: undefined
}

export type AppStackParams = {
  Tabs: undefined
  ModuleDetail: { moduleId: string; moduleNom: string }
}

// ─── Navigators ───────────────────────────────────────────────────────────────
const Root = createNativeStackNavigator<RootStackParams>()
const AuthStack = createNativeStackNavigator<AuthStackParams>()
const AppStack = createNativeStackNavigator<AppStackParams>()
const Tab = createBottomTabNavigator<TabParams>()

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
            History:       ['time',          'time-outline'],
            Notifications: ['notifications', 'notifications-outline'],
            Profile:       ['person',        'person-outline'],
          }
          const [active, inactive] = icons[route.name] ?? ['ellipse', 'ellipse-outline']
          return <Ionicons name={focused ? active : inactive} size={size} color={color} />
        },
      })}
    >
      <Tab.Screen name="Dashboard"     component={DashboardScreen}     options={{ title: 'Accueil' }} />
      <Tab.Screen name="History"       component={HistoryScreen}       options={{ title: 'Historique' }} />
      <Tab.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Alertes' }} />
      <Tab.Screen name="Profile"       component={ProfileScreen}       options={{ title: 'Profil' }} />
    </Tab.Navigator>
  )
}

function AppNavigator() {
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
