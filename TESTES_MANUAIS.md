# Validação manual — Pessoas e envolvimentos

Interação pelo navegador na prévia local do cliente com proxy para a API Docker na porta 8080. A prévia evitou o certificado de desenvolvimento não reconhecido pelo navegador de teste. O banco tinha os dados iniciais do DevelopmentSeeder. Foram usados apenas dados fictícios. Os resultados abaixo registram observações da execução, com capturas complementares da segunda rodada abaixo.

| Cenário | Passos realizados | Resultado esperado | Resultado observado |
|---|---|---|---|
| Campos obrigatórios | Em Pessoas, abrir Cadastrar pessoa e confirmar sem preencher | Bloquear o envio e explicar os quatro campos | Apareceram mensagens de nome, CPF, e-mail e nascimento |
| Inclusão | Preencher Lívia Teste, CPF fictício iniciado por zero, livia.teste@example.com e 17/04/1992. Cadastrar | Manter o zero na máscara e exibir o cadastro com data correta | A máscara preservou o zero. A linha exibiu Lívia Teste, ***.***.678-90 e 17/04/1992 |
| Busca | Digitar livia em letras minúsculas sem acento | Encontrar a pessoa mesmo com variação de acento e caixa | Só a linha de Lívia Teste permaneceu |
| Conflito | Reabrir cadastro e repetir os dados | Informar a duplicidade sem perder os dados | O campo mostrou “Este CPF já está cadastrado.” e o formulário permaneceu preenchido |
| Anonimato | Em Relatos, abrir Envolvidos do relato 2 antes da inclusão | Mostrar Anônimo com apenas uma testemunha | O painel exibiu Anônimo e Carla Mendes como Testemunha |
| Vínculo incompleto | Clicar Vincular pessoa e Confirmar vínculo sem escolher campos | Exigir pessoa e papel | Apareceram “Escolha uma pessoa.” e “Escolha o papel da pessoa.” |
| Mudança de anonimato | Selecionar Lívia Teste e Relatante no relato 2 e confirmar | Exibir Identificado e manter a testemunha | O painel passou a Identificado com Carla como Testemunha e Lívia como Relatante |
| Persistência e duplicidade | Recarregar, reabrir o relato 2 e consultar as opções para novo vínculo | Preservar a classificação e excluir as duas pessoas já vinculadas | Identificado permaneceu. O seletor ofereceu apenas Ana Silva e Bruno Costa |

Para repetir a transição use um relato sem relatante e uma pessoa ainda não vinculada. O cenário acima alterou o banco local. A rodada automatizada abaixo complementa esta validação com falha de rede, resposta tardia e conflito simulado. O filtro de CPF tem cobertura automatizada.

## Verificações reproduzíveis

Na raiz, com os containers ativos, executar:

```sh
docker compose exec frontend pnpm test
docker compose exec frontend pnpm lint
docker compose exec frontend pnpm build
```

No Windows, com as dependências locais em client/, passaram 21 testes em três arquivos. ESLint passou e o build de produção concluiu com aviso de tamanho do pacote JS.

No Docker, os mesmos 21 testes, lint e build passaram com o mesmo aviso. As rotas HTTPS /people e /records responderam HTTP 200.

## Segunda rodada · instalação limpa e testes automatizados

As telas abaixo foram capturadas pelo Playwright em Chromium com dados fictícios em um banco separado. Marina é a pessoa criada na segunda rodada. Lívia pertence à rodada manual anterior.

| Cenário | Passos e critério | Resultado |
|---|---|---|
| Rede indisponível | Interromper a primeira consulta de pessoas. Restaurar a rede e tentar novamente | Mensagem exibida e lista recuperada |
| Formulário concorrente | Reter o POST, repetir o clique e responder 409 | Apenas um envio e campos preservados |
| Resposta fora de ordem | Abrir o relato 1, reter a resposta, fechar e abrir o 2, liberar a primeira resposta | Nenhuma consulta de vínculos antes da abertura e indicador do relato 2 preservado |
| Responsividade | Abrir Dashboard, Pessoas, Relatos e Empresas em 390, 768, 1366 e 1920 px | Sem rolagem horizontal da página. Tabelas largas podem rolar internamente |
| Cadastro e edição | Criar Marina Exemplo, filtrar, baixar CSV, repetir CPF, editar para Marina Revisada | Cadastro listado, arquivo pessoas.csv, conflito tratado e edição persistida |
| Integridade dos vínculos | No relato 2, adicionar Marina como relatante, tentar excluir o cadastro, remover vínculo e excluir a pessoa | Mudou de Anônimo para Identificado, bloqueou exclusão com vínculo, voltou a Anônimo após remover e excluiu a pessoa sem vínculo |

Resultado da versão revisada: 26 testes unitários, 8 cenários de navegador, ESLint e build aprovados. A falha de rede, o atraso e o conflito concorrente foram simulados. O ciclo completo usou a API real sobre dados descartáveis.

### Pessoas

![Cadastro fictício](evidencias/cadastro.png)

![Pesquisa e ações](evidencias/pessoas.png)

![Conflito de CPF](evidencias/duplicidade.png)

![Formulário móvel](evidencias/celular.png)

### Envolvimentos

![Apenas testemunha](evidencias/anonimo.png)

![Testemunha e relatante](evidencias/identificado.png)
