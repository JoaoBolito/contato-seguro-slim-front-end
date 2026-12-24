# Plano de design — Pessoas e envolvimentos

Proposta anterior à implementação, baseada no MINI_PRD.md e no API.md.

## Objetivo e escopo

O membro do comitê precisa localizar uma pessoa e entender sua participação em um relato. Uma pessoa tem cadastro global. O papel pertence ao vínculo com o relato, portanto a mesma pessoa pode ser testemunha em um caso e relatante em outro.

A primeira entrega cobre cadastro, consulta e criação de vínculos. Edição, exclusão e indicadores adicionais ficam fora desta etapa. Toda a implementação ficará em client/, usando React, TypeScript, React Router e Ant Design.

## Pessoas

Adicionar Pessoas ao menu e a rota /people ao layout atual. A página consulta GET /people e permite buscar por nome ou CPF, aceitando a busca com ou sem pontuação. Diferenciar carregamento, falha com opção de tentar novamente, cadastro vazio e busca sem resultados. Exibir CPF parcialmente oculto na tabela e usar apenas dados fictícios nas evidências.

O botão Cadastrar pessoa abre um formulário modal. Exigir nome completo, CPF, e-mail e nascimento. Remover espaços externos do nome, validar o formato de e-mail e enviar o CPF como texto com 11 dígitos, preservando zeros à esquerda. Exibir a data em DD/MM/AAAA e enviar birth_date em YYYY-MM-DD sem conversão de fuso.

Enviar POST /people uma vez por submissão. Manter os campos em caso de erro e sinalizar conflito de CPF junto ao campo. Em sucesso, fechar o formulário e atualizar a lista. Se a atualização falhar, informar que o cadastro foi salvo e oferecer nova consulta para evitar reenvio.

## Envolvimentos

Adicionar a ação Envolvidos à linha de cada relato. Abrir um painel lateral com título do relato, identificação textual de anonimato e lista de pessoas com seus papéis. Consultar GET /records/{record_id}/involvements ao abrir. Usar a pessoa incluída na resposta para evitar consultas individuais.

Exibir Anônimo quando is_anonymous for verdadeiro e Identificado quando falso. Enquanto a consulta estiver pendente ou falhar, deixar o estado explícito como indefinido. Uma lista apenas com testemunhas continua anônima. O painel exige um clique para consultar o indicador, mas evita uma requisição por linha na abertura da tabela.

Ao iniciar um vínculo, carregar as pessoas e oferecer seleção pesquisável, distinguindo homônimos pelos últimos dígitos do CPF. Excluir da seleção os IDs já vinculados. Exigir uma pessoa e um papel entre Relatante (whistleblower), Testemunha (witness), Vítima (victim) e Denunciado (denounced).

Enviar person_id e type por POST na rota de envolvimentos do relato. Reconsultar o painel após sucesso para obter o anonimato atualizado. Em conflito (409), informar a duplicidade e atualizar os vínculos. Em referência inválida (404), orientar nova consulta. Ignorar respostas de um relato anterior se o usuário trocar de caso.

## Decisões técnicas e riscos

- Concentrar tipos e serviços nos domínios person e involvement. Seguir o padrão de serviços tipados de company. Manter o formulário e o estado de envio junto à interface que os utiliza. Compartilhar estado apenas quando houver consumidores distintos.
- O cliente HTTP atual retorna o JSON e descarta o status HTTP. Antes de codificar os conflitos, conferir o formato real da resposta de erro. Se faltar um código estável, preservar o status nas novas chamadas sem quebrar os consumidores existentes. Evitar comparar mensagens de texto.
- O contrato documentado não oferece paginação ou busca remota. Começar com filtro local e medir com dados representativos. Se a lista crescer, discutir paginação com a equipe da API.
- Evitar atrasos artificiais e restaurar o estado de envio mesmo em falhas. Usar rótulos acessíveis, mensagens junto aos campos e indicadores que não dependam de cor.

## Como validar

1. Cadastrar pessoa, recarregar a página e localizá-la por nome e CPF. Conferir zeros à esquerda e data.
2. Repetir o CPF e conferir a mensagem sem perda dos campos. Testar dados obrigatórios ausentes.
3. Abrir relato sem envolvidos, vincular uma testemunha e confirmar que permanece anônimo. Adicionar outra pessoa como relatante e confirmar a mudança para identificado após recarregar.
4. Tentar repetir a pessoa no mesmo relato com outro papel. Confirmar que outro relato permite reutilizá-la.
5. Simular falha de rede e troca rápida entre relatos. Conferir que nenhuma resposta antiga sobrescreve o caso atual. Verificar no painel de rede que listar relatos não dispara uma consulta de envolvimentos por linha.

Cobrir com testes automatizados a normalização do CPF, o mapeamento dos papéis e o tratamento de falhas. Registrar separadamente os passos, resultado esperado e observado de cada cenário manual, com evidências dos dois épicos. Os cenários acima ainda não foram executados.
