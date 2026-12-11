# Segurança do Painel A/B

**Não publicar este protótipo.** Painel e site de teste estão limitados a loopback. O painel ainda não autentica usuários. Origem, CORS, HTTPS e tokens de prévia não substituem login e permissões.

## Limite do JavaScript
O Node confere a sintaxe, mas não executa o código salvo nem atesta que ele é seguro. O navegador o executa com as permissões da página, inclusive eventual acesso aos dados que essa página já pode ler. Não usar o loader em login, checkout, área autenticada ou páginas com dados reais.

## Controles locais
- Rotas administrativas exigem a origem do painel e recusam navegação de outra origem quando o navegador sinaliza esse contexto. As rotas de entrega permitem apenas o site local cadastrado.
- A política de conteúdo impede enquadrar o painel por outra página, usar objetos embutidos, trocar a URL-base e enviar formulários para fora. Ela não transforma o código da variante em sandbox.
- A prévia usa token aleatório, cópia da versão salva e validade de 24 horas. O servidor mantém só o hash do token. Não registre URLs completas da entrega de prévia.
- O painel não carrega o código das variantes: só apresenta texto e faz o site de teste solicitar a entrega.

## Antes de compartilhar fora do computador
1. Exigir autenticação e autorização para editar, ativar e gerar prévias. Separar rascunhos de revisões publicadas, manter trilha de alterações e reversão rápida.
2. Publicar primeiro num ambiente sem dados reais, em HTTPS, com origens explícitas, armazenamento persistente e plano de emergência. Preferir operações de edição permitidas a JavaScript livre. JavaScript livre exige revisão e confiança em quem publica.
3. Não registrar tokens. Rever como o código da prévia é entregue antes de expor a rota. Testar falhas e validar que a versão original continua disponível.
4. Aplicar CSP específica no site real antes de publicar e testar compatibilidade com o loader. Não enfraquecer a política do site só para acomodar código experimental.

## Desenvolvimento com IA
IA pode sugerir mudanças e ajudar na revisão, mas não aprova o próprio código. Revisar diffs por pessoa responsável, executar testes de comportamento e controles negativos, conferir dependências e não enviar segredos, código privado ou amostras de dados reais para serviços não aprovados.

Referências: [OWASP, JavaScript de terceiros](https://cheatsheetseries.owasp.org/cheatsheets/Third_Party_Javascript_Management_Cheat_Sheet.html), [OWASP, prevenção de CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html), [Next.js, CSP](https://nextjs.org/docs/app/guides/content-security-policy), [NIST SSDF](https://csrc.nist.gov/pubs/sp/800/218/final).
