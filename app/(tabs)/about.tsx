import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { loadTerms, getCategories } from '@/lib/medicalData';
import { colors, spacing, radius } from '@/constants/theme';

export default function AboutScreen() {
  const terms = loadTerms();
  const cats = getCategories();

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.title}>درباره برنامه</Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>اصطلاحات پزشکی</Text>
          <Text style={styles.text}>
            واژه‌نامه تخصصی پزشکی به زبان فارسی که کاملاً آفلاین کار می‌کند. تمام داده‌ها داخل خود
            برنامه ذخیره شده‌اند و برای جست‌وجو یا مشاهده اصطلاحات نیازی به اینترنت نیست.
          </Text>
        </View>

        <View style={styles.statRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{terms.length}</Text>
            <Text style={styles.statLabel}>اصطلاح</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{cats.length}</Text>
            <Text style={styles.statLabel}>دسته‌بندی</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>امکانات</Text>
          <Text style={styles.bullet}>• جست‌وجوی همزمان به فارسی و انگلیسی</Text>
          <Text style={styles.bullet}>• جست‌وجوی مخفف‌ها، تعاریف و بخشی از واژه</Text>
          <Text style={styles.bullet}>• یکسان‌سازی حروف ی و ک فارسی و عربی</Text>
          <Text style={styles.bullet}>• دسته‌بندی موضوعی اصطلاحات</Text>
          <Text style={styles.bullet}>• ذخیره علاقه‌مندی‌ها روی دستگاه</Text>
        </View>

        <View style={styles.creditBox}>
          <Text style={styles.creditLabel}>ساخته شده توسط</Text>
          <Text style={styles.creditName}>طهماسبی</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  body: { padding: spacing.lg, paddingBottom: spacing.xxl },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'right',
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primaryDark,
    marginBottom: spacing.sm,
    textAlign: 'right',
  },
  text: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 24,
    textAlign: 'right',
  },
  bullet: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 26,
    textAlign: 'right',
  },
  statRow: {
    flexDirection: 'row-reverse',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.primaryLight,
    borderRadius: radius.md,
    padding: spacing.lg,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.primary,
  },
  statLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  creditBox: {
    backgroundColor: colors.splashBg,
    borderRadius: radius.md,
    padding: spacing.xl,
    alignItems: 'center',
  },
  creditLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  creditName: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.splashText,
    marginTop: spacing.xs,
  },
});
