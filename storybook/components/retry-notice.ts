import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

import { RetryNotice } from '../../src/app/shared/retry-notice/retry-notice';

@Component({
  selector: 'app-retry-notice-example',
  imports: [RetryNotice],
  template: `
    <div
      sanakaRetryNotice
      [class.sanaka-retry-notice--centered]="centered()"
      [message]="message()"
      [actionLabel]="actionLabel()"
      (retryRequested)="attempts.update(increment)"
    ></div>
    <p class="sanaka-counter" role="status">Tentativas solicitadas: {{ attempts() }}</p>
  `,
  styles: `
    :host {
      display: block;
    }

    [role='status'] {
      margin: 2rem 0 0;
    }

    .sanaka-retry-notice--centered + [role='status'] {
      text-align: center;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RetryNoticeExample {
  readonly centered = input(false);
  readonly message = input.required<string>();
  readonly actionLabel = input.required<string>();
  protected readonly attempts = signal(0);
  protected readonly increment = (value: number) => value + 1;
}
