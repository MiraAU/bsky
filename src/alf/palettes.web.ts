import {DEFAULT_PALETTE, invertPalette, type Palette} from '@bsky.app/alf'

/*
 * Web uses a classic microblog look: a bright blue accent, neutral grays, and a
 * true black dark theme. Native keeps the stock ALF palettes.
 */

const accent = {
  pink: '#F91880',
  like: '#F91880',

  primary_25: '#F5FAFE',
  primary_50: '#E8F5FD',
  primary_100: '#D2EBFB',
  primary_200: '#A5D7F8',
  primary_300: '#77C3F5',
  primary_400: '#4AAFF2',
  primary_500: '#1D9BF0',
  primary_600: '#1A8CD8',
  primary_700: '#1771B0',
  primary_800: '#125A8C',
  primary_900: '#0D4268',
  primary_950: '#0A3250',
  primary_975: '#062338',
}

export const lightSourcePalette: Palette = {
  ...DEFAULT_PALETTE,
  ...accent,
  contrast_0: '#FFFFFF',
  contrast_25: '#F7F9F9',
  contrast_50: '#EFF3F4',
  contrast_100: '#EFF3F4',
  contrast_200: '#CFD9DE',
  contrast_300: '#B9CAD3',
  contrast_400: '#829AAB',
  contrast_500: '#536471',
  contrast_600: '#536471',
  contrast_700: '#536471',
  contrast_800: '#333F48',
  contrast_900: '#273340',
  contrast_950: '#1D252D',
  contrast_975: '#141A1F',
  contrast_1000: '#0F1419',
}

/*
 * The dark themes are written the way they appear on screen (contrast_0 is the
 * background), then inverted because `createThemes` inverts them again.
 */
const darkPalette: Palette = {
  ...DEFAULT_PALETTE,
  ...invertPalette({...DEFAULT_PALETTE, ...accent}),
  contrast_0: '#000000',
  contrast_25: '#16181C',
  contrast_50: '#202327',
  contrast_100: '#2F3336',
  contrast_200: '#333639',
  contrast_300: '#3E4144',
  contrast_400: '#5B6065',
  contrast_500: '#71767B',
  contrast_600: '#71767B',
  contrast_700: '#71767B',
  contrast_800: '#B4BABF',
  contrast_900: '#D6D9DB',
  contrast_950: '#E7E9EA',
  contrast_975: '#EFF1F1',
  contrast_1000: '#E7E9EA',
}

const dimPalette: Palette = {
  ...darkPalette,
  contrast_0: '#15202B',
  contrast_25: '#1E2732',
  contrast_50: '#273340',
  contrast_100: '#38444D',
  contrast_200: '#425364',
  contrast_300: '#4D5E6E',
  contrast_400: '#6B7D8C',
  contrast_500: '#8B98A5',
  contrast_600: '#8B98A5',
  contrast_700: '#8B98A5',
  contrast_800: '#C4CFD6',
  contrast_900: '#E1E8ED',
  contrast_950: '#F7F9F9',
  contrast_975: '#FBFCFC',
  contrast_1000: '#F7F9F9',
}

export const defaultPalette = invertPalette(darkPalette)
export const subduedPalette = invertPalette(dimPalette)
