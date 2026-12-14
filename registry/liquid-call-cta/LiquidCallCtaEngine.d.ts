export type LiquidAction = "book" | "highlights" | "profile";

export interface LiquidCallCtaOptions {
  /** Main button label; also becomes the accessible name. Default "Book a call". */
  label?: string;
  /** Disables all three buttons and cancels every animation. */
  disabled?: boolean;
  /** Called with the action the visitor picked. Nothing is navigated for you. */
  onAction?: ((action: LiquidAction) => void) | null;
  /** Scene height in px. Omit to fill the parent / viewport. */
  height?: number | null;
  /** Overrides the system "reduce motion" preference in both directions. */
  reducedMotion?: boolean | null;
}

export interface LiquidCallCtaHandle {
  update(next: LiquidCallCtaOptions): void;
  destroy(): void;
  readonly hasWebGL: boolean;
  readonly canvas: HTMLCanvasElement;
}

/** Injects the widget stylesheet once per document. Idempotent. */
export declare function injectStyles(): void;

export declare function createLiquidCallCta(
  host: HTMLElement,
  options?: LiquidCallCtaOptions,
): LiquidCallCtaHandle;
