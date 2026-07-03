import { FilterDef, ThemeDef } from "./types";

export const THEMES: ThemeDef[] = [
  {
    id: "classic",
    label: "Classic",
    stripBg: "#FBF4E6",
    frameBg: "#FBF4E6",
    accent: "#8E2A22",
    captionColor: "#3B2A20",
    cssFilter: "none",
  },
  {
    id: "vintage",
    label: "Vintage",
    stripBg: "#EFE0BE",
    frameBg: "#E8D6B8",
    accent: "#8A5A2C",
    captionColor: "#4A2E14",
    cssFilter: "sepia(0.45) contrast(1.05) saturate(1.1)",
  },
  {
    id: "bw",
    label: "Black & White",
    stripBg: "#F2F2F0",
    frameBg: "#E5E5E2",
    accent: "#2A2A28",
    captionColor: "#1E1E1C",
    cssFilter: "grayscale(1) contrast(1.1)",
  },
  {
    id: "pink",
    label: "Pink",
    stripBg: "#FBE7EA",
    frameBg: "#F6D3D9",
    accent: "#B7495A",
    captionColor: "#6B2530",
    cssFilter: "saturate(1.15) hue-rotate(-6deg)",
  },
  {
    id: "film",
    label: "Film",
    stripBg: "#F0E6D6",
    frameBg: "#E3D3B8",
    accent: "#6E4A2E",
    captionColor: "#3B2A15",
    cssFilter: "contrast(1.12) saturate(1.2) sepia(0.15)",
  },
  {
    id: "disposable",
    label: "Disposable Camera",
    stripBg: "#F7EFD8",
    frameBg: "#F2E4B8",
    accent: "#C9A227",
    captionColor: "#4A3B12",
    cssFilter: "saturate(1.4) contrast(0.95) brightness(1.08)",
  },
];

export const FILTERS: FilterDef[] = [
  { id: "none", label: "Original", cssFilter: "none" },
  { id: "film", label: "Film", cssFilter: "contrast(1.15) saturate(1.2) sepia(0.12)" },
  { id: "warm", label: "Warm", cssFilter: "sepia(0.25) saturate(1.3) brightness(1.05)" },
  { id: "cold", label: "Cold", cssFilter: "saturate(1.1) hue-rotate(15deg) brightness(1.02)" },
  { id: "vintage", label: "Vintage", cssFilter: "sepia(0.5) contrast(1.1) brightness(0.98)" },
  { id: "polaroid", label: "Polaroid", cssFilter: "contrast(1.05) saturate(0.9) brightness(1.1)" },
  { id: "bw", label: "Black & White", cssFilter: "grayscale(1) contrast(1.15)" },
];

export function getTheme(id: string): ThemeDef {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function getFilter(id: string): FilterDef {
  return FILTERS.find((f) => f.id === id) ?? FILTERS[0];
}

export const POSE_PROMPTS = [
  "Smile 😊",
  "Peace sign ✌️",
  "Make a funny face 😂",
  "Heart hands ❤️",
  "Look surprised 😲",
  "Pretend to laugh 😆",
  "Finger heart 🫰",
  "Wave 👋",
];
