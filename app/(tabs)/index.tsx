import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MedicalTerm, SearchResult, getCategories, getTermsByCategory, loadTerms, searchTerms } from '@/lib/medicalData';
import { useRouter, Link } from 'expo-router';
import { useFavorites } from '@/hooks/useFavorites';
import { TermCard } from '@/components/TermCard';
import { TermDetailsModal } from '@/components/TermDetailsModal';
import { colors, spacing, radius } from '@/constants/theme';

type Mode = { kind: 'search' } | { kind: 'category'; name: string } | { kind: 'favorites' };

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<Mode>({ kind: 'search' });
  const [selected, setSelected] = useState<MedicalTerm | null>(null);
  const { favorites, toggle, isFavorite } = useFavorites();
  const router = useRouter();

  const categories = useMemo(() => getCategories(), []);

  const results: MedicalTerm[] = useMemo(() => {
    if (mode.kind === 'search') {
      if (!query.trim()) return [];
      return searchTerms(query).map((r: SearchResult) => r.term);
    }
    if (mode.kind === 'category') return getTermsByCategory(mode.name);
    return [];
  }, [query, mode]);

  const favoriteTerms = useMemo(() => {
    if (mode.kind !== 'favorites') return [];
    return loadTerms().filter((t) => favorites.has(t.id));
  }, [mode, favorites]);

  const listData = mode.kind === 'favorites' ? favoriteTerms : results;

  const title =
    mode.kind === 'favorites' ? 'علاقه‌مندی‌ها' : mode.kind === 'category' ? mode.name : 'جست‌وجو';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{title}</Text>
          <Pressable
            onPress={() => router.push('/(tabs)/dose')}
            style={styles.favHeaderButton}
            accessibilityRole="button"
            accessibilityLabel="ماشین‌حساب دوز دارو"
          >
            <Text style={styles.doseBadge}>دوز</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/(tabs)/gfr')}
            style={styles.favHeaderButton}
            accessibilityRole="button"
            accessibilityLabel="محاسبه GFR"
          >
            <Text style={styles.gfrBadge}>GFR</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setMode({ kind: 'favorites' });
            }}
            style={styles.favHeaderButton}
            accessibilityRole="button"
            accessibilityLabel="علاقه‌مندی‌ها"
          >
            <Text style={styles.favHeaderIcon}>★</Text>
          </Pressable>
        </View>

        <View style={styles.searchBox}>
          <TextInput
            style={styles.searchInput}
            placeholder="جست‌وجوی اصطلاح (فارسی یا انگلیسی)..."
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={(t) => {
              setQuery(t);
              setMode({ kind: 'search' });
            }}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityRole="button">
              <Text style={styles.clear}>✕</Text>
            </Pressable>
          )}
        </View>

        {mode.kind === 'search' && !query.trim() ? (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.catWrap}>
            <Text style={styles.sectionTitle}>دسته‌بندی‌ها</Text>
            <View style={styles.catGrid}>
              {categories.map((c) => (
                <Pressable
                  key={c.name}
                  style={styles.catChip}
                  onPress={() => setMode({ kind: 'category', name: c.name })}
                >
                  <Text style={styles.catName}>{c.name}</Text>
                  <Text style={styles.catCount}>{c.count} اصطلاح</Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        ) : (
          <FlatList
            data={listData}
            keyExtractor={(item) => String(item.id)}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>
                  {mode.kind === 'favorites'
                    ? 'هنوز اصطلاحی به علاقه‌مندی‌ها اضافه نکرده‌اید.'
                    : 'نتیجه‌ای یافت نشد.'}
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <TermCard
                term={item}
                isFavorite={isFavorite(item.id)}
                onToggleFavorite={() => toggle(item.id)}
                onPress={() => setSelected(item)}
              />
            )}
            contentContainerStyle={styles.list}
          />
        )}

        {mode.kind === 'category' || mode.kind === 'favorites' ? (
          <Pressable
            style={styles.backButton}
            onPress={() => setMode({ kind: 'search' })}
            accessibilityRole="button"
          >
            <Text style={styles.backText}>بازگشت به جست‌وجو</Text>
          </Pressable>
        ) : null}

        <TermDetailsModal
          term={selected}
          isFavorite={selected ? isFavorite(selected.id) : false}
          onToggleFavorite={() => {
            if (selected) toggle(selected.id);
          }}
          onClose={() => setSelected(null)}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  favHeaderButton: {
    padding: spacing.sm,
  },
  favHeaderIcon: {
    fontSize: 24,
    color: colors.star,
  },
  gfrBadge: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
  },
  doseBadge: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.accent,
  },
  searchBox: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    marginHorizontal: spacing.lg,
    height: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    textAlign: 'right',
  },
  clear: {
    color: colors.textMuted,
    fontSize: 16,
    padding: spacing.xs,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textSecondary,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    textAlign: 'right',
  },
  catWrap: {
    paddingBottom: spacing.xxl,
  },
  catGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.md,
  },
  catChip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    margin: spacing.xs,
  },
  catName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primaryDark,
    textAlign: 'right',
  },
  catCount: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: 2,
    textAlign: 'right',
  },
  list: {
    paddingBottom: spacing.xxl,
  },
  empty: {
    padding: spacing.xxl,
    alignItems: 'center',
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: 14,
    textAlign: 'center',
  },
  backButton: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
  },
  backText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
});
