import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

import { FormField } from '../src/app/shared/form-field/form-field';

@Component({
  selector: 'app-form-field-example',
  imports: [FormField],
  template: `
    <div
      sanakaFormField
      #field="sanakaFormField"
      errorId="catalog-email-error"
      descriptionId="catalog-email-description"
      [error]="error()"
      [invalid]="invalid()"
    >
      <label class="sanaka-form-field__label">
        <span class="sanaka-editorial-label">E-mail</span>
        <input
          class="sanaka-form-field__control"
          type="email"
          autocomplete="email"
          required
          [attr.aria-invalid]="field.invalid()"
          [attr.aria-describedby]="field.describedBy()"
        />
      </label>
    </div>
    <p id="catalog-email-description">Use um endereço em que você possa receber mensagens.</p>
  `,
  styles: `
    :host {
      display: block;
      max-inline-size: 19rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormFieldExample {
  readonly invalid = input(false);
  readonly error = input('Informe um e-mail válido.');
}

const meta: Meta<FormFieldExample> = {
  id: 'controles-campo-de-formulario',
  title: 'Controles/Campo de formulário',
  component: FormFieldExample,
  tags: ['autodocs'],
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
  args: { error: 'Informe um e-mail válido, com no máximo 254 caracteres.' },
};

export const Invalid: Story = {
  name: 'Com aviso',
  args: { invalid: true },
};

export const LongError: Story = {
  name: 'Aviso em duas linhas',
  args: { invalid: true, error: 'Informe um e-mail válido, com no máximo 254 caracteres.' },
};
