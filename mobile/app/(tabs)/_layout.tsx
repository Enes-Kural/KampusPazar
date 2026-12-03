import { Redirect, Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../../src/context/AuthContext';

export default function TabLayout() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' }}>
        <ActivityIndicator size="large" color="#0f172a" />
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#173b35',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarStyle: {
          height: 68,
          paddingTop: 6,
          paddingBottom: 8,
          backgroundColor: '#ffffff',
          borderTopColor: '#e7eeea',
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        headerStyle: { backgroundColor: '#fff' },
        headerShadowVisible: false,
        headerTitleStyle: { fontWeight: '800', color: '#173b35' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Keşfet',
          tabBarIcon: ({ color, size }) => <Ionicons name="search" size={size} color={typeof color === 'string' ? color : '#94a3b8'} />,
        }}
      />
      <Tabs.Screen
        name="upload"
        options={{
          title: 'Not Yükle',
          tabBarIcon: ({ color, size }) => <Ionicons name="cloud-upload-outline" size={size} color={typeof color === 'string' ? color : '#94a3b8'} />,
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Kitaplığım',
          tabBarIcon: ({ color, size }) => <Ionicons name="bookmark-outline" size={size} color={typeof color === 'string' ? color : '#94a3b8'} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profilim',
          tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" size={size} color={typeof color === 'string' ? color : '#94a3b8'} />,
        }}
      />
    </Tabs>
  );
}
