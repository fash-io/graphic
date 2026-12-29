export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export const ACCEPTED_FILE_TYPES = ["image/png", "image/jpeg", "application/pdf"] as const;

export const GARMENT_COLOURS = [
  { value: "white", label: "White tee", chip: "#ffffff" },
  { value: "black", label: "Black tee", chip: "#141614" },
  { value: "heather", label: "Heather grey", chip: "#a9aea6" },
  { value: "no-preference", label: "You pick", chip: "reg-mark" },
] as const;

export type GarmentColour = (typeof GARMENT_COLOURS)[number]["value"];

export const GARMENT_COLOUR_VALUES = GARMENT_COLOURS.map((c) => c.value) as string[];

export const FILE_ACCEPT_ATTR = ".webp,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf";

export const MAX_TEXT = {
  name: 80,
  email: 200,
  social: 100,
  title: 120,
  description: 600,
} as const;

export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
