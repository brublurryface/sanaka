# Fontes dos testes de navegador

Os WOFF2 são cópias originais dos URLs em `testing/font-fixtures.json`, usados pelo
HTML e pelo CSS de produção examinados em 25/11/2026. O inventário registra tamanho
e SHA-256. As licenças das famílias estão neste diretório.

A fixture em `e2e/support/site.ts` lê estes arquivos e responde com `font/woff2`.
O diretório deriva da configuração Playwright e usa caminhos nativos de cada sistema.
Os arquivos ficam fora de `public` e não participam do pacote do site.

`npm run test:quality-gates` confere os bytes, o cabeçalho e os hashes.
Uma mudança dos URLs emitidos pelo build exige conferir as fontes e atualizar o
inventário durante a revisão correspondente. Alterar o inventário para ocultar uma
mudança de aparência compromete a comparação visual.

Antes dessa correção, URLs binários recebiam CSS vazio. Os resultados visuais daquela
fixture usavam fontes de fallback. A validação com as fontes originais precisa ser
conferida em desktop e mobile.
