import { Image } from 'expo-image';
import { ReactNode } from 'react';
import {
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const isSmallScreen = width <= 375;

type AppScreenHeaderProps = {
  title: string;
  subtitle?: string;
  onLogoPress?: () => void;
  leftElement?: ReactNode;
  rightElement?: ReactNode;
  centerElement?: ReactNode;
  hideLogo?: boolean;
  compact?: boolean;
  /** Width of the left slot when using leftElement (e.g. England flag). */
  leftSlotSize?: number;
  style?: ViewStyle;
};

export default function AppScreenHeader({
  title,
  subtitle,
  onLogoPress,
  leftElement,
  rightElement,
  centerElement,
  hideLogo = false,
  compact = false,
  leftSlotSize,
  style,
}: AppScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  const logoSize = compact ? (isSmallScreen ? 40 : 48) : isSmallScreen ? 52 : 64;
  const leftSize = leftSlotSize ?? logoSize;
  const titleLines = subtitle ? 1 : 2;
  const minHeight = compact
    ? Math.max(isSmallScreen ? 48 : 54, Math.round(leftSize * 0.7))
    : titleLines === 2
      ? isSmallScreen ? 64 : 72
      : isSmallScreen ? 56 : 64;

  const logo = (
    <Image
      source={require('../assets/images/ENGLAND FOOTBALL QUIZ.png')}
      style={{ width: logoSize, height: logoSize }}
      contentFit="contain"
    />
  );

  return (
    <View style={[styles.header, { paddingTop: insets.top + 8 }, style]}>
      <View style={[styles.headerContent, { minHeight }]}>
        {leftElement ? (
          <View style={[styles.logoSlot, { width: leftSize, height: leftSize }]}>{leftElement}</View>
        ) : hideLogo ? (
          <View style={[styles.logoSlot, { width: logoSize, height: logoSize }]} />
        ) : onLogoPress ? (
          <Pressable
            onPress={onLogoPress}
            style={[styles.logoSlot, { width: logoSize, height: logoSize }]}
            hitSlop={8}
          >
            {logo}
          </Pressable>
        ) : (
          <View style={[styles.logoSlot, { width: logoSize, height: logoSize }]}>{logo}</View>
        )}

        <View style={styles.titleContainer}>
          {centerElement ? (
            centerElement
          ) : (
            <>
              <Text
                style={[styles.title, compact ? styles.titleCompact : styles.titleDefault]}
                numberOfLines={titleLines}
                adjustsFontSizeToFit={false}
              >
                {title}
              </Text>
              {subtitle ? (
                <Text
                  style={[
                    styles.subtitle,
                    compact ? styles.subtitleCompact : styles.subtitleDefault,
                  ]}
                  numberOfLines={1}
                >
                  {subtitle}
                </Text>
              ) : null}
            </>
          )}
        </View>

        <View style={[styles.rightSlot, { width: logoSize, minHeight: logoSize }]}>
          {rightElement}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#DC143C',
    paddingBottom: 10,
    paddingHorizontal: 16,
    flexShrink: 0,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  logoSlot: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: '#FFD700',
    fontWeight: '700',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  titleDefault: {
    fontSize: isSmallScreen ? 18 : 22,
    lineHeight: isSmallScreen ? 22 : 28,
  },
  titleCompact: {
    fontSize: isSmallScreen ? 16 : 18,
    lineHeight: isSmallScreen ? 20 : 22,
  },
  subtitle: {
    color: '#FFFFFF',
    fontWeight: '700',
    marginTop: 2,
    textAlign: 'center',
    opacity: 0.95,
  },
  subtitleDefault: {
    fontSize: isSmallScreen ? 18 : 22,
  },
  subtitleCompact: {
    fontSize: isSmallScreen ? 13 : 15,
  },
  rightSlot: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
