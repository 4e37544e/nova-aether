# Nova Aether — Crônicas de um mundo
Site estático em português, sem dependências, sem banco de dados. Abra `index.html` para visualizar localmente. A galeria, leitura e navegação funcionam sem internet; a cópia para a área de transferência pode depender de HTTPS.

## Publicação no GitHub Pages
1. Crie uma conta em https://github.com/ e confirme o e-mail.
2. Crie um repositório público chamado `nova-aether`.
3. Extraia o ZIP. Envie **o conteúdo** da pasta `nova-aether` para a raiz do repositório (index.html, style.css, app.js, dados.js, assets, README.md e .nojekyll). Pelo navegador, use Add file > Upload files e arraste os arquivos e a pasta assets. Faça Commit changes.
4. Em Settings > Pages, selecione Deploy from a branch, branch `main`, pasta `/ (root)` e Save.
5. Use o link exibido em Settings > Pages. Normalmente será `https://SEU-USUARIO.github.io/nova-aether/`.

## Atualizações
Edite `dados.js` no GitHub para acrescentar capítulos, fichas, regras e galeria. Envie imagens para `assets/` com nomes simples sem espaços, em WebP, e use o nome sem extensão em `imagem`. Cada capítulo contém título, data/status, imagem (ou null) e lista de parágrafos. Cada jogador contém nick, cargo, tipo, bio e feito. `privado:true` oculta na interface, mas NÃO protege dados no código público: nunca coloque dados confidenciais no repositório. O site não possui login nem painel administrativo: somente pessoas com permissão de escrita no repositório podem atualizar o conteúdo oficial. O formulário envia nick e aceite por meio do FormSubmit após ativação do destinatário.

## Conteúdo e privacidade
Os capítulos iniciais se baseiam nos relatos do projeto; datas ou feitos não confirmados estão sinalizados. A homenagem da primeira Galáxia foi anonimizada até autorização para identificar a participante. As imagens são artes conceituais ou promocionais, não capturas reais. Não publique nomes reais, fotografias ou informações privadas de jogadores sem consentimento. Não publique convites privados do Realm. Projeto de fãs independente.

## Versão 2 — livro animado
- `assets/capa.webp`: capa fechada do livro; substitua mantendo o nome.
- `index.html`: estrutura do leitor, capa, folhas e controles; comentários em português.
- `style.css`: aparência e animação; procure `--flip-ms:850ms` para ajustar a duração (em milissegundos).
- `app.js`: abertura, folheamento, índice, teclado, gestos e salvamento local.
- `dados.js`: conteúdo dos capítulos; para mudar a primeira ilustração, altere `imagem:'marco'` para o nome desejado sem extensão.
- Não há som de papel nesta versão. O leitor respeita a preferência de movimento reduzido do sistema.

Se já publicou a V1, faça backup e substitua index.html, style.css, app.js, dados.js e README.md; envie também assets/capa.webp. Se você personalizou dados.js, preserve seus capítulos e incorpore apenas os comentários ou novos dados desejados. Não é preciso criar outro repositório.

## V3 — Folheamento curvo
A folha usa 32 faixas tridimensionais com frente e verso, curvatura contínua e sombras. Ajuste `--flip-ms:1250ms` no CSS para mudar a duração. O conteúdo permanece em dados.js.

## V3.1 — Solicitações por e-mail
1. Publique os arquivos no GitHub Pages e abra o endereço HTTPS.
2. Preencha um nick de teste, aceite as regras e clique em Enviar solicitação. Complete o CAPTCHA, se solicitado.
3. Abra o e-mail de ativação enviado pelo FormSubmit (confira também spam). Confirme o destinatário.
4. Faça outro teste e confirme o recebimento da solicitação.
5. Para ocultar o endereço no repositório público, substitua `destinatarioSolicitacoes` em `dados.js` pelo identificador aleatório recebido do FormSubmit. Teste novamente e siga qualquer nova solicitação de ativação. O histórico anterior do Git pode continuar contendo o endereço.
O CAPTCHA e a página de confirmação são gerenciados pelo FormSubmit. O site não confirma recebimento antes do serviço. Nenhuma senha de e-mail é necessária. O serviço externo processa o nick e o aceite. A aprovação e inclusão no Realm continuam manuais. A entrega real depende de ativação e teste online; não foi testada nesta versão.
