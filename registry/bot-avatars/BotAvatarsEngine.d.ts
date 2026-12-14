export type BotShape = "capsule" | "circle" | "square" | "hex" | "drop" | "tablet";
export type BotMaterial = "glass" | "clay" | "metal";
export type BotMood = "idle" | "work" | "sleep";

export interface BotAvatarsOptions {
  /** Stage height in px. Omit to fill the parent. */
  height?: number | null;
  /** Overrides the system "reduce motion" preference in both directions. */
  reducedMotion?: boolean | null;
}

export interface BotAvatarsHandle {
  update(next: BotAvatarsOptions): void;
  destroy(): void;
  readonly canvas: HTMLCanvasElement;
}

export declare const SHAPES: ReadonlyArray<{ id: BotShape; name: string }>;
export declare const MATERIALS: ReadonlyArray<{ id: BotMaterial; name: string }>;
export declare const MOODS: ReadonlyArray<{ id: BotMood; name: string }>;
export declare const SIZES: ReadonlyArray<number>;

/** Injects the widget stylesheet once per document. Idempotent. */
export declare function injectStyles(): void;

export declare function createBotAvatars(
  host: HTMLElement,
  options?: BotAvatarsOptions,
): BotAvatarsHandle;
