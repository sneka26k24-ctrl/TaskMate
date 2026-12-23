import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { ComponentProps } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Radius, Spacing } from '@/constants/theme';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

/**
 * App information screen for TaskMate.
 */
export default function AboutScreen() {
  const appVersion = Constants.expoConfig?.version;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.appIcon}>
            <Ionicons name="checkmark-done" size={30} color={Colors.primary} />
          </View>
          <Text style={styles.appName}>TaskMate</Text>
          <Text style={styles.tagline}>Your friendly daily task manager</Text>
          <Text style={styles.version}>
            {appVersion ? `Version ${appVersion}` : 'Version unavailable'}
          </Text>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.sectionHeading}>
            <View style={styles.sectionIcon}>
              <Ionicons
                name="sparkles-outline"
                size={18}
                color={Colors.primary}
              />
            </View>
            <Text style={styles.sectionTitle}>What TaskMate does</Text>
          </View>
          <Text style={styles.description}>
            TaskMate helps you organize your day in one simple place. Create
            tasks, set due dates and priorities, and keep track of what you have
            completed.
          </Text>
          <View style={styles.featureList}>
            <FeatureRow
              icon="calendar-outline"
              label="Plan tasks with due dates and priorities"
            />
            <FeatureRow
              icon="search-outline"
              label="Find tasks with search and filters"
            />
            <FeatureRow
              icon="phone-portrait-outline"
              label="Keep your task list saved on this device"
            />
          </View>
        </View>

        <Pressable
          onPress={() => router.replace('/')}
          android_ripple={{ color: Colors.primaryDark }}
          style={({ pressed }) => [
            styles.homeButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Back to Home"
        >
          <Ionicons name="home-outline" size={18} color={Colors.white} />
          <Text style={styles.homeButtonText}>Back to Home</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function FeatureRow({ icon, label }: { icon: IoniconName; label: string }) {
  return (
    <View style={styles.featureRow}>
      <Ionicons name={icon} size={17} color={Colors.success} />
      <Text style={styles.featureText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  heroCard: {
    alignItems: 'center',
    backgroundColor: Colors.surfaceSubtle,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    padding: Spacing.lg,
  },
  appIcon: {
    width: 64,
    height: 64,
    borderRadius: Radius.lg,
    backgroundColor: Colors.accentSurface,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  appName: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  tagline: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },
  version: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primary,
    backgroundColor: Colors.accentSurface,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: Spacing.md,
  },
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.accentLight,
    padding: Spacing.md,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: Spacing.sm,
  },
  sectionIcon: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: Colors.accentSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textSecondary,
  },
  featureList: {
    gap: 12,
    marginTop: Spacing.md,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featureText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textPrimary,
  },
  homeButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
  },
  homeButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.white,
  },
  pressed: {
    opacity: 0.8,
  },
});
