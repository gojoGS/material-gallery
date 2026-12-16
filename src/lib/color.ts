import {
  Hct,
  argbFromHex,
  hexFromArgb,
} from '@material/material-color-utilities';

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function byteToHex(value: number): string {
  return clamp(Math.round(value), 0, 255).toString(16).padStart(2, '0');
}

export function rgbToHex({ r, g, b }: Rgb): string {
  return `#${byteToHex(r)}${byteToHex(g)}${byteToHex(b)}`.toUpperCase();
}

/** Parse #RGB, #RGBA, #RRGGBB, #RRGGBBAA or rgb()/rgba() into #RRGGBB. */
export function normalizeHex(input: string): string | null {
  if (typeof input !== 'string') return null;
  const value = input.trim();
  if (!value) return null;

  const hex = value.match(/^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hex) {
    let digits = hex[1];
    if (digits.length === 3 || digits.length === 4) {
      digits = digits
        .slice(0, 3)
        .split('')
        .map((c) => c + c)
        .join('');
    }
    if (digits.length === 8) digits = digits.slice(0, 6);
    return `#${digits.toUpperCase()}`;
  }

  const rgb = value.match(
    /^rgba?\(\s*([\d.]+%?)\s*[, ]\s*([\d.]+%?)\s*[, ]\s*([\d.]+%?)(?:\s*[,/]\s*[\d.]+%?)?\s*\)$/i,
  );
  if (rgb) {
    const channels = rgb.slice(1, 4).map((part) => {
      if (part.endsWith('%')) return (parseFloat(part) / 100) * 255;
      return parseFloat(part);
    });
    if (channels.some((n) => Number.isNaN(n))) return null;
    return rgbToHex({ r: channels[0], g: channels[1], b: channels[2] });
  }

  return null;
}

export function hexToRgb(hex: string): Rgb {
  const normalized = normalizeHex(hex);
  if (!normalized) return { r: 0, g: 0, b: 0 };
  const value = parseInt(normalized.slice(1), 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  const l = (max + min) / 2;
  let h = 0;
  if (delta !== 0) {
    if (max === rn) h = ((gn - bn) / delta) % 6;
    else if (max === gn) h = (bn - rn) / delta + 2;
    else h = (rn - gn) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function channelLuminance(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (
    0.2126 * channelLuminance(r) +
    0.7152 * channelLuminance(g) +
    0.0722 * channelLuminance(b)
  );
}

/** WCAG 2.x contrast ratio, between 1 and 21. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

export interface ContrastVerdict {
  pass: boolean;
  label: string;
}

export function contrastVerdict(ratio: number, min = 4.5): ContrastVerdict {
  if (ratio < min) return { pass: false, label: 'Fail' };
  if (min >= 4.5) {
    return { pass: true, label: ratio >= 7 ? 'AAA' : 'AA' };
  }
  if (ratio >= 4.5) return { pass: true, label: 'AA' };
  return { pass: true, label: 'UI 3:1' };
}

export function hctOf(hex: string): { hue: number; chroma: number; tone: number } {
  const normalized = normalizeHex(hex) ?? '#000000';
  const hct = Hct.fromInt(argbFromHex(normalized));
  return {
    hue: Math.round(hct.hue),
    chroma: Math.round(hct.chroma),
    tone: Math.round(hct.tone),
  };
}

/**
 * Nudge a foreground color along its HCT tone axis until it reaches the
 * requested contrast against a background. Hue and chroma are preserved
 * where the color space allows it.
 */
export function makeAccessible(
  foreground: string,
  background: string,
  minRatio = 4.5,
): string {
  const fg = normalizeHex(foreground) ?? '#000000';
  const bg = normalizeHex(background) ?? '#FFFFFF';
  if (contrastRatio(fg, bg) >= minRatio) return fg;

  const source = Hct.fromInt(argbFromHex(fg));
  const startTone = clamp(source.tone, 0, 100);

  for (let delta = 1; delta <= 100; delta += 1) {
    for (const direction of [-1, 1]) {
      const tone = startTone + direction * delta;
      if (tone < 0 || tone > 100) continue;
      const candidate = hexFromArgb(
        Hct.from(source.hue, source.chroma, tone).toInt(),
      ).toUpperCase();
      if (contrastRatio(candidate, bg) >= minRatio) return candidate;
    }
  }

  const black = '#000000';
  const white = '#FFFFFF';
  return contrastRatio(black, bg) >= contrastRatio(white, bg) ? black : white;
}

/** Create a plausible seed color from a random hue using HCT. */
export function randomSeed(): string {
  const hue = Math.random() * 360;
  const chroma = 42 + Math.random() * 38;
  const tone = 38 + Math.random() * 20;
  return hexFromArgb(Hct.from(hue, chroma, tone).toInt()).toUpperCase();
}

/** Useful for swatch text color: pick black or white for contrast. */
export function readableOn(background: string): string {
  return contrastRatio(background, '#FFFFFF') >= contrastRatio(background, '#000000')
    ? '#FFFFFF'
    : '#000000';
}
