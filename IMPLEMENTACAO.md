# Implementação e decisões de revisão

O plano de design foi registrado antes da implementação. Esta nota registra a entrega estendida após o escopo mínimo.

## Sequência

1. Tipar a dependência mínima do helper de erros e recuperar o build original. O helper utiliza apenas notification.error.
2. Representar pessoas com CPF textual. Usar busca local por nome normalizado ou sequência numérica e manter o CPF parcialmente oculto na lista.
3. Reutilizar o mesmo formulário na criação e na edição. Atualizar a lista depois do POST ou PUT. Conflitos mantêm os campos para correção.
4. Consultar envolvidos apenas quando o usuário abre o painel. Limitar os candidatos com um Set dos IDs já vinculados. Reconsultar após alterações e usar is_anonymous da API. A etiqueta na linha mostra a última consulta naquela montagem. Para atualizar, reabrir o painel.
5. Acrescentar remoção de vínculo e exclusão com confirmação. Antes de excluir a pessoa, consultar relatos até encontrar um vínculo. Falha de verificação bloqueia a operação. O custo no pior caso é uma leitura por relato mais a listagem, apenas ao confirmar a exclusão. A API não tem consulta reversa nem garantia atômica entre verificação e exclusão. Em produção, a restrição deveria ser transacional no servidor.
6. Exportar todos os resultados filtrados em CSV com CPF parcial e proteção contra fórmulas. Nome e e-mail continuam sendo dados pessoais. Tratar o arquivo de acordo com sua finalidade.
7. Adicionar totais independentes no painel, calculados das listagens disponíveis. Uma rota de agregados seria preferível em grandes volumes. Em celulares, manter os dados e ações de cada pessoa na mesma célula.
8. Dividir as páginas pela API lazy do React Router, separar o framework e excluir caches da varredura. O JS inicial passou de cerca de 1.155 kB para 753 kB, antes da compressão. O maior arquivo ficou abaixo de 500 kB. Essa conta se refere à entrada e ao framework. O navegador carrega outros módulos ao abrir listas.

## Limites do contrato fornecido

O back-end usa exclusão lógica e índices únicos em cpf e (record_id, person_id). No ambiente descartável, criar um vínculo, removê-lo e inserir o mesmo par novamente resultou em HTTP 500 na reinserção. Um CPF excluído pode apresentar limitação semelhante. A interface avisa antes da confirmação. A solução definitiva requer uma política de restauração no servidor. Não houve alteração em server/.

O cliente desativa envio em andamento e trata conflitos reportados no JSON. As leituras descartam respostas obsoletas ao desmontar o componente, mas não cancelam o transporte HTTP. As simulações de concorrência não substituem um teste transacional de múltiplos usuários no servidor.
