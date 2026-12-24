import {createThemes} from '@bsky.app/alf'

import {
  defaultPalette,
  lightSourcePalette,
  subduedPalette,
} from '#/alf/palettes'

/*
 * `createThemes` derives dark and dim by inverting its inputs, so the light
 * theme is built separately to allow light and dark to differ on web.
 */
const DEFAULT_THEMES = {
  ...createThemes({defaultPalette, subduedPalette}),
  light: createThemes({
    defaultPalette: lightSourcePalette,
    subduedPalette,
  }).light,
}

export const themes = {
  lightPalette: DEFAULT_THEMES.light.palette,
  darkPalette: DEFAULT_THEMES.dark.palette,
  dimPalette: DEFAULT_THEMES.dim.palette,
  light: DEFAULT_THEMES.light,
  dark: DEFAULT_THEMES.dark,
  dim: DEFAULT_THEMES.dim,
}

/**
 * @deprecated use ALF and access palette from `useTheme()`
 */
export const lightPalette = DEFAULT_THEMES.light.palette
/**
 * @deprecated use ALF and access palette from `useTheme()`
 */
export const darkPalette = DEFAULT_THEMES.dark.palette
/**
 * @deprecated use ALF and access palette from `useTheme()`
 */
export const dimPalette = DEFAULT_THEMES.dim.palette
/**
 * @deprecated use ALF and access theme from `useTheme()`
 */
export const light = DEFAULT_THEMES.light
/**
 * @deprecated use ALF and access theme from `useTheme()`
 */
export const dark = DEFAULT_THEMES.dark
/**
 * @deprecated use ALF and access theme from `useTheme()`
 */
export const dim = DEFAULT_THEMES.dim
