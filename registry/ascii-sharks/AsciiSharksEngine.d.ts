export type SharkKind = "classic" | "hammerhead" | "tiger" | "zebra" | "greathammer" | "mako" | "thresher" | "nurse";
export type FishKind = "sardine" | "anchovy" | "silverside" | "mackerel" | "goby";

export interface SharkSpec { kind: SharkKind; size?: number }

export interface AsciiSharksMessage { text: string; attachments: File[] }

export interface AsciiSharksOptions {
  theme?: "light" | "dark";
  paused?: boolean;
  speed?: number;
  seed?: number;
  fishCount?: number | null;
  sharks?: SharkSpec[];
  showComposer?: boolean;
  height?: number | null;
  reducedMotion?: boolean | null;
  onSubmit?: ((msg: AsciiSharksMessage) => void) | null;
  onVoiceInput?: (() => void) | null;
}

export interface AsciiSharksHandle {
  update(next: AsciiSharksOptions): void;
  destroy(): void;
  pause(v: boolean): void;
  readonly canvas: HTMLCanvasElement;
}

export declare const SPECIES: SharkKind[];
export declare const FISH_SPECIES: FishKind[];
export declare function injectStyles(): void;
export declare function createAsciiSharks(host: HTMLElement, options?: AsciiSharksOptions): AsciiSharksHandle;
