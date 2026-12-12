import { useIsFocused } from '@react-navigation/native';
import { useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { createThemedStyles } from '../../shared/theme/ThemeProvider';
import { radius, spacing } from '../../shared/theme/tokens';
import { TravelStamp } from '../../shared/ui/TravelStamp';

const stampRadius = 22;

function orbit(width: number, height: number) {
  const r = radius.panel;
  const corner = r * (1 - Math.SQRT1_2);
  const points = [
    [width, r, 135], [width, height - r, 135],
    [width - corner, height - corner, 180], [width - r, height, 225],
    [r, height, 225], [corner, height - corner, 270], [0, height - r, 315],
    [0, r, 315], [corner, corner, 360], [r, 0, 405],
    [width - r, 0, 405], [width - corner, corner, 450], [width, r, 495],
  ];
  const distances = points.reduce<number[]>((lengths, [x, y], index) => {
    const previous = points[index - 1];
    lengths.push(previous ? lengths[index - 1] + Math.hypot(x - previous[0], y - previous[1]) : 0);
    return lengths;
  }, []);
  const length = distances[distances.length - 1];
  return { points, length, inputRange: distances.map((distance) => distance / length) };
}

export function AuthFlightTrail({ children, style }: PropsWithChildren<{ style: StyleProp<ViewStyle> }>) {
  const { styles } = useStyles();
  const focused = useIsFocused();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [reduceMotion, setReduceMotion] = useState(true);
  const [progress] = useState(() => new Animated.Value(0));
  const route = useMemo(() => size.width > radius.panel * 2 && size.height > radius.panel * 2
    ? orbit(size.width, size.height) : undefined, [size]);

  useEffect(() => {
    let active = true;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    }).catch(() => {});
    return () => { active = false; subscription.remove(); };
  }, []);

  useEffect(() => {
    if (!focused || reduceMotion || !route) return;
    const animation = Animated.loop(Animated.timing(progress, {
      toValue: 1, duration: Math.round(route.length * 9), easing: Easing.linear,
      useNativeDriver: Platform.OS !== 'web', isInteraction: false,
    }));
    animation.start();
    return () => { animation.stop(); progress.setValue(0); };
  }, [focused, progress, reduceMotion, route]);

  return (
    <View style={style}>
      {children}
      <View
        aria-hidden
        pointerEvents="none"
        style={styles.overlay}
        onLayout={({ nativeEvent: { layout: { width, height } } }) => setSize({ width, height })}
      >
        {route && !reduceMotion ? (
          <>
            <View style={styles.dashes} />
            <Animated.View testID="auth-flight-arrow" style={[styles.flying, { transform: [
              { translateX: progress.interpolate({ inputRange: route.inputRange, outputRange: route.points.map(([x]) => x) }) },
              { translateY: progress.interpolate({ inputRange: route.inputRange, outputRange: route.points.map(([, y]) => y) }) },
              { rotate: progress.interpolate({ inputRange: route.inputRange, outputRange: route.points.map(([, , angle]) => angle + 'deg') }) },
            ] }]}>
              <TravelStamp icon="send" tone="yellow" />
            </Animated.View>
          </>
        ) : (
          <View style={styles.parked}><TravelStamp icon="send" tone="yellow" /></View>
        )}
      </View>
    </View>
  );
}

const useStyles = createThemedStyles((colors) => StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, left: spacing.medium, right: spacing.medium, top: spacing.small, bottom: spacing.small },
  dashes: { ...StyleSheet.absoluteFill, borderRadius: radius.panel, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.border, opacity: 0.55 },
  flying: { position: 'absolute', top: -stampRadius, left: -stampRadius },
  parked: { position: 'absolute', top: spacing.medium, right: spacing.medium },
}));
