import { Component, input, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { FormField } from '../src/app/shared/form-field/form-field';
import { FormSubmit } from '../src/app/shared/form-field/form-submit';
import { parseFormEmail, EMAIL_MAX_LENGTH } from '../src/shared/form-email';

@Component({
  selector: 'app-portability-example',
  imports: [FormField, FormSubmit],
  template: ` <article [class.garden]="garden()">
    <p class="sanaka-editorial-label">Jardim das Águas</p>
    <h1>Oficina de aquarelas</h1>
    <p>Experimente o formulário com dados fictícios. Nada será enviado.</p>
    <form novalidate (submit)="$event.preventDefault(); verify(email.value)">
      <div
        sanakaFormField
        #field="sanakaFormField"
        errorId="garden-error"
        error="Informe um e-mail válido."
        [invalid]="state() === 'invalid'"
      >
        <label class="sanaka-form-field__label">
          <span class="sanaka-editorial-label">E-mail</span>
          <input
            type="email"
            #email
            class="sanaka-form-field__control"
            value="luz@example.test"
            required
            [attr.maxlength]="limit"
            [attr.aria-invalid]="field.invalid()"
            [attr.aria-describedby]="field.describedBy()"
            (input)="state.set('idle')"
          />
        </label>
      </div>
      <button sanakaFormSubmit>Simular inscrição</button>
      <p role="status">
        {{ state() === 'valid' ? 'Inscrição simulada. Nenhum dado enviado.' : '' }}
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
    h1 {
      font-family: var(--sanaka-font-display);
      font-size: clamp(2.1rem, 6vw, 3.6rem);
      line-height: 1.05;
      margin: 0.5em 0;
    }
    .garden {
      --sanaka-surface: #edf5ef;
      --sanaka-ivory: #173a33;
      --sanaka-gold-soft: #15594b;
      --sanaka-error: #9d2135;
      --sanaka-form-border: #51786a;
      --sanaka-form-hover-border: #175749;
      --sanaka-form-surface: white;
      --sanaka-form-submit-border: #15594b;
      --sanaka-form-submit-surface: #d3eade;
      --sanaka-form-submit-hover: #b5d9c6;
      --sanaka-font-display: Georgia, serif;
      --sanaka-form-gap: 0.8rem;
    }
  `,
})
class PortabilityExample {
  readonly garden = input(true);
  protected readonly state = signal<'idle' | 'valid' | 'invalid'>('idle');
  protected readonly limit = EMAIL_MAX_LENGTH;
  protected verify(email: string) {
    this.state.set(parseFormEmail(email) ? 'valid' : 'invalid');
  }
}
export default {
  id: 'fundamentos-portabilidade',
  title: 'Fundamentos/Portabilidade',
  component: PortabilityExample,
  args: { garden: true },
  argTypes: { garden: { name: 'Tema Jardim', control: 'boolean' } },
} satisfies Meta<PortabilityExample>;
export const Default: StoryObj<PortabilityExample> = { name: 'Tema Jardim' };
export const Original: StoryObj<PortabilityExample> = {
  name: 'Tema Sanaka',
  args: { garden: false },
};
