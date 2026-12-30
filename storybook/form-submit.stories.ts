import { FormSubmitExample } from './components/form-submit';
import type { Meta, StoryObj } from '@storybook/angular-vite';
const meta: Meta<FormSubmitExample> = {
  id: 'controles-envio',
  title: 'Controles/Botão de envio',
  component: FormSubmitExample,
  tags: ['autodocs'],
  args: { label: 'Enviar mensagem', sending: false },
  parameters: {
    docs: {
      description: {
        component:
          'Contato e Newsletter usam `button[sanakaFormSubmit]`. O botão nativo envia o formulário e mantém a seta decorativa fora do nome acessível. A página fornece o texto traduzido, a posição e o estado desabilitado. Altere o rótulo em Controls ou use Tab para conferir o foco. Este exemplo não envia dados.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<FormSubmitExample>;

export const Default: Story = { name: 'Padrão' };
export const Sending: Story = { name: 'Enviando', args: { sending: true } };
