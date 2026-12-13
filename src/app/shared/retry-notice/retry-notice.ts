import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'div[sanakaRetryNotice]',
  host: { class: 'sanaka-retry-notice', role: 'alert' },
  template: `
    <p class="sanaka-retry-message">{{ message() }}</p>
    <button class="sanaka-outlined-button" type="button" (click)="retryRequested.emit()">
      {{ actionLabel() }}
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RetryNotice {
  readonly message = input.required<string>();
  readonly actionLabel = input.required<string>();
  readonly retryRequested = output<void>();
}
