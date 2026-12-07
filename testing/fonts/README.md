# Fontes dos testes de navegador

Os WOFF2 são cópias originais dos URLs em `testing/font-fixtures.json`, usados pelo
HTML e pelo CSS de produção. O inventário registra tamanho e SHA-256. As licenças
das famílias estão neste diretório.

O inventário usa a URL completa, incluindo a query. Ele inclui a variante de
Roboto solicitada no WebKit móvel em 06/12/2026 e os kits Latin e Latin Extended
de Inter e Cormorant Garamond solicitados pelo CI em 07/12/2026.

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
