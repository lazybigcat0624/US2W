import { Image } from 'expo-image';
import { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BRAND_LOGO_ASPECT } from '@/constants/branding';
import { useScreenLayout } from '@/utils/responsive';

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
  /** Width of the right slot when using rightElement (e.g. 3L2W logo). */
  rightSlotSize?: number;
  /** Studio credit under the title (small italic). */
  subtitleVariant?: 'default' | 'studio' | 'tagline';
  /** Home header: smaller title on two lines so it is not truncated. */
  titleVariant?: 'default' | 'home';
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
  rightSlotSize,
  subtitleVariant = 'default',
  titleVariant = 'default',
  style,
}: AppScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  const { isSmallPhone, isVeryShortPhone } = useScreenLayout();
  const logoSize = compact
    ? isVeryShortPhone
      ? 36
      : isSmallPhone
        ? 40
        : 48
    : isSmallPhone
      ? 48
      : 56;
  const leftSize = leftSlotSize ?? logoSize;
  const rightSize = rightSlotSize ?? logoSize;
  const titleLines =
    titleVariant === 'home' ? 2 : subtitle ? 1 : 2;
  const minHeight = compact
    ? Math.max(isVeryShortPhone ? 46 : isSmallPhone ? 52 : 58, leftSize, rightSize)
    : titleLines === 2
      ? Math.max(isSmallPhone ? 64 : 72, leftSize, rightSize)
      : Math.max(isSmallPhone ? 56 : 64, leftSize, rightSize);

  const logo = (
    <Image
      source={require('../assets/images/brand_logo_header.png')}
      style={{ width: logoSize * BRAND_LOGO_ASPECT, height: logoSize }}
      contentFit="contain"
      transition={0}
      cachePolicy="memory-disk"
    />
  );

  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: insets.top + (isVeryShortPhone ? 4 : 8),
          paddingHorizontal: isSmallPhone ? 10 : 14,
        },
        style,
      ]}
    >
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
                style={[
                  styles.title,
                  titleVariant === 'home'
                    ? styles.titleHome
                    : compact
                      ? [styles.titleCompact, isSmallPhone && styles.titleCompactSmall]
                      : styles.titleDefault,
                ]}
                numberOfLines={titleLines}
                adjustsFontSizeToFit={titleVariant === 'home' || compact}
                minimumFontScale={0.82}
              >
                {title}
              </Text>
              {subtitle ? (
                <Text
                  style={[
                    styles.subtitle,
                    subtitleVariant === 'studio' && styles.subtitleStudio,
                    subtitleVariant === 'tagline' && styles.subtitleTagline,
                    subtitleVariant === 'default' &&
                      (compact ? styles.subtitleCompact : styles.subtitleDefault),
                  ]}
                  numberOfLines={2}
                >
                  {subtitle}
                </Text>
              ) : null}
            </>
          )}
        </View>

        <View style={[styles.rightSlot, { width: rightSize, minHeight: rightSize }]}>
          {rightElement && onLogoPress ? (
            <Pressable onPress={onLogoPress} hitSlop={8} style={styles.rightPressable}>
              {rightElement}
            </Pressable>
          ) : (
            rightElement
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#DC143C',
    paddingBottom: 10,
    paddingHorizontal: 14,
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
    fontSize: 22,
    lineHeight: 28,
  },
  titleHome: {
    fontSize: 16,
    lineHeight: 19,
    fontWeight: '800',
  },
  titleCompact: {
    fontSize: 18,
    lineHeight: 22,
  },
  titleCompactSmall: {
    fontSize: 15,
    lineHeight: 18,
  },
  subtitle: {
    color: '#FFFFFF',
    fontWeight: '700',
    marginTop: 2,
    textAlign: 'center',
    opacity: 0.95,
  },
  subtitleDefault: {
    fontSize: 22,
  },
  subtitleCompact: {
    fontSize: 15,
  },
  subtitleStudio: {
    fontSize: 11,
    fontStyle: 'italic',
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    opacity: 1,
  },
  subtitleTagline: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    opacity: 0.95,
  },
  rightSlot: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightPressable: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
