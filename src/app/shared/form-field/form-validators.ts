import type { ValidatorFn } from '@angular/forms';
import { parseFormEmail } from '../../../shared/form-email';

export const requiredEmail: ValidatorFn = (control) =>
  parseFormEmail(control.value) ? null : { email: true };

export const requiredText: ValidatorFn = (control) =>
  typeof control.value === 'string' && control.value.trim() ? null : { required: true };
