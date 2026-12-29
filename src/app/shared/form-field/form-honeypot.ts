import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'div[sanakaFormHoneypot]',
  host: { class: 'sanaka-form-honeypot', 'aria-hidden': 'true' },
  imports: [ReactiveFormsModule],
  template: `
    <label
      ><ng-content />
      <input type="text" name="website" [formControl]="control()" autocomplete="off" tabindex="-1"
    /></label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormHoneypot {
  readonly control = input.required<FormControl<string>>();
}
