/// <reference types="vite/client" />
import { Component, computed, input, signal } from '@angular/core';

// O exemplo exibido e o código para consulta vêm do mesmo arquivo.
const sources = import.meta.glob<string>('./*.stories.ts', {
  query: '?catalog-source',
  import: 'default',
  eager: true,
});
const guides: Record<string, [file: string, experiment: string, usage: string]> = {
  'fundamentos-identidade': [
    'foundations',
    'Compare as cores e os níveis de texto. Selecione um nome de variável para usar em var().',
    'A folha global define a identidade. Use as variáveis de tema nos estilos consumidores.',
  ],
  'fundamentos-controles': [
    'control-tokens',
    'Compare fundo, altura e foco de cada controle pelo valor calculado no navegador.',
    'Busca, seletor e formulário consomem variáveis CSS. Mude o tema no contêiner e preserve os estados do controle.',
  ],
  'fundamentos-portabilidade': [
    'portability',
    'Envie um e-mail incompleto e depois um válido. Compare o mesmo formulário nos dois temas.',
    'A composição de campo e envio simula a Newsletter. O tema local sobrescreve variáveis sem alterar o componente.',
  ],
  'controles-seletor': [
    'select',
    'Altere options em Controls. Use as setas e Enter para mudar a seleção. Em Controls, habilite ou desabilite o campo.',
    'Posts, Jogo e Padaria usam MatSelect com o painel compartilhado. Forneça opções, valor e um identificador único para o rótulo.',
  ],
  'controles-campo-de-formulario': [
    'form-field',
    'Digite um endereço incompleto e corrija o domínio. Observe o espaço reservado ao aviso.',
    'Em Contato e Newsletter o formulário valida o valor. FormField associa ajuda e erro ao controle.',
  ],
  'controles-envio': [
    'form-submit',
    'Envie e conclua a simulação. Desative sending em Controls para liberar um envio bloqueado.',
    'Contato e Newsletter projetam o rótulo. O formulário controla a espera e trata o evento submit.',
  ],
  'controles-busca': [
    'search',
    'Digite e limpe a busca. Ative joined em Controls e pressione Enter para enviar a consulta.',
    'Posts usa a busca simples e o Portal REST acopla um botão. A consulta pertence ao formulário.',
  ],
  'controles-numero': [
    'number-field',
    'Digite, apague, use as setas e volte a zero. Compare o valor recebido.',
    'Óbolos e Padaria usam StudyNumberField. O consumidor trata NaN, limites e validação. Use um inputId exclusivo.',
  ],
  'editorial-cabecalho': [
    'editorial-hero',
    'Edite introduction em Controls e compare a quebra do texto nas três variantes.',
    'Sobre combina EditorialHero e EditorialIntro. Forneça título, descrição e, se necessário, arte com texto alternativo.',
  ],
  'editorial-experimento': [
    'experiment-intro',
    'Use o link de ação para chegar ao botão. Alterne o conteúdo e teste o retorno simulado.',
    'Componentes e Portal REST injetam prefixo de tradução, rota e fragmento na mesma introdução.',
  ],
  'avisos-cookies': [
    'consent',
    'Escolha uma preferência. Use o ícone de cookie para revisar e Escape para fechar.',
    'O shell fornece SiteAnalytics. O provedor do exemplo mantém a escolha apenas em memória.',
  ],
  'avisos-carregamento': [
    'loading',
    'Escolha uma arte na galeria ou troque variant e label em Controls nas outras variantes.',
    'Home, Posts e Sanaka-loka fornecem arte e descrição. Monte um único indicador durante a espera.',
  ],
  'avisos-retentativa': [
    'retry-notice',
    'Solicite uma nova tentativa e acompanhe a contagem. Edite a mensagem em Controls.',
    'Posts e Sanaka-loka delegam a nova consulta ao consumidor. O aviso emite a ação.',
  ],
  'tipografia-e-estados-textos-secundarios': [
    'secondary-typography',
    'Edite as mensagens em Controls e reduza a largura para comparar as quebras.',
    'Posts, Newsletter e Contato usam classes semânticas. O consumidor decide quando anunciar uma mudança.',
  ],
  'dados-grade': [
    'tile-grid',
    'Escolha uma amostra. Altere items em Controls ou use uma lista vazia.',
    'Óbolos e Entregas usam uma grade CSS dentro de .matrix-study. O consumidor mantém o índice e sincroniza o destaque com aria-pressed.',
  ],
  'dados-historico': [
    'history',
    'Avance uma versão e abra os detalhes para comparar os estados. Volte ao início.',
    'Os estudos usam StudyHistory para guardar estados locais. StudyStepViewer recebe a interface de leitura e navegação.',
  ],
  'dados-codigo': [
    'code-viewer',
    'Use as setas e a paginação. Abra o trecho com realce de sintaxe para comparar as duas apresentações.',
    'Componentes e Portal REST projetam trechos no explorador. A seleção pertence ao consumidor. Nos estudos, StudySourceCode usa tokens gerados.',
  ],
  'navegacao-etapas': [
    'steps',
    'Conclua uma etapa, avance e reinicie. Teste locked em Controls.',
    'Óbolos e Jogo fornecem etapas traduzidas e o estado de conclusão. O guia emite a etapa solicitada e o reinício.',
  ],
  'composicoes-estudo': [
    'study-frame',
    'Mude a posição da amostra, consulte o código e execute as verificações de Óbolos.',
    'Composição específica dos quatro estudos da Matrix. Projete a atividade no miolo. A estrutura exige um estudo registrado, traduções, fontes e verificações do domínio.',
  ],
};
@Component({
  selector: 'app-catalog-guide',
  template: ` <div [class.preview]="fullscreen()"><ng-content /></div>
    @if (example(); as entry) {
      <aside aria-label="Guia de uso">
        <p>{{ entry[1] }}</p>
        <details #panel (toggle)="expanded.set(panel.open)">
          <summary>Como reutilizar</summary>
          <p>{{ entry[2] }}</p>
          <p>Exemplo Angular · storybook/{{ entry[0] }}.stories.ts</p>
          @if (expanded()) {
            <button type="button" class="sanaka-outlined-button" (click)="copy()">
              Copiar exemplo
            </button>
            <span role="status">{{ result() }}</span>
            <pre tabindex="0" aria-label="Código do exemplo"><code>{{source()}}</code></pre>
          }
        </details>
      </aside>
    }`,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    .preview {
      position: relative;
      transform: translateZ(0);
      height: 75vh;
      overflow: hidden;
    }
    aside {
      max-inline-size: 52rem;
      margin: 2rem 0;
      padding: 1rem;
      border-block-start: 1px solid var(--sanaka-gold);
      overflow-wrap: anywhere;
      color: var(--sanaka-ivory);
      background: var(--sanaka-bg);
    }
    summary {
      cursor: pointer;
      color: var(--sanaka-gold);
    }
    pre {
      max-height: 25rem;
      overflow: auto;
      background: var(--sanaka-surface);
      padding: 1rem;
      font-size: 0.875rem;
      white-space: pre-wrap;
    }
  `,
})
export class CatalogGuide {
  readonly expanded = signal(false);
  readonly result = signal('');
  async copy() {
    try {
      await navigator.clipboard.writeText(this.source());
      this.result.set('Código copiado.');
    } catch {
      this.result.set('Selecione o código abaixo para copiar manualmente.');
    }
  }
  readonly storyId = input.required<string>();
  readonly fullscreen = input(false);
  readonly example = computed(() => guides[this.storyId().split('--')[0]]);
  readonly source = computed(() => sources['./' + this.example()[0] + '.stories.ts']);
}
