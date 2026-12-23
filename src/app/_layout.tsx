import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { TasksProvider } from '@/context/TasksContext';

/**
 * Root navigation layout for TaskMate.
 */
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <TasksProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: Colors.surface },
            headerTintColor: Colors.textPrimary,
            headerTitleStyle: { fontWeight: '600' },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: Colors.background },
          }}
        >
          <Stack.Screen
            name="index"
            options={{
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="create-task"
            options={{
              title: 'Create Task',
            }}
          />
          <Stack.Screen
            name="edit-task/[id]"
            options={{
              title: 'Edit Task',
            }}
          />
          <Stack.Screen
            name="settings"
            options={{
              title: 'Settings',
            }}
          />
          <Stack.Screen
            name="about"
            options={{
              title: 'About TaskMate',
            }}
          />
        </Stack>
      </TasksProvider>
    </SafeAreaProvider>
  );
}
