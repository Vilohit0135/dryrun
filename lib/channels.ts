import type { CSSProperties } from "react";

/*
  Channel registry. Each channel's dashboard takes on that platform's own
  surfaces, ink and accent so a connected account feels like home.
  LinkedIn is the only live channel in the POC; the rest are UI previews.
*/

export type ChannelId = "linkedin" | "instagram" | "tiktok" | "youtube" | "x" | "facebook";

export type ChannelTheme = {
  bg: string;
  surface: string;
  surface2: string;
  ink: string;
  muted: string;
  border: string;
  accent: string;
  accentInk: string;
  accent2?: string;
  gradient?: string;
  scheme: "light" | "dark";
};

export type Channel = {
  id: ChannelId;
  name: string;
  status: "live" | "preview";
  format: "text" | "video" | "image";
  /** what a "post" is called on this platform */
  unit: string;
  /** the default audience we'd seed the crowd with */
  defaultAudience: string;
  video: boolean;
  theme: ChannelTheme;
  /** default for the UI-only "connected" state */
  connectedByDefault: boolean;
};

export const CHANNELS: Channel[] = [
  {
    id: "linkedin",
    name: "LinkedIn",
    status: "live",
    format: "text",
    unit: "post",
    defaultAudience: "Recruiters and hiring managers in tech",
    video: false,
    connectedByDefault: false,
    theme: {
      bg: "#f4f2ee",
      surface: "#ffffff",
      surface2: "#eef3f8",
      ink: "#191919",
      muted: "#666666",
      border: "#e0dfdc",
      accent: "#0a66c2",
      accentInk: "#ffffff",
      scheme: "light",
    },
  },
  {
    id: "instagram",
    name: "Instagram",
    status: "preview",
    format: "image",
    unit: "reel",
    defaultAudience: "Local parents in Austin",
    video: true,
    connectedByDefault: true,
    theme: {
      bg: "#fafafa",
      surface: "#ffffff",
      surface2: "#efefef",
      ink: "#262626",
      muted: "#737373",
      border: "#dbdbdb",
      accent: "#d62976",
      accentInk: "#ffffff",
      accent2: "#4f5bd5",
      gradient: "linear-gradient(45deg, #feda75 0%, #fa7e1e 25%, #d62976 50%, #962fbf 75%, #4f5bd5 100%)",
      scheme: "light",
    },
  },
  {
    id: "tiktok",
    name: "TikTok",
    status: "preview",
    format: "video",
    unit: "video",
    defaultAudience: "Early-career job seekers, 20–28",
    video: true,
    connectedByDefault: true,
    theme: {
      bg: "#121212",
      surface: "#1e1e1e",
      surface2: "#2a2a2a",
      ink: "#ffffff",
      muted: "#a8a8a8",
      border: "#2f2f2f",
      accent: "#fe2c55",
      accentInk: "#ffffff",
      accent2: "#25f4ee",
      scheme: "dark",
    },
  },
  {
    id: "youtube",
    name: "YouTube",
    status: "preview",
    format: "video",
    unit: "short",
    defaultAudience: "Data analysts learning SQL",
    video: true,
    connectedByDefault: true,
    theme: {
      bg: "#ffffff",
      surface: "#ffffff",
      surface2: "#f2f2f2",
      ink: "#0f0f0f",
      muted: "#606060",
      border: "#e5e5e5",
      accent: "#ff0000",
      accentInk: "#ffffff",
      scheme: "light",
    },
  },
  {
    id: "x",
    name: "X",
    status: "preview",
    format: "text",
    unit: "post",
    defaultAudience: "Founders and early-stage investors",
    video: false,
    connectedByDefault: false,
    theme: {
      bg: "#000000",
      surface: "#16181c",
      surface2: "#202327",
      ink: "#e7e9ea",
      muted: "#71767b",
      border: "#2f3336",
      accent: "#1d9bf0",
      accentInk: "#ffffff",
      scheme: "dark",
    },
  },
  {
    id: "facebook",
    name: "Facebook",
    status: "preview",
    format: "image",
    unit: "post",
    defaultAudience: "Neighbours within 10 miles of the shop",
    video: true,
    connectedByDefault: false,
    theme: {
      bg: "#f0f2f5",
      surface: "#ffffff",
      surface2: "#e4e6eb",
      ink: "#050505",
      muted: "#65676b",
      border: "#ced0d4",
      accent: "#0866ff",
      accentInk: "#ffffff",
      scheme: "light",
    },
  },
];

export function getChannel(id: string): Channel | undefined {
  return CHANNELS.find((c) => c.id === id);
}

/** CSS custom properties for a themed channel area */
export function themeVars(t: ChannelTheme): CSSProperties {
  return {
    ["--ch-bg" as string]: t.bg,
    ["--ch-surface" as string]: t.surface,
    ["--ch-surface-2" as string]: t.surface2,
    ["--ch-ink" as string]: t.ink,
    ["--ch-muted" as string]: t.muted,
    ["--ch-border" as string]: t.border,
    ["--ch-accent" as string]: t.accent,
    ["--ch-accent-ink" as string]: t.accentInk,
    ["--ch-accent-2" as string]: t.accent2 ?? t.accent,
    ["--ch-gradient" as string]: t.gradient ?? t.accent,
    colorScheme: t.scheme,
  };
}
