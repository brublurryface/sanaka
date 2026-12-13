import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export type RetryAppearance = 'outlined' | 'text' | 'centered' | 'panel' | 'surface';

@Component({
  selector: 'div[sanakaRetryNotice]',
  host: { class: 'sanaka-retry-notice', role: 'alert', '[attr.data-appearance]': 'appearance()' },
  template: `
    <p>{{ message() }}</p>
    <button type="button" (click)="retryRequested.emit()">{{ actionLabel() }}</button>
  `,
  styleUrl: './retry-notice.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RetryNotice {
  readonly appearance = input<RetryAppearance>('outlined');
  readonly message = input.required<string>();
  readonly actionLabel = input.required<string>();
  readonly retryRequested = output<void>();
}
