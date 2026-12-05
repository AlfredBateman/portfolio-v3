// Brand logos from simple-icons (CC0), resolved at build time so no icon code ships to the browser.
import * as icons from 'simple-icons';

type SimpleIcon = { title: string; hex: string; path: string };

export function brand(slug?: string): { path: string; color: string } | undefined {
  if (!slug) return undefined;
  const key = 'si' + slug[0].toUpperCase() + slug.slice(1);
  const icon = (icons as unknown as Record<string, SimpleIcon>)[key];
  if (!icon) return undefined;
  // Near-black logos would vanish on the dark page: let those follow the text colour instead.
  const n = parseInt(icon.hex, 16);
  const lum = (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  return { path: icon.path, color: lum < 0.28 ? 'var(--text)' : `#${icon.hex}` };
}

// Two letters for anything without a logo: "LiteLLM" -> "LL", "AWS" -> "AW", "SQL" -> "SQ".
export const monogram = (name: string) => {
  const caps = name.replace(/[^A-Z]/g, '');
  return (caps.length >= 2 ? caps : name.replace(/[^A-Za-z]/g, '')).slice(0, 2).toUpperCase();
};
