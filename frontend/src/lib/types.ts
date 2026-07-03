export type RoomState =
  | "WAITING"
  | "PAIRED"
  | "READY"
  | "ACTIVE"
  | "COMPLETE"
  | "EXPIRED";

export interface Participant {
  id: string;
  name: string;
  ready: boolean;
}

export interface Room {
  code: string;
  state: RoomState;
  theme: ThemeId;
  filter: FilterId;
  capturesTaken: number;
  photostripUrl: string | null;
  createdAt: number;
  expiresAt: number;
  participants: Participant[];
}

export type ThemeId =
  | "classic"
  | "vintage"
  | "bw"
  | "pink"
  | "film"
  | "disposable";

export type FilterId =
  | "none"
  | "film"
  | "warm"
  | "cold"
  | "vintage"
  | "polaroid"
  | "bw";

export interface ThemeDef {
  id: ThemeId;
  label: string;
  stripBg: string;
  frameBg: string;
  accent: string;
  captionColor: string;
  cssFilter: string;
}

export interface FilterDef {
  id: FilterId;
  label: string;
  cssFilter: string;
}

export interface CapturedShot {
  index: number;
  dataUrl: string;
  prompt: string;
}
