import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

interface SummaryCardProps {
  label: string;
  count: number;
  icon: IoniconName;
  iconColor: string;
  iconBackground: string;
}

/**
 * Compact rounded dashboard metric card for task totals.
 */
export function SummaryCard({
  label,
  count,
  icon,
  iconColor,
  iconBackground,
}: SummaryCardProps) {
  const { width } = useWindowDimensions();
  const isCompact = width < 360;

  return (
    <View style={[styles.card, isCompact && styles.cardCompact]}>
      <View style={[styles.iconBadge, { backgroundColor: iconBackground }]}>
        <Ionicons name={icon} size={isCompact ? 18 : 20} color={iconColor} />
      </View>
      <Text style={[styles.count, isCompact && styles.countCompact]} numberOfLines={1}>
        {count}
      </Text>
      <Text style={[styles.label, isCompact && styles.labelCompact]} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: Colors.accentBorder,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  cardCompact: {
    paddingVertical: 12,
    paddingHorizontal: 9,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  count: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  countCompact: {
    fontSize: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    color: Colors.textSecondary,
  },
  labelCompact: {
    fontSize: 11,
    lineHeight: 14,
  },
});
