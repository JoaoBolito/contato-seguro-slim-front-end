# Validação manual — Pessoas e envolvimentos

Interação pelo navegador na prévia local do cliente com proxy para a API Docker na porta 8080. A prévia evitou o certificado de desenvolvimento não reconhecido pelo navegador de teste. O banco tinha os dados iniciais do DevelopmentSeeder. Foram usados apenas dados fictícios. Os resultados abaixo registram observações da execução, sem capturas de tela.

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

Para repetir a transição use um relato sem relatante e uma pessoa ainda não vinculada. O cenário acima alterou o banco local. Os cenários de falha de rede, concorrência entre usuários e troca rápida de relatos ficam como testes adicionais. O filtro de CPF tem cobertura automatizada.

## Verificações reproduzíveis

Na raiz, com os containers ativos, executar:

```sh
docker compose exec frontend pnpm test
docker compose exec frontend pnpm lint
docker compose exec frontend pnpm build
```

No Windows, com as dependências locais em client/, passaram 21 testes em três arquivos. ESLint passou e o build de produção concluiu com aviso de tamanho do pacote JS.

No Docker, os mesmos 21 testes, lint e build passaram com o mesmo aviso. As rotas HTTPS /people e /records responderam HTTP 200.
