import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'div[sanakaFormField]',
  exportAs: 'sanakaFormField',
  template: `
    <ng-content />
    <small class="sanaka-form-field__error" [id]="errorId()" [attr.aria-hidden]="!invalid()">
      {{ error() }}
    </small>
  `,
  host: { class: 'sanaka-form-field' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormField {
  readonly errorId = input.required<string>();
  readonly error = input.required<string>();
  readonly invalid = input.required<boolean>();
  readonly descriptionId = input('');

  readonly describedBy = computed(
    () =>
      [this.invalid() && this.errorId(), this.descriptionId()].filter(Boolean).join(' ') || null,
  );
}
