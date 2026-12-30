import { afterNextRender, Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';

@Component({
  selector: 'app-control-tokens',
  template: `
    <article>
      <p class="sanaka-editorial-label">Fundamentos · Controles</p>
      <h1>Tokens dos controles</h1>
      <p class="sanaka-supporting-text">
        A busca e o seletor compartilham a borda e o fundo em repouso. O formulário usa sua própria
        superfície. Os valores abaixo vêm do CSS carregado neste exemplo.
      </p>
      @for (group of groups(); track group.label) {
        <section>
          <h2>{{ group.label }}</h2>
          <dl>
            @for (token of group.tokens; track token.name) {
              <div>
                <dt>
                  <code>{{ token.name }}</code>
                </dt>
                <dd>
                  @if (token.color) {
                    <span aria-hidden="true" [style.background]="token.value"></span>
                  }
                  {{ token.value }}
                </dd>
              </div>
            }
          </dl>
        </section>
      }
    </article>
  `,
  styles: `
    article {
      max-width: 62rem;
      margin: auto;
      padding: clamp(0.25rem, 3vw, 2rem);
    }
    h1,
    h2 {
      font-family: var(--sanaka-font-display);
      font-weight: var(--sanaka-type-page-title-weight);
      line-height: 1.08;
    }
    h1 {
      font-size: clamp(2.5rem, 6vw, 4rem);
      margin: 0.35em 0;
    }
    h2 {
      font-size: 2rem;
      margin: 1.5em 0 0.35em;
      color: var(--sanaka-gold-soft);
    }
    p {
      max-width: 44rem;
    }
    dl > div {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
      align-items: center;
      gap: 0.45rem;
      padding: 0.8rem 0;
      border-top: 1px solid var(--sanaka-control-border);
      overflow-wrap: anywhere;
    }
    dd {
      margin: 0;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: var(--sanaka-ivory-muted);
    }
    span {
      flex: 0 0 2.5rem;
      height: 1.6rem;
      border: 1px solid var(--sanaka-control-border);
    }
  `,
})
class ControlTokens {
  protected readonly groups = signal<
    { label: string; tokens: { name: string; value: string; color: boolean }[] }[]
  >([]);
  constructor() {
    afterNextRender(() => {
      const style = getComputedStyle(document.documentElement);
      const names = Array.from(style)
        .filter((name) => name.startsWith('--sanaka-'))
        .sort();
      const sections = {
        control: 'Base de busca e seleção',
        search: 'Busca e ação de limpar',
        select: 'Seletor',
        form: 'Formulário e envio',
      };
      this.groups.set(
        Object.entries(sections).map(([prefix, label]) => ({
          label,
          tokens: names
            .filter((name) => name.startsWith('--sanaka-' + prefix + '-'))
            .map((name) => {
              const value = style.getPropertyValue(name).trim();
              return { name, value, color: CSS.supports('color', value) };
            }),
        })),
      );
    });
  }
}

export default {
  id: 'fundamentos-controles',
  title: 'Fundamentos/Controles',
  component: ControlTokens,
  parameters: { controls: { disable: true } },
} satisfies Meta<ControlTokens>;
export const Default: StoryObj<ControlTokens> = { name: 'Tokens em uso' };
