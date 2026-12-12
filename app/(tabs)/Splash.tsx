import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '@/constants/theme';

export function Splash({ onFinish }: { onFinish: () => void }) {
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.92)).current;
  const [ticking, setTicking] = useState(true);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 6 }),
    ]).start();

    const timer = setTimeout(() => {
      setTicking(false);
      onFinish();
    }, 2200);
    return () => clearTimeout(timer);
  }, [fade, scale, onFinish]);

  const { width } = Dimensions.get('window');

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fade, transform: [{ scale }] }]}>
        <View style={styles.logoBox}>
          <Text style={styles.logoIcon}>✚</Text>
        </View>
        <Text style={styles.title}>اصطلاحات پزشکی</Text>
        <Text style={styles.subtitle}>واژه‌نامه تخصصی پزشکی به فارسی</Text>
      </Animated.View>
      {ticking ? null : null}
      <Text style={[styles.credit, { width: width - spacing.xl * 2 }]}>
        ساخته شده توسط طهماسبی
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.splashBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logoBox: {
    width: 84,
    height: 84,
    borderRadius: 24,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  logoIcon: {
    fontSize: 44,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.splashText,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.75)',
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  credit: {
    position: 'absolute',
    bottom: 48,
    fontSize: 16,
    fontWeight: '600',
    color: colors.splashText,
    textAlign: 'center',
  },
});
