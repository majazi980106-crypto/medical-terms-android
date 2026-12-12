import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { ScrollView } from 'react-native';
import { MedicalTerm } from '@/lib/medicalData';
import { colors, spacing, radius } from '@/constants/theme';

export function TermDetailsModal({
  term,
  isFavorite,
  onToggleFavorite,
  onClose,
}: {
  term: MedicalTerm | null;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onClose: () => void;
}) {
  if (!term) return null;

  return (
    <Modal visible={!!term} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.category}>{term.category}</Text>
            <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="بستن">
              <Text style={styles.close}>✕</Text>
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.body}>
            <Text style={styles.enTitle}>
              {term.en}
            </Text>
            {term.abbr ? (
              <Text style={styles.abbr}>
                ({term.abbr})
              </Text>
            ) : null}
            <View style={styles.divider} />
            <Text style={styles.sectionLabel}>معنی فارسی</Text>
            <Text style={styles.faText}>{term.fa}</Text>
            {term.definition ? (
              <>
                <View style={styles.divider} />
                <Text style={styles.sectionLabel}>توضیح</Text>
                <Text style={styles.definitionText}>{term.definition}</Text>
              </>
            ) : null}
            <View style={styles.divider} />
            <Pressable
              onPress={onToggleFavorite}
              style={[styles.favButton, isFavorite && styles.favButtonActive]}
              accessibilityRole="button"
            >
              <Text style={[styles.favText, isFavorite && styles.favTextActive]}>
                {isFavorite ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(18,58,52,0.4)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    maxHeight: '85%',
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  category: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
  },
  close: {
    fontSize: 20,
    color: colors.textSecondary,
  },
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  enTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primaryDark,
    textAlign: 'left',
  },
  abbr: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: spacing.xs,
    textAlign: 'left',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: spacing.sm,
    textAlign: 'right',
  },
  faText: {
    fontSize: 18,
    color: colors.text,
    textAlign: 'right',
    lineHeight: 28,
  },
  definitionText: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 24,
    textAlign: 'right',
  },
  favButton: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  favButtonActive: {
    backgroundColor: colors.border,
  },
  favText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 15,
  },
  favTextActive: {
    color: colors.textSecondary,
  },
});
