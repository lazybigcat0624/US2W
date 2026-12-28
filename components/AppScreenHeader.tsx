import { BRAND_LOGO_ASPECT } from '@/constants/branding';
import { UI } from "@/constants/uiTheme";
import { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppBrandLogo from '@/components/AppBrandLogo';
import UsFlag from '@/components/UsFlag';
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
  leftSlotSize?: number;
  rightSlotSize?: number;
  subtitleVariant?: 'default' | 'studio' | 'tagline';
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
  const titleLines = titleVariant === 'home' ? 2 : subtitle ? 1 : 2;

  const homeBrandSize = isSmallPhone ? 82 : 92;

  const baseRowHeight = compact
    ? isVeryShortPhone
      ? 48
      : isSmallPhone
        ? 52
        : 56
    : titleVariant === 'home'
      ? homeBrandSize
      : isSmallPhone
        ? 56
        : 64;

  const rowHeight = Math.max(
    baseRowHeight,
    leftSlotSize ?? 0,
    rightSlotSize ?? 0,
  );

  const logoHeight = titleVariant === 'home' ? homeBrandSize : rowHeight;
  const logoWidth = Math.round(logoHeight * BRAND_LOGO_ASPECT);
  const logoSlotWidth = rightSlotSize ?? logoWidth;

  const flagWidth = Math.round(
    titleVariant === 'home'
      ? logoHeight
      : compact
        ? isSmallPhone
          ? 52
          : 58
        : isSmallPhone
          ? 60
          : 68,
  );
  const flagSlotWidth = leftSlotSize ?? (titleVariant === 'home' ? logoHeight : flagWidth);

  const titleGutter = Math.max(flagSlotWidth, logoSlotWidth) + 6;

  const useDefaultBranding =
    !hideLogo && leftElement === undefined && rightElement === undefined;

  const defaultLeft = <UsFlag width={flagWidth} />;
  const logoNode = <AppBrandLogo size={logoHeight} />;
  const defaultRight = onLogoPress ? (
    <Pressable
      onPress={onLogoPress}
      style={styles.sidePressable}
      accessibilityLabel="Go home"
    >
      {logoNode}
    </Pressable>
  ) : (
    logoNode
  );

  const leftSlot = leftElement ?? (useDefaultBranding ? defaultLeft : null);
  const rightSlot = hideLogo
    ? rightElement ?? null
    : rightElement ?? (useDefaultBranding ? defaultRight : null);

  return (
    <View
      style={[
        styles.header,
        { paddingTop: insets.top + (isVeryShortPhone ? 4 : 8) },
        style,
      ]}
    >
      <View style={[styles.headerContent, { minHeight: rowHeight }]}>
        <View style={styles.sideRow}>
          <View
            style={[
              styles.sideSlot,
              { width: flagSlotWidth, height: rowHeight },
            ]}
          >
            {leftSlot}
          </View>

          <View
            style={[
              styles.sideSlot,
              { width: logoSlotWidth, height: rowHeight },
            ]}
          >
            {rightSlot}
          </View>
        </View>

        <View
          style={[styles.titleOverlay, { paddingHorizontal: titleGutter }]}
          pointerEvents="box-none"
        >
          <View style={styles.titleContainer} pointerEvents="none">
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
                        ? [
                            styles.titleCompact,
                            isSmallPhone && styles.titleCompactSmall,
                          ]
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
                        (compact
                          ? styles.subtitleCompact
                          : styles.subtitleDefault),
                    ]}
                    numberOfLines={2}
                  >
                    {subtitle}
                  </Text>
                ) : null}
              </>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: UI.header.bg,
    borderBottomWidth: UI.header.borderBottom ? 3 : 0,
    borderBottomColor: UI.header.borderBottom ?? 'transparent',
    paddingBottom: 8,
    paddingHorizontal: 8,
    flexShrink: 0,
  },
  headerContent: {
    position: 'relative',
    width: '100%',
  },
  sideRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  sideSlot: {
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'visible',
  },
  sidePressable: {
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  titleOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  title: {
    color: UI.header.title,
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
    color: UI.header.subtitle,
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
});
