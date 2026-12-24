import { useState } from 'react';

import { Alert, Button, Empty, Flex, Input, Table, Typography } from 'antd';

import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { useResource } from '@domain/@shared/useResource';
import { CreatePersonModal } from '@domain/person/CreatePersonModal';
import { listPeople, maskedCpf, matchesPerson } from '@domain/person/person';
import dayjs from 'dayjs';

export function People() {
    const { state, reload } = useResource(listPeople);
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const people = state.status === 'ready' ? state.data.people : [];
    const results = query.trim() ? people.filter(person => matchesPerson(person, query)) : people;

    function saved() {
        setOpen(false);
        setQuery('');
        reload();
    }

    return (
        <Flex vertical gap="middle">
            <Flex align="center" justify="space-between" gap="small" wrap>
                <Typography.Title level={3} style={{ margin: 0 }}>Pessoas</Typography.Title>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}>
                    Cadastrar pessoa
                </Button>
            </Flex>
            <Input allowClear prefix={<SearchOutlined />} style={{ maxWidth: 380 }}
                value={query} onChange={event => setQuery(event.target.value)}
                aria-label="Buscar por nome ou CPF" placeholder="Buscar por nome ou CPF" />
            {state.status === 'error' ? (
                <Alert type="error" showIcon message="Não foi possível carregar as pessoas."
                    action={<Button onClick={reload}>Tentar novamente</Button>} />
            ) : (
                <Table rowKey="id" dataSource={results} loading={state.status === 'loading'}
                    scroll={{ x: 700 }} pagination={{ defaultPageSize: 10, hideOnSinglePage: true }}
                    locale={{ emptyText: <Empty description={query.trim()
                        ? 'Nenhuma pessoa encontrada.' : 'Nenhuma pessoa cadastrada.'} /> }}
                    columns={[
                        { title: 'Nome completo', dataIndex: 'name', sorter: (a,b) => a.name.localeCompare(b.name, 'pt-BR') },
                        { title: 'CPF', dataIndex: 'cpf', render: maskedCpf },
                        { title: 'E-mail', dataIndex: 'email' },
                        { title: 'Nascimento', dataIndex: 'birth_date', render: date => dayjs(date).format('DD/MM/YYYY') },
                    ]} />
            )}
            {open && <CreatePersonModal onClose={() => setOpen(false)} onSaved={saved} />}
        </Flex>
    );
}
