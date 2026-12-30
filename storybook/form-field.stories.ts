import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { FormField } from '../src/app/shared/form-field/form-field';

let nextExampleId = 0;

@Component({
  selector: 'app-form-field-example',
  imports: [FormField],
  template: `
    <div
      sanakaFormField
      #field="sanakaFormField"
      [errorId]="errorId"
      [descriptionId]="descriptionId"
      [error]="error()"
      [invalid]="validation() ?? invalid()"
    >
      <div class="sanaka-form-field__label">
        <label [for]="fieldId" class="sanaka-editorial-label">E-mail</label>
        <p [id]="descriptionId" class="form-field-example__help">
          Usado para confirmar a assinatura.
        </p>
        <input
          [id]="fieldId"
          class="sanaka-form-field__control"
          type="email"
          #email
          (blur)="validation.set(!email.validity.valid)"
          (input)="validation.set(!email.validity.valid)"
          autocomplete="email"
          required
          [attr.aria-invalid]="field.invalid()"
          [attr.aria-describedby]="field.describedBy()"
        />
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      max-inline-size: 19rem;
    }

    .form-field-example__help {
      margin: 0;
      color: var(--sanaka-ivory-muted);
      font-size: 0.82rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormFieldExample {
  readonly validation = signal<boolean | null>(null);
  readonly invalid = input.required<boolean>();
  readonly error = input.required<string>();

  // A página Docs renderiza várias instâncias do exemplo no mesmo documento.
  protected readonly fieldId = `catalog-email-${nextExampleId++}`;
  protected readonly errorId = `${this.fieldId}-error`;
  protected readonly descriptionId = `${this.fieldId}-description`;
}

const meta: Meta<FormFieldExample> = {
  id: 'controles-campo-de-formulario',
  title: 'Controles/Campo de formulário',
  component: FormFieldExample,
  tags: ['autodocs'],
  args: { invalid: false, error: 'Informe um e-mail válido.' },
  parameters: {
    docs: {
      description: {
        component:
          'Contato e Newsletter usam `sanakaFormField` para exibir o aviso abaixo do controle. A tela fornece a mensagem traduzida e decide quando a validação aparece. O aviso reserva espaço quando oculto e `describedBy()` reúne o erro visível e a descrição adicional.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<FormFieldExample>;

export const Default: Story = {
  name: 'Padrão',
};

export const Invalid: Story = {
  name: 'Com aviso',
  args: { invalid: true },
};

export const LongError: Story = {
  name: 'Aviso em duas linhas',
  args: { invalid: true, error: 'Informe um e-mail válido, com no máximo 254 caracteres.' },
};
