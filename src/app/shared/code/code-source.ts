/** Posições no texto original, incluindo espaços e comentários. */
export interface CodeToken {
  readonly start: number;
  readonly end: number;
  readonly className: string;
}
export interface CodeSource {
  readonly text: string;
  readonly tokens: readonly CodeToken[];
}
