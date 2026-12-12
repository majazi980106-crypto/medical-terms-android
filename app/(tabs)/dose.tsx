import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DRUG_BANK, DrugForm, findDrug } from '@/lib/drugBank';
import { CalculationMode, DoseResult, calculateDose } from '@/lib/doseCalc';
import { colors, spacing, radius } from '@/constants/theme';

const FORMS: DrugForm[] = ['شربت', 'قرص', 'کپسول', 'قطره', 'آمپول'];

export default function DoseScreen() {
  const [mode, setMode] = useState<CalculationMode>('educational');
  const [drugId, setDrugId] = useState('');
  const [drugNameFree, setDrugNameFree] = useState('');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [doseType, setDoseType] = useState<'mg/kg/dose' | 'mg/kg/day'>('mg/kg/dose');
  const [mgPerKg, setMgPerKg] = useState('');
  const [dosesPerDay, setDosesPerDay] = useState('');
  const [form, setForm] = useState<DrugForm>('شربت');
  const [conc, setConc] = useState('');
  const [strength, setStrength] = useState('');
  const [maxDose, setMaxDose] = useState('');
  const [maxDay, setMaxDay] = useState('');

  const [result, setResult] = useState<DoseResult | null>(null);
  const [error, setError] = useState('');

  const drug = mode === 'controlled' && drugId ? findDrug(drugId) : undefined;

  const reset = () => {
    setResult(null);
    setError('');
  };

  const clearAll = () => {
    setDrugId('');
    setDrugNameFree('');
    setAge('');
    setWeight('');
    setDoseType('mg/kg/dose');
    setMgPerKg('');
    setDosesPerDay('');
    setForm('شربت');
    setConc('');
    setStrength('');
    setMaxDose('');
    setMaxDay('');
    reset();
  };

  const calculate = () => {
    reset();
    const out = calculateDose({
      mode,
      drug,
      drugName: mode === 'educational' ? drugNameFree : undefined,
      ageYears: Number(age.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))),
      weightKg: Number(weight.replace(',', '.')),
      doseType,
      mgPerKg: Number(mgPerKg.replace(',', '.')),
      dosesPerDay: dosesPerDay ? Number(dosesPerDay) : undefined,
      form,
      concentrationMgPerMl: conc ? Number(conc.replace(',', '.')) : undefined,
      strengthMgPerUnit: strength ? Number(strength.replace(',', '.')) : undefined,
      maxPerDoseMgPerKg: maxDose ? Number(maxDose.replace(',', '.')) : undefined,
      maxPerDayMgPerKg: maxDay ? Number(maxDay.replace(',', '.')) : undefined,
    });
    if (out.ok) setResult(out.result);
    else setError(out.error);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.title}>ماشین‌حساب محاسبه دوز دارو</Text>
        <Text style={styles.subtitle}>
          ابزار آموزشی برای محاسبه و کنترل دوز دارو بر اساس وزن بیمار. این ابزار جایگزین دستور
          پزشک یا مرجع دارویی معتبر نیست.
        </Text>

        <Text style={styles.label}>حالت استفاده</Text>
        <View style={styles.segmentRow}>
          <Pressable
            style={[styles.segment, mode === 'educational' && styles.segmentActive]}
            onPress={() => {
              setMode('educational');
              reset();
            }}
          >
            <Text
              style={[styles.segmentText, mode === 'educational' && styles.segmentTextActive]}
            >
              آموزشی
            </Text>
          </Pressable>
          <Pressable
            style={[styles.segment, mode === 'controlled' && styles.segmentActive]}
            onPress={() => {
              setMode('controlled');
              reset();
            }}
          >
            <Text
              style={[styles.segmentText, mode === 'controlled' && styles.segmentTextActive]}
            >
              دارویی کنترل‌شده
            </Text>
          </Pressable>
        </View>

        {mode === 'controlled' ? (
          <>
            <Text style={styles.label}>انتخاب دارو از بانک دارویی</Text>
            <View style={styles.drugList}>
              {DRUG_BANK.map((d) => (
                <Pressable
                  key={d.id}
                  style={[styles.drugItem, drugId === d.id && styles.drugItemActive]}
                  onPress={() => {
                    setDrugId(d.id);
                    reset();
                  }}
                >
                  <Text style={[styles.drugName, drugId === d.id && styles.drugNameActive]}>
                    {d.nameFa}
                  </Text>
                  <Text style={styles.drugMeta}>
                    {d.reviewStatus} — منبع: {d.source}
                  </Text>
                </Pressable>
              ))}
            </View>
            {drug ? (
              <View style={styles.drugInfo}>
                <Text style={styles.drugInfoTitle}>اطلاعات معتبر دارو:</Text>
                {drug.maxPerDoseMgPerKg && (
                  <Text style={styles.drugInfoText}>• حداکثر هر نوبت: {drug.maxPerDoseMgPerKg} mg/kg</Text>
                )}
                {drug.maxPerDayMgPerKg && (
                  <Text style={styles.drugInfoText}>• حداکثر روزانه: {drug.maxPerDayMgPerKg} mg/kg/day</Text>
                )}
                {drug.maxPerDayMg && (
                  <Text style={styles.drugInfoText}>• حداکثر مطلق روزانه: {drug.maxPerDayMg} mg</Text>
                )}
                {drug.concentrationMgPerMl && (
                  <Text style={styles.drugInfoText}>• غلظت شربت: {drug.concentrationMgPerMl} mg/mL</Text>
                )}
                {drug.strengthMgPerUnit && (
                  <Text style={styles.drugInfoText}>• دوز قرص/کپسول: {drug.strengthMgPerUnit} mg</Text>
                )}
                {drug.minAgeMonths !== undefined && drug.minAgeMonths > 0 && (
                  <Text style={styles.drugInfoText}>• حداقل سن: {drug.minAgeMonths} ماه</Text>
                )}
              </View>
            ) : null}
          </>
        ) : (
          <>
            <Text style={styles.label}>نام دارو (اختیاری)</Text>
            <TextInput
              style={styles.input}
              value={drugNameFree}
              onChangeText={(t) => {
                setDrugNameFree(t);
                reset();
              }}
              placeholder="مثلاً استامینوفن"
              placeholderTextColor={colors.textMuted}
            />
          </>
        )}

        <Text style={styles.label}>سن بیمار (سال)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={age}
          onChangeText={(t) => {
            setAge(t);
            reset();
          }}
          placeholder="مثلاً 6"
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.label}>وزن بیمار (کیلوگرم)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={weight}
          onChangeText={(t) => {
            setWeight(t);
            reset();
          }}
          placeholder="مثلاً 20"
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.label}>نوع دستور دوز</Text>
        <View style={styles.segmentRow}>
          <Pressable
            style={[styles.segment, doseType === 'mg/kg/dose' && styles.segmentActive]}
            onPress={() => {
              setDoseType('mg/kg/dose');
              reset();
            }}
          >
            <Text style={[styles.segmentText, doseType === 'mg/kg/dose' && styles.segmentTextActive]}>
              mg/kg/dose
            </Text>
          </Pressable>
          <Pressable
            style={[styles.segment, doseType === 'mg/kg/day' && styles.segmentActive]}
            onPress={() => {
              setDoseType('mg/kg/day');
              reset();
            }}
          >
            <Text style={[styles.segmentText, doseType === 'mg/kg/day' && styles.segmentTextActive]}>
              mg/kg/day
            </Text>
          </Pressable>
        </View>

        <Text style={styles.label}>
          مقدار دوز تجویزشده ({doseType === 'mg/kg/dose' ? 'mg/kg در هر نوبت' : 'mg/kg در شبانه‌روز'})
        </Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          value={mgPerKg}
          onChangeText={(t) => {
            setMgPerKg(t);
            reset();
          }}
          placeholder="مثلاً 15"
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.label}>تعداد نوبت مصرف در روز</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={dosesPerDay}
          onChangeText={(t) => {
            setDosesPerDay(t);
            reset();
          }}
          placeholder="مثلاً 4"
          placeholderTextColor={colors.textMuted}
        />

        {mode === 'educational' ? (
          <>
            <Text style={styles.label}>شکل دارویی</Text>
            <View style={styles.formRow}>
              {FORMS.map((f) => (
                <Pressable
                  key={f}
                  style={[styles.formChip, form === f && styles.formChipActive]}
                  onPress={() => {
                    setForm(f);
                    reset();
                  }}
                >
                  <Text style={[styles.formChipText, form === f && styles.formChipTextActive]}>
                    {f}
                  </Text>
                </Pressable>
              ))}
            </View>

            {(form === 'شربت' || form === 'قطره' || form === 'آمپول') && (
              <>
                <Text style={styles.label}>غلظت دارو (mg/mL)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="decimal-pad"
                  value={conc}
                  onChangeText={(t) => {
                    setConc(t);
                    reset();
                  }}
                  placeholder="مثلاً 25 برای شربت 125mg/5mL"
                  placeholderTextColor={colors.textMuted}
                />
              </>
            )}
            {(form === 'قرص' || form === 'کپسول') && (
              <>
                <Text style={styles.label}>دوز هر قرص یا کپسول (mg)</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="decimal-pad"
                  value={strength}
                  onChangeText={(t) => {
                    setStrength(t);
                    reset();
                  }}
                  placeholder="مثلاً 500"
                  placeholderTextColor={colors.textMuted}
                />
              </>
            )}

            <Text style={styles.label}>حداکثر دوز مجاز هر نوبت (mg/kg) — اختیاری</Text>
            <TextInput
              style={styles.input}
              keyboardType="decimal-pad"
              value={maxDose}
              onChangeText={(t) => {
                setMaxDose(t);
                reset();
              }}
              placeholder="مثلاً 15"
              placeholderTextColor={colors.textMuted}
            />
            <Text style={styles.label}>حداکثر دوز مجاز روزانه (mg/kg) — اختیاری</Text>
            <TextInput
              style={styles.input}
              keyboardType="decimal-pad"
              value={maxDay}
              onChangeText={(t) => {
                setMaxDay(t);
                reset();
              }}
              placeholder="مثلاً 75"
              placeholderTextColor={colors.textMuted}
            />
          </>
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={styles.primaryButton} onPress={calculate}>
          <Text style={styles.primaryButtonText}>محاسبه</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={clearAll}>
          <Text style={styles.secondaryButtonText}>پاک‌کردن اطلاعات و شروع مجدد</Text>
        </Pressable>

        {result ? (
          <>
            <View style={[styles.resultCard, result.verified === false && styles.resultCardUnverified]}>
              <Text style={styles.resultTitle}>
                {mode === 'controlled' && result.verified
                  ? 'نتیجه محاسبه (داروی تأییدشده از بانک دارویی)'
                  : 'نتیجه محاسبه آموزشی'}
              </Text>
              {mode === 'controlled' && result.verified === false ? (
                <Text style={styles.unverifiedText}>
                  برای این دارو اطلاعات معتبر کافی در بانک دارویی ثبت نشده است؛ این نتیجه فقط
                  جنبه آموزشی دارد و به‌عنوان دوز قابل تجویز نمایش داده نمی‌شود.
                </Text>
              ) : null}

              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>دوز هر نوبت:</Text>
                <Text style={styles.resultValue}>{result.perDoseMg.toFixed(2)} mg</Text>
              </View>
              <View style={styles.resultRow}>
                <Text style={styles.resultLabel}>مقدار کل در شبانه‌روز:</Text>
                <Text style={styles.resultValue}>{result.perDayMg.toFixed(2)} mg</Text>
              </View>
              {result.mlPerDose !== undefined && (
                <View style={styles.resultRow}>
                  <Text style={styles.resultLabel}>حجم هر نوبت:</Text>
                  <Text style={styles.resultValue}>{result.mlPerDose.toFixed(2)} mL</Text>
                </View>
              )}
              {result.unitsPerDose !== undefined && (
                <View style={styles.resultRow}>
                  <Text style={styles.resultLabel}>تعداد قرص/کپسول در هر نوبت:</Text>
                  <Text style={styles.resultValue}>{result.unitsPerDose.toFixed(2)}</Text>
                </View>
              )}

              <View style={styles.divider} />
              <Text style={styles.formulaTitle}>فرمول محاسبه:</Text>
              <Text style={styles.formulaText}>{result.formulaText}</Text>
            </View>

            {result.warnings.length > 0 ? (
              <View style={styles.warningBox}>
                {result.warnings.map((w, i) => (
                  <Text key={i} style={styles.warningText}>
                    ⚠ {w}
                  </Text>
                ))}
              </View>
            ) : null}

            <View style={styles.disclaimerBox}>
              <Text style={styles.disclaimerText}>
                این ابزار صرفاً برای آموزش و بررسی محاسبات است و نباید به‌صورت مستقل برای تعیین
                نسخه یا دوز درمانی استفاده شود. انتخاب دوز باید بر اساس دستور پزشک یا مرجع دارویی
                معتبر انجام شود.
              </Text>
            </View>
          </>
        ) : null}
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
  segmentRow: { flexDirection: 'row-reverse', gap: spacing.sm },
  segment: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  segmentActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  segmentText: { fontSize: 14, color: colors.textSecondary },
  segmentTextActive: { color: '#FFFFFF', fontWeight: '600' },
  drugList: { gap: spacing.sm },
  drugItem: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.md,
  },
  drugItemActive: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  drugName: { fontSize: 15, fontWeight: '600', color: colors.text, textAlign: 'right' },
  drugNameActive: { color: colors.primaryDark },
  drugMeta: { fontSize: 11, color: colors.textMuted, marginTop: 2, textAlign: 'right' },
  drugInfo: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  drugInfoTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryDark,
    marginBottom: spacing.xs,
    textAlign: 'right',
  },
  drugInfoText: { fontSize: 12, color: colors.text, lineHeight: 20, textAlign: 'right' },
  formRow: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: spacing.sm },
  formChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  formChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  formChipText: { fontSize: 13, color: colors.textSecondary },
  formChipTextActive: { color: '#FFFFFF', fontWeight: '600' },
  error: { color: colors.error, fontSize: 13, textAlign: 'right', marginTop: spacing.md },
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
  secondaryButtonText: { color: colors.primary, fontSize: 14, fontWeight: '600' },
  resultCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  resultCardUnverified: { borderColor: colors.warning },
  resultTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primaryDark,
    marginBottom: spacing.md,
    textAlign: 'right',
  },
  unverifiedText: {
    fontSize: 13,
    color: colors.warning,
    lineHeight: 21,
    textAlign: 'right',
    marginBottom: spacing.md,
  },
  resultRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  resultLabel: { fontSize: 14, color: colors.textSecondary, textAlign: 'right' },
  resultValue: { fontSize: 16, fontWeight: '700', color: colors.text },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  formulaTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: spacing.xs,
    textAlign: 'right',
  },
  formulaText: { fontSize: 13, color: colors.text, lineHeight: 22, textAlign: 'right' },
  warningBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  warningText: { fontSize: 13, color: '#92400E', lineHeight: 22, textAlign: 'right' },
  disclaimerBox: {
    backgroundColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  disclaimerText: { fontSize: 12, color: colors.textSecondary, lineHeight: 21, textAlign: 'right' },
});
