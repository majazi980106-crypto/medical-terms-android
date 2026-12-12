import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  GfrResult,
  STAGE_INFO,
  calcAdultCkdEpi2021,
  calcChildSchwartz,
} from '@/lib/gfr';
import { colors, spacing, radius } from '@/constants/theme';

type Unit = 'mg/dL' | 'umol/L';

export default function GfrScreen() {
  const [age, setAge] = useState('');
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [heightCm, setHeightCm] = useState('');
  const [creatinine, setCreatinine] = useState('');
  const [unit, setUnit] = useState<Unit>('mg/dL');
  const [result, setResult] = useState<GfrResult | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const ageNum = Number(age);
  const isChild = age !== '' && Number.isFinite(ageNum) && ageNum < 18;

  const reset = () => {
    setResult(null);
    setError('');
    setCopied(false);
  };

  const calculate = () => {
    reset();
    const ageVal = Number(age);
    const crVal = Number(String(creatinine).replace(',', '.'));
    const hVal = Number(heightCm.replace(',', '.'));

    if (!age.trim() || !Number.isFinite(ageVal) || ageVal <= 0 || ageVal > 120) {
      setError('لطفاً سن معتبر بین ۱ تا ۱۲۰ سال وارد کنید.');
      return;
    }
    if (!creatinine.trim() || !Number.isFinite(crVal) || crVal <= 0) {
      setError('لطفاً مقدار کراتینین معتبر (بزرگ‌تر از صفر) وارد کنید.');
      return;
    }
    if (ageVal < 18 && (!heightCm.trim() || !Number.isFinite(hVal) || hVal < 30 || hVal > 250)) {
      setError('برای افراد زیر ۱۸ سال، وارد کردن قد معتبر (۳۰ تا ۲۵۰ سانتی‌متر) الزامی است.');
      return;
    }
    if (ageVal < 1) {
      setError('برای نوزادان، این فرمول‌ها قابل اعتماد نیستند. لطفاً ارزیابی تخصصی انجام دهید.');
      return;
    }
    if (ageVal >= 18) {
      setResult(calcAdultCkdEpi2021({ age: ageVal, sex, creatinine: crVal, unit }));
    } else {
      setResult(
        calcChildSchwartz({ age: ageVal, sex, heightCm: hVal, creatinine: crVal, unit }),
      );
    }
  };

  const buildReport = (r: GfrResult): string => {
    const lines: string[] = [];
    lines.push('گزارش محاسبه eGFR');
    lines.push('------------------------');
    lines.push(`سن: ${age} سال`);
    lines.push(`جنسیت: ${sex === 'female' ? 'زن' : 'مرد'}`);
    if (isChild) lines.push(`قد: ${heightCm} سانتی‌متر`);
    lines.push(`کراتینین: ${creatinine} ${unit === 'mg/dL' ? 'mg/dL' : 'µmol/L'}`);
    lines.push(`فرمول استفاده‌شده: ${r.formula}`);
    lines.push('');
    lines.push('مراحل محاسبه:');
    r.steps.forEach((s, i) => lines.push(`${i + 1}. ${s}`));
    lines.push('');
    lines.push(`نتیجه نهایی: ${r.eGfr.toFixed(2)} mL/min/1.73m²`);
    lines.push(`مرحه: ${STAGE_INFO[r.stage].label}`);
    lines.push(`توضیح: ${STAGE_INFO[r.stage].description}`);
    lines.push('');
    lines.push('توجه: در بارداری یا تغییرات سریع کراتینین، eGFR قابل اعتماد نیست.');
    lines.push('توجه: G1 و G2 به‌تنهایی به معنای بیماری مزمن کلیه نیستند.');
    lines.push('این نتیجه صرفاً تخمینی است و جایگزین نظر پزشک نیست.');
    return lines.join('\n');
  };

  const copyReport = async () => {
    if (!result) return;
    await Clipboard.setStringAsync(buildReport(result));
    setCopied(true);
  };

  const numToPersian = (s: string) => s;
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.title}>محاسبه GFR</Text>
        <Text style={styles.subtitle}>
          بر اساس سن بیمار، فرمول مناسب به‌طور خودکار انتخاب می‌شود: بزرگسالان (۱۸ سال به بالا)
          با فرمول CKD-EPI 2021 و کودکان و نوجوانان (زیر ۱۸ سال) با فرمول Bedside Schwartz.
        </Text>

        {!result ? (
          <>
            <Text style={styles.label}>سن (سال)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={age}
              onChangeText={(t) => {
                setAge(t);
                reset();
              }}
              placeholder="مثلاً 45"
              placeholderTextColor={colors.textMuted}
            />
            {isChild && (
              <Text style={styles.hint}>
                سن کمتر از ۱۸ سال: فرمول Bedside Schwartz استفاده می‌شود؛ وارد کردن قد الزامی است.
              </Text>
            )}

            <Text style={styles.label}>جنسیت</Text>
            <View style={styles.segmentRow}>
              <Pressable
                style={[styles.segment, sex === 'male' && styles.segmentActive]}
                onPress={() => setSex('male')}
              >
                <Text style={[styles.segmentText, sex === 'male' && styles.segmentTextActive]}>
                  مرد
                </Text>
              </Pressable>
              <Pressable
                style={[styles.segment, sex === 'female' && styles.segmentActive]}
                onPress={() => setSex('female')}
              >
                <Text style={[styles.segmentText, sex === 'female' && styles.segmentTextActive]}>
                  زن
                </Text>
              </Pressable>
            </View>

            {isChild && (
              <>
                <Text style={styles.label}>قد (سانتی‌متر)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={heightCm}
                  onChangeText={(t) => {
                    setHeightCm(t);
                    reset();
                  }}
                  placeholder="مثلاً 130"
                  placeholderTextColor={colors.textMuted}
                />
              </>
            )}

            <Text style={styles.label}>کراتینین خون</Text>
            <TextInput
              style={styles.input}
              keyboardType="decimal-pad"
              value={creatinine}
              onChangeText={(t) => {
                setCreatinine(t);
                reset();
              }}
              placeholder="مثلاً 1.2"
              placeholderTextColor={colors.textMuted}
            />

            <Text style={styles.label}>واحد کراتینین</Text>
            <View style={styles.segmentRow}>
              <Pressable
                style={[styles.segment, unit === 'mg/dL' && styles.segmentActive]}
                onPress={() => setUnit('mg/dL')}
              >
                <Text style={[styles.segmentText, unit === 'mg/dL' && styles.segmentTextActive]}>
                  mg/dL
                </Text>
              </Pressable>
              <Pressable
                style={[styles.segment, unit === 'umol/L' && styles.segmentActive]}
                onPress={() => setUnit('umol/L')}
              >
                <Text style={[styles.segmentText, unit === 'umol/L' && styles.segmentTextActive]}>
                  µmol/L
                </Text>
              </Pressable>
            </View>
            {unit === 'umol/L' && (
              <Text style={styles.hint}>مقدار به‌طور خودکار بر ۸۸.۴ تقسیم و به mg/dL تبدیل می‌شود.</Text>
            )}

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable style={styles.primaryButton} onPress={calculate}>
              <Text style={styles.primaryButtonText}>تأیید و محاسبه</Text>
            </Pressable>
          </>
        ) : (
          <>
            <View style={styles.resultCard}>
              <Text style={styles.resultLabel}>تخمین سرعت فیلتراسیون کلیه (eGFR)</Text>
              <Text style={styles.resultValue}>{result.eGfr.toFixed(2)}</Text>
              <Text style={styles.resultUnit}>mL/min/1.73m²</Text>
              <View style={styles.stageBadge}>
                <Text style={styles.stageBadgeText}>{STAGE_INFO[result.stage].label}</Text>
              </View>
              <Text style={styles.stageDesc}>{STAGE_INFO[result.stage].description}</Text>
              <View style={styles.divider} />
              <Text style={styles.formulaName}>فرمول استفاده‌شده: {result.formula}</Text>
              <Text style={styles.stepsTitle}>مراحل محاسبه:</Text>
              {result.steps.map((s, i) => (
                <Text key={i} style={styles.step}>
                  {i + 1}. {s}
                </Text>
              ))}
              <View style={styles.divider} />
              <Text style={styles.reportTitle}>گزارش کامل</Text>
              <Text style={styles.reportText}>{buildReport(result)}</Text>
            </View>

            <View style={styles.warningBox}>
              <Text style={styles.warningText}>
                • در بارداری و در صورت تغییرات سریع کراتینین، مقدار eGFR قابل اعتماد نیست و باید
                از روش‌های دیگر ارزیابی استفاده شود.
              </Text>
              <Text style={styles.warningText}>
                • مرحله G1 و G2 به‌تنهایی به معنای بیماری مزمن کلیه نیستند؛ تشخیص بیماری مزمن
                کلیه نیازمند بررسی شواهد آسیب کلیه و تداوم یافته‌ها حداقل سه ماه است.
              </Text>
              <Text style={styles.warningText}>
                • برای نوزادان و کودکان با شرایط خاص (نارسایی حاد، عضله‌سازی غیرمعمول، رژیم
                گیاه‌خواری شدید و...) این تخمین ممکن است نادرست باشد و نیاز به ارزیابی تخصصی دارد.
              </Text>
              <Text style={styles.warningText}>
                • این نتیجه صرفاً تخمینی است و به‌هیچ‌وجه جایگزین نظر پزشک نیست.
              </Text>
            </View>

            <Pressable style={styles.primaryButton} onPress={copyReport}>
              <Text style={styles.primaryButtonText}>
                {copied ? 'گزارش کپی شد ✓' : 'کپی گزارش'}
              </Text>
            </Pressable>
            <Pressable style={styles.secondaryButton} onPress={calculate}>
              <Text style={styles.secondaryButtonText}>محاسبه مجدد</Text>
            </Pressable>
          </>
        )}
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
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 22,
    textAlign: 'right',
    marginBottom: spacing.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'right',
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontSize: 15,
    color: colors.text,
    textAlign: 'right',
  },
  hint: {
    fontSize: 12,
    color: colors.primary,
    textAlign: 'right',
    marginTop: spacing.xs,
  },
  segmentRow: {
    flexDirection: 'row-reverse',
    gap: spacing.sm,
  },
  segment: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  segmentText: { fontSize: 14, color: colors.textSecondary },
  segmentTextActive: { color: '#FFFFFF', fontWeight: '600' },
  error: {
    color: colors.error,
    fontSize: 13,
    textAlign: 'right',
    marginTop: spacing.md,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  primaryButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  secondaryButtonText: { color: colors.primary, fontSize: 15, fontWeight: '600' },
  resultCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  resultLabel: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
  },
  resultValue: {
    fontSize: 44,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  resultUnit: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  stageBadge: {
    alignSelf: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginTop: spacing.md,
  },
  stageBadgeText: { color: colors.primaryDark, fontWeight: '700', fontSize: 14 },
  stageDesc: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 23,
    textAlign: 'right',
    marginTop: spacing.md,
  },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  formulaName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryDark,
    textAlign: 'right',
  },
  stepsTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    textAlign: 'right',
  },
  step: { fontSize: 13, color: colors.textSecondary, lineHeight: 22, textAlign: 'right' },
  reportTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: spacing.xs,
    textAlign: 'right',
  },
  reportText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 21,
    textAlign: 'right',
  },
  warningBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  warningText: {
    fontSize: 12,
    color: '#92400E',
    lineHeight: 21,
    textAlign: 'right',
    marginBottom: spacing.xs,
  },
});
