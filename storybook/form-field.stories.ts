import { FormFieldExample } from './components/form-field';
import type { Meta, StoryObj } from '@storybook/angular-vite';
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
