import { useState } from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { MedicalTerm } from '@/lib/medicalData';
import { colors, spacing, radius } from '@/constants/theme';

export function TermCard({
  term,
  isFavorite,
  onToggleFavorite,
  onPress,
}: {
  term: MedicalTerm;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onPress: () => void;
}) {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.row}>
        <View style={styles.texts}>
          <Text style={styles.en}>
            {term.en}
          </Text>
          <Text style={styles.fa}>{term.fa}</Text>
          {term.abbr ? (
            <Text style={styles.abbr}>
              {term.abbr}
            </Text>
          ) : null}
        </View>
        <Pressable
          onPress={onToggleFavorite}
          hitSlop={12}
          style={styles.starButton}
          accessibilityRole="button"
          accessibilityLabel={isFavorite ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
        >
          <Text style={[styles.star, isFavorite && styles.starActive]}>{isFavorite ? '★' : '☆'}</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardPressed: {
    backgroundColor: colors.primaryLight,
  },
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  texts: {
    flex: 1,
  },
  en: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryDark,
    textAlign: 'left',
  },
  fa: {
    fontSize: 15,
    color: colors.text,
    marginTop: 2,
    textAlign: 'right',
  },
  abbr: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
    textAlign: 'left',
  },
  starButton: {
    padding: spacing.sm,
  },
  star: {
    fontSize: 24,
    color: colors.border,
  },
  starActive: {
    color: colors.star,
  },
});


