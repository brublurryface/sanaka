import type { CodeSource } from '../../../../shared/code/code-source';
/** Contratos editoriais compartilhados, sem impor um algoritmo único aos estudos. */
export type MatrixStudyId = 'obolos' | 'entregas' | 'jogo' | 'padaria';

export interface MatrixStudyDefinition {
  readonly id: MatrixStudyId;
  // As listas contêm identificadores de tradução, nunca HTML injetado.
  readonly topics: readonly string[];
  readonly investigations: readonly string[];
  readonly relatedRoute?: string;
  // A ausência de arte própria ativa a ilustração padrão do cabeçalho.
  readonly desktopImage?: string;
  readonly mobileImage?: string;
}

/** Um recorte gerado do arquivo real, mantendo explicações em PT-BR. */
export interface StudySource extends CodeSource {
  readonly index: number;
  readonly fileName: string;
  readonly titleKey: string;
  readonly descriptionKey: string;
}

/** Localiza um recorte pelo marcador do gerador, sem depender da ordem do catálogo. */
export function studySource(
  sources: readonly StudySource[],
  section: string,
): StudySource | undefined {
  return sources.find((source) => source.titleKey.endsWith(`.sources.${section}.title`));
}
