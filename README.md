# Nova Aether — Crônicas de um Mundo | V4.0

Site estático do Minecraft X4, com livro animado e Google Forms. Sem servidor próprio, sem FormSubmit e sem credenciais no código.

## Publicação
1. Extraia o ZIP e faça backup do seu repositório anterior, se houver.
2. Envie o conteúdo da pasta `nova-aether-github` à raiz do repositório `nova-aether`, mantendo as subpastas. Não envie a pasta externa inteira.
3. Remova da raiz os arquivos antigos `app.js`, `style.css`, `dados.js` e `solicitacoes.js`, e as imagens antigas diretamente em `assets/`, depois de preservar suas personalizações.
4. Em Settings > Pages, selecione Deploy from a branch > main > / (root) > Save.
5. Abra o endereço exibido pelo GitHub Pages. Use Ctrl+F5 após atualizar.

## Onde editar
- `index.html`: estrutura, textos fixos e link do Google Forms (procure `id="send-request"`).
- `assets/css/style.css`: aparência, cores e animação. `--flip-ms:1250ms` controla a duração.
- `assets/js/app.js`: leitor, gestos, teclado, galeria e progresso.
- `data/dados.js`: capítulos, habitantes, regras e galeria.
- `assets/images/`: imagens WebP. Substitua `capa.webp` para mudar a capa.
- `docs/`: instruções adicionais.

## Google Forms
O botão abre https://forms.gle/qr5bqCpxfpVExzeP8 em uma nova aba. O site não coleta nick nem envia e-mail diretamente. As respostas ficam no Google Forms; configure notificações na aba Respostas. Verifique se o formulário está publicado e disponível aos jogadores, inclusive em janela anônima. Não há inclusão automática no Realm.

## Privacidade e conteúdo
Não publique informações privadas de jogadores. As imagens existentes são artes ilustrativas, não capturas reais. Feitos ainda não confirmados permanecem sinalizados. O ZIP parte da V3.2 entregue anteriormente, não de alterações feitas no seu computador. Se editou os capítulos, copie seu antigo dados.js para data/dados.js, removendo a configuração destinatarioSolicitacoes. Preserve também as suas imagens personalizadas.

Projeto independente, não afiliado à Mojang ou Microsoft.
