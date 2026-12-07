# Nova Aether — Crônicas de um mundo
Site estático em português, sem dependências, sem banco de dados. Abra `index.html` para visualizar localmente. A galeria, leitura e navegação funcionam sem internet; a cópia para a área de transferência pode depender de HTTPS.

## Publicação no GitHub Pages
1. Crie uma conta em https://github.com/ e confirme o e-mail.
2. Crie um repositório público chamado `nova-aether`.
3. Extraia o ZIP. Envie **o conteúdo** da pasta `nova-aether` para a raiz do repositório (index.html, style.css, app.js, dados.js, assets, README.md e .nojekyll). Pelo navegador, use Add file > Upload files e arraste os arquivos e a pasta assets. Faça Commit changes.
4. Em Settings > Pages, selecione Deploy from a branch, branch `main`, pasta `/ (root)` e Save.
5. Use o link exibido em Settings > Pages. Normalmente será `https://SEU-USUARIO.github.io/nova-aether/`.

## Atualizações
Edite `dados.js` no GitHub para acrescentar capítulos, fichas, regras e galeria. Envie imagens para `assets/` com nomes simples sem espaços, em WebP, e use o nome sem extensão em `imagem`. Cada capítulo contém título, data/status, imagem (ou null) e lista de parágrafos. Cada jogador contém nick, cargo, tipo, bio e feito. `privado:true` oculta na interface, mas NÃO protege dados no código público: nunca coloque dados confidenciais no repositório. O site não possui login nem painel administrativo: somente pessoas com permissão de escrita no repositório podem atualizar o conteúdo oficial. O formulário apenas copia uma mensagem, não envia nada.

## Conteúdo e privacidade
Os capítulos iniciais se baseiam nos relatos do projeto; datas ou feitos não confirmados estão sinalizados. A homenagem da primeira Galáxia foi anonimizada até autorização para identificar a participante. As imagens são artes conceituais ou promocionais, não capturas reais. Não publique nomes reais, fotografias ou informações privadas de jogadores sem consentimento. Não publique convites privados do Realm. Projeto de fãs independente.
