import { Component, input } from '@angular/core';
@Component({
  selector: 'app-secondary-typography',
  template: `
    <dl>
      <dt>Descrição</dt>
      <dd class="sanaka-description">{{ description() }}</dd>
      <dt>Instrução</dt>
      <dd class="sanaka-supporting-text">{{ help() }}</dd>
      <dt>Lista vazia</dt>
      <dd class="sanaka-empty-state">{{ empty() }}</dd>
      <dt>Contador</dt>
      <dd class="sanaka-counter">{{ counter() }}</dd>
      <dt>Metadados</dt>
      <dd class="sanaka-metadata">{{ metadata() }}</dd>
      <dt>Metadados compactos</dt>
      <dd class="sanaka-metadata sanaka-metadata--compact">{{ metadata() }}</dd>
      <dt>Confirmação</dt>
      <dd class="sanaka-feedback sanaka-feedback--success">{{ success() }}</dd>
      <dt>Erro de envio</dt>
      <dd class="sanaka-feedback sanaka-feedback--error">{{ error() }}</dd>
    </dl>
  `,
  styles: [
    `
      dl {
        max-width: 36rem;
        margin: 0;
        overflow-wrap: anywhere;
      }
      dt {
        color: var(--sanaka-gold-soft);
        font-weight: 700;
      }
      dd {
        margin: 0.25rem 0 1.25rem;
      }
    `,
  ],
})
export class SecondaryTypography {
  readonly description = input.required<string>();
  readonly help = input.required<string>();
  readonly empty = input.required<string>();
  readonly counter = input.required<string>();
  readonly metadata = input.required<string>();
  readonly success = input.required<string>();
  readonly error = input.required<string>();
}
