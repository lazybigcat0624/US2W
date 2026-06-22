import { useCallback, useState } from "react";
import { LayoutChangeEvent, useWindowDimensions } from "react-native";

/** iPhone SE / small Android width. */
export const SMALL_PHONE_WIDTH = 375;

/** Short viewport — less vertical room for quiz grids + footer. */
export const SHORT_PHONE_HEIGHT = 700;

/** Very short devices (e.g. older Android with large system bars). */
export const VERY_SHORT_PHONE_HEIGHT = 640;

export function useScreenLayout() {
  const { width, height } = useWindowDimensions();
  const isNarrowPhone = width <= SMALL_PHONE_WIDTH;
  const isShortPhone = height <= SHORT_PHONE_HEIGHT;
  const isVeryShortPhone = height <= VERY_SHORT_PHONE_HEIGHT;
  const isSmallPhone = isNarrowPhone || isShortPhone;

  return {
    width,
    height,
    isNarrowPhone,
    isShortPhone,
    isVeryShortPhone,
    isSmallPhone,
  };
}

/** Measure a container's width/height after layout (excludes sibling chrome). */
export function useMeasuredLayout() {
  const [size, setSize] = useState({ width: 0, height: 0 });

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize((prev) =>
      prev.width === width && prev.height === height ? prev : { width, height },
    );
  }, []);

  return { ...size, onLayout, isReady: size.width > 0 && size.height > 0 };
}

export type PortraitHeroSizeOptions = {
  width: number;
  availableHeight: number;
  isSmallPhone: boolean;
  isVeryShortPhone?: boolean;
  reservedBottom?: number;
  verticalGap?: number;
  verticalPadding?: number;
  aspect?: number;
  maxWidthCap?: number;
};

/** Fit a portrait hero inside measured content area without clipping sibling UI. */
export function computePortraitHeroSize({
  width,
  availableHeight,
  isSmallPhone,
  isVeryShortPhone = false,
  reservedBottom,
  verticalGap,
  verticalPadding,
  aspect = 3 / 4,
  maxWidthCap,
}: PortraitHeroSizeOptions): { width: number; height: number } {
  const bottomReserve =
    reservedBottom ?? (isVeryShortPhone ? 100 : isSmallPhone ? 112 : 128);
  const gap = verticalGap ?? (isSmallPhone ? 10 : 14);
  const padding = verticalPadding ?? (isSmallPhone ? 12 : 20);
  const horizontalInset = isSmallPhone ? 24 : 48;
  const widthCap =
    maxWidthCap ?? (isVeryShortPhone ? 240 : isSmallPhone ? 268 : 320);

  const maxWidth = Math.min(width - horizontalInset, widthCap);
  const maxHeight = Math.max(
    96,
    availableHeight - bottomReserve - gap - padding,
  );

  let heroWidth = maxWidth;
  let heroHeight = heroWidth / aspect;
  if (heroHeight > maxHeight) {
    heroHeight = maxHeight;
    heroWidth = heroHeight * aspect;
  }

  return {
    width: Math.round(heroWidth),
    height: Math.round(heroHeight),
  };
}
