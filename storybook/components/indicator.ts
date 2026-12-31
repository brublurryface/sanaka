import { Component, input } from '@angular/core';
import { LoadingIndicator } from '../../src/app/shared/loading-indicator/loading-indicator';
import type { LoadingVariant } from '../../src/app/shared/loading-indicator/loading-artwork';
@Component({
  selector: 'app-loading-state',
  imports: [LoadingIndicator],
  template: `<app-loading-indicator
    [label]="label()"
    [variant]="variant()"
    [compact]="compact()"
    [fullPage]="fullPage()"
  />`,
})
export class LoadingState {
  readonly label = input.required<string>();
  readonly variant = input.required<LoadingVariant>();
  readonly fullPage = input(false);
  readonly compact = input(false);
}
