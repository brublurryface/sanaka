import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'button[sanakaFormSubmit]',
  host: { class: 'sanaka-form-submit', type: 'submit' },
  template: '<ng-content /><span aria-hidden="true">→</span>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormSubmit {}
