import { useState } from 'react';

import { Alert, Button, Empty, Flex, Grid, Input, Table, Typography } from 'antd';

import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { useResource } from '@domain/@shared/useResource';
import { exportPeople } from '@domain/person/export';
import { listPeople, maskedCpf, matchesPerson, type Person } from '@domain/person/person';
import { PersonActions } from '@domain/person/PersonActions';
import { PersonModal } from '@domain/person/PersonModal';
import dayjs from 'dayjs';

export function People() {
    const compact = !Grid.useBreakpoint().md;
    const { state, reload } = useResource(listPeople);
    const [editing, setEditing] = useState<Person | 'new' | null>(null);
    const [query, setQuery] = useState('');
    const people = state.status === 'ready' ? state.data.people : [];
    const results = query.trim() ? people.filter(person => matchesPerson(person, query)) : people;

    function saved() {
        setEditing(null);
        if (editing === 'new') setQuery('');
        reload();
    }

    return (
        <Flex vertical gap="middle">
            <Flex align="center" justify="space-between" gap="small" wrap>
                <Typography.Title level={3} style={{ margin: 0 }}>Pessoas</Typography.Title>
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing('new')}>
                    Cadastrar pessoa
                </Button>
            </Flex>
            <Flex gap="small" wrap justify="space-between">
                <Input allowClear prefix={<SearchOutlined />} style={{ maxWidth: 380 }}
                    value={query} onChange={event => setQuery(event.target.value)}
                    aria-label="Buscar por nome ou CPF" placeholder="Buscar por nome ou CPF" />
                <Button disabled={!results.length} onClick={() => exportPeople(results)}>Exportar CSV ({results.length})</Button>
            </Flex>
            {state.status === 'error' ? (
                <Alert type="error" showIcon message="Não foi possível carregar as pessoas."
                    action={<Button onClick={reload}>Tentar novamente</Button>} />
            ) : (
                <Table rowKey="id" dataSource={results} loading={state.status === 'loading'}
                    scroll={compact ? undefined : { x: 890 }} pagination={{ defaultPageSize: 10, hideOnSinglePage: true }}
                    locale={{ emptyText: <Empty description={query.trim()
                        ? 'Nenhuma pessoa encontrada.' : 'Nenhuma pessoa cadastrada.'} /> }}
                    columns={compact ? [{
                        title: 'Dados e ações',
                        render: (_, person) => (
                            <Flex vertical gap="small">
                                <Typography.Text strong>{person.name}</Typography.Text>
                                <span>{maskedCpf(person.cpf)} · {dayjs(person.birth_date).format('DD/MM/YYYY')}</span>
                                <span>{person.email}</span>
                                <PersonActions person={person} edit={() => setEditing(person)} refresh={reload} />
                            </Flex>
                        ),
                    }] : [
                        { title: 'Nome completo', dataIndex: 'name', sorter: (a, b) => a.name.localeCompare(b.name, 'pt-BR') },
                        { title: 'CPF', dataIndex: 'cpf', render: maskedCpf },
                        { title: 'E-mail', dataIndex: 'email' },
                        { title: 'Nascimento', dataIndex: 'birth_date', render: date => dayjs(date).format('DD/MM/YYYY') },
                        { title: 'Ações', width: 180, render: (_, person) =>
                            <PersonActions person={person} edit={() => setEditing(person)} refresh={reload} /> },
                    ]} />
            )}
            {editing && <PersonModal person={editing === 'new' ? undefined : editing}
                onClose={() => setEditing(null)} onSaved={saved} />}
        </Flex>
    );
}
