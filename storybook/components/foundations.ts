import { Component } from '@angular/core';
@Component({
  selector: 'app-foundations',
  template: ` <article>
    <p class="sanaka-editorial-label">Fundamentos · Sanaka</p>
    <h1>Cor, letra e espaço</h1>
    <p class="sanaka-supporting-text">
      Cormorant Garamond dá forma aos títulos. Inter acompanha a leitura e identifica os controles.
    </p>
    <h2>Paleta</h2>
    <ul>
      @for (color of colors; track color) {
        <li>
          <span aria-hidden="true" [style.background]="'var(--sanaka-' + color + ')'"></span
          ><code>--sanaka-{{ color }}</code>
        </li>
      }
    </ul>
    <h2>Medidas em uso</h2>
    <p>
      As barras mostram o espaço ocupado no navegador. Redimensione a janela para ver a margem do
      cabeçalho se ajustar.
    </p>
    <dl>
      <dt>Intervalo entre rótulo e campo</dt>
      <dd style="width:var(--sanaka-form-gap)"></dd>
      <dt>Altura mínima do campo</dt>
      <dd style="width:var(--sanaka-form-height)"></dd>
      <dt>Início do conteúdo</dt>
      <dd style="width:var(--sanaka-space-page-content-start)"></dd>
      <dt>Espaço vertical do cabeçalho</dt>
      <dd style="width:var(--sanaka-space-page-hero-block)"></dd>
    </dl>
  </article>`,
  styles: [
    `
      article {
        max-width: 68rem;
        margin: auto;
        padding: clamp(0.5rem, 4vw, 3rem);
      }
      h1,
      h2 {
        font-family: var(--sanaka-font-display);
        font-weight: 500;
        line-height: 1.03;
        margin: 0.65em 0 0.35em;
      }
      h1 {
        font-size: var(--sanaka-type-page-title-size);
      }
      h2 {
        font-size: 2.1rem;
      }
      p {
        max-width: 40rem;
      }
      ul {
        padding: 0;
        display: grid;
        gap: 1rem;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
      }
      li {
        display: grid;
        gap: 0.4rem;
        overflow-wrap: anywhere;
      }
      span {
        display: block;
        height: 3.5rem;
        border: 1px solid var(--sanaka-form-border);
      }
      dd {
        margin: 0.35rem 0 1rem;
        background: var(--sanaka-gold-soft);
        height: 0.45rem;
      }
    `,
  ],
})
export class Foundations {
  readonly colors = [
    'bg',
    'surface',
    'surface-soft',
    'ivory',
    'ivory-muted',
    'gold',
    'gold-soft',
    'error',
    'fire',
    'fire-deep',
    'jewel-blue',
    'jewel-violet',
    'jewel-purple',
    'samvit-mustard',
  ];
}
