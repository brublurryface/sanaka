import { Component, input, signal } from '@angular/core';

import { FormField } from '../../src/app/shared/form-field/form-field';
import { FormSubmit } from '../../src/app/shared/form-field/form-submit';
import { parseFormEmail, EMAIL_MAX_LENGTH } from '../../src/shared/form-email';

@Component({
  selector: 'app-portability-example',
  imports: [FormField, FormSubmit],
  template: ` <article [class.light]="theme() === 'light'">
    <h1>Validação de e-mail</h1>
    <p>Use um endereço de exemplo. Nenhuma mensagem será enviada.</p>
    <form novalidate (submit)="$event.preventDefault(); verify(email.value)">
      <div
        sanakaFormField
        #field="sanakaFormField"
        errorId="email-error"
        error="Informe um e-mail válido."
        [invalid]="state() === 'invalid'"
      >
        <label class="sanaka-form-field__label">
          <span class="sanaka-editorial-label">E-mail</span>
          <input
            type="email"
            #email
            class="sanaka-form-field__control"
            value="nome@example.test"
            required
            [attr.maxlength]="limit"
            [attr.aria-invalid]="field.invalid()"
            [attr.aria-describedby]="field.describedBy()"
            (input)="state.set('idle')"
          />
        </label>
      </div>
      <button sanakaFormSubmit>Validar</button>
      <p role="status">
        {{ state() === 'valid' ? 'Formato válido.' : '' }}
      </p>
    </form>
  </article>`,
  styles: `
    article {
      max-width: 36rem;
      margin: 4vh auto;
      padding: clamp(1rem, 5vw, 3rem);
      background: var(--sanaka-surface);
      color: var(--sanaka-ivory);
      font-family: var(--sanaka-font-body);
    }
    form {
      display: grid;
      gap: var(--sanaka-form-gap);
    }
    button {
      justify-self: start;
    }
    form p {
      margin: 0;
      min-height: 1.5em;
    }
    h1 {
      font-family: var(--sanaka-font-display);
      font-size: clamp(1.5rem, 5vw, 2rem);
      line-height: 1.05;
      margin: 0 0 0.5em;
    }
    .light {
      --sanaka-surface: #f8fafc;
      --sanaka-ivory: #1e293b;
      --sanaka-gold-soft: #334155;
      --sanaka-error: #a0142f;
      --sanaka-form-border: #64748b;
      --sanaka-form-hover-border: #334155;
      --sanaka-form-surface: white;
      --sanaka-form-submit-border: #64748b;
      --sanaka-form-submit-surface: #e2e8f0;
      --sanaka-form-submit-hover: #cbd5e1;
      --sanaka-font-body: system-ui, sans-serif;
      --sanaka-font-display: var(--sanaka-font-body);
    }
  `,
})
export class PortabilityExample {
  readonly theme = input<'light' | 'dark'>('light');
  protected readonly state = signal<'idle' | 'valid' | 'invalid'>('idle');
  protected readonly limit = EMAIL_MAX_LENGTH;
  protected verify(email: string) {
    this.state.set(parseFormEmail(email) ? 'valid' : 'invalid');
  }
}
