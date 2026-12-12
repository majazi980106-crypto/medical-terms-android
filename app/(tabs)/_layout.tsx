import { Tabs } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants/theme';

function TabIcon({ glyph, focused }: { glyph: string; focused: boolean }) {
  return (
    <View style={styles.iconBox}>
      <Text style={[styles.icon, focused && styles.iconActive]}>{glyph}</Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'جست‌وجو',
          tabBarIcon: ({ focused }) => <TabIcon glyph="🔍" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="about"
        options={{
          title: 'درباره',
          tabBarIcon: ({ focused }) => <TabIcon glyph="✚" focused={focused} />,
        }}
      />
      <Tabs.Screen name="Splash" options={{ href: null }} />
      <Tabs.Screen name="gfr" options={{ href: null }} />
      <Tabs.Screen name="dose" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.tabBar,
    borderTopColor: colors.border,
  },
  tabLabel: {
    fontSize: 12,
  },
  iconBox: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 24,
  },
  icon: {
    fontSize: 18,
    opacity: 0.5,
  },
  iconActive: {
    opacity: 1,
  },
});
