import { useCallback, useState } from 'react';

import { Alert, App, Button, Drawer, Form, List, Popconfirm, Select, Space, Spin, Tag, Typography } from 'antd';

import { TeamOutlined } from '@ant-design/icons';
import { handleServiceError, hasServiceError } from '@domain/@shared/service.helper';
import { useResource } from '@domain/@shared/useResource';
import { listPeople, maskedCpf, matchesPerson } from '@domain/person/person';
import type { Record } from '@domain/record/record.type';

import { addLink, anonymityLabel, availablePeople, type LinkInput, listLinks, removeLink, roles } from './involvement';

function Retry({ retry }: { retry: () => void }) {
    return <Alert type="error" message="Falha ao carregar os dados." showIcon
        action={<Button onClick={retry}>Tentar novamente</Button>} />;
}

type FormProps = {
    links: LinkInput[];
    onSubmit: (input: LinkInput) => Promise<void>;
    sending: boolean;
    cancel: () => void;
};

function LinkForm({ links, onSubmit, sending, cancel }: FormProps) {
    const { state, reload } = useResource(listPeople);
    if (state.status === 'loading') return <Spin />;
    if (state.status === 'error') return <Retry retry={reload} />;
    const options = availablePeople(state.data.people, links).map(person => ({
        value: person.id,
        label: person.name + ' · ' + maskedCpf(person.cpf),
        person,
    }));

    if (!options.length) return <Alert type="info" message="Nenhuma pessoa disponível para vincular."
        description="Cadastre uma nova pessoa no menu Pessoas." />;

    return (
        <Form<LinkInput> layout="vertical" onFinish={onSubmit} disabled={sending}>
            <Form.Item name="person_id" label="Pessoa" rules={[{ required: true, message: 'Escolha uma pessoa.' }]}>
                <Select showSearch options={options} placeholder="Buscar por nome ou CPF"
                    notFoundContent="Nenhuma pessoa encontrada"
                    filterOption={(query, option) => !!option && matchesPerson(option.person, query)} />
            </Form.Item>
            <Form.Item name="type" label="Tipo de envolvimento"
                rules={[{ required: true, message: 'Escolha o papel da pessoa.' }]}>
                <Select placeholder="Selecione um papel"
                    options={Object.entries(roles).map(([value, label]) => ({ value, label }))} />
            </Form.Item>
            <Space>
                <Button type="primary" loading={sending} htmlType="submit">Confirmar vínculo</Button>
                <Button onClick={cancel}>Cancelar</Button>
            </Space>
        </Form>
    );
}

function Panel({ record, close }: { record: Record.Model; close: (anonymous?: boolean) => void }) {
    const load = useCallback(() => listLinks(record.id), [record.id]);
    const { state, reload } = useResource(load);
    const [adding, setAdding] = useState(false);
    const [sending, setSending] = useState(false);
    const app = App.useApp();

    async function remove(id: number) {
        if (sending) return;
        setSending(true);
        try {
            const response = await removeLink(record.id, id);
            if (hasServiceError(response)) return handleServiceError(app, response);
            app.message.success('Vínculo removido.');
            setAdding(false);
            reload();
        } finally {
            setSending(false);
        }
    }

    async function submit(input: LinkInput) {
        if (sending) return;
        setSending(true);
        try {
            const response = await addLink(record.id, input);
            if (hasServiceError(response)) {
                if (!(response instanceof Error) && response.statusCode >= 500) {
                    app.message.error('Falha ao vincular. Vínculos removidos podem exigir restauração pelo suporte.');
                    return;
                }
                if (response instanceof Error || ![404, 409].includes(response.statusCode))
                    return handleServiceError(app, response);
                app.message.warning(response.statusCode === 409
                    ? 'Pessoa já vinculada a este relato.' : 'Pessoa ou relato indisponível. Confira os dados.');
            } else {
                app.message.success('Pessoa vinculada ao relato.');
            }
            setAdding(false);
            reload();
        } finally {
            setSending(false);
        }
    }

    return (
        <Drawer open title={'Envolvidos · Relato #' + record.id} width={480}
            onClose={() => close(state.status === 'ready' ? state.data.is_anonymous : undefined)} closable={!sending} keyboard={!sending} maskClosable={!sending}>
            <Typography.Paragraph strong>{record.title}</Typography.Paragraph>
            {state.status === 'loading' && <Spin />}
            {state.status === 'error' && <Retry retry={reload} />}
            {state.status === 'ready' && (
                <Space direction="vertical" size="large" style={{ width: '100%' }}>
                    <Tag color={state.data.is_anonymous ? 'gold' : 'blue'}>
                        {anonymityLabel(state.data.is_anonymous)}
                    </Tag>
                    {adding
                        ? <LinkForm links={state.data.involvements} onSubmit={submit}
                            sending={sending} cancel={() => setAdding(false)} />
                        : <Button type="primary" disabled={sending} onClick={() => setAdding(true)}>Vincular pessoa</Button>}
                    <List dataSource={state.data.involvements} rowKey="id"
                        locale={{ emptyText: 'Ainda não há pessoas vinculadas.' }}
                        renderItem={({ id, person, type }) => (
                            <List.Item>
                                <List.Item.Meta title={person?.name ?? 'Cadastro indisponível'}
                                    description={person && maskedCpf(person.cpf)} />
                                <Tag>{roles[type]}</Tag>
                                <Popconfirm title="Remover este vínculo?"
                                    description="A API pode impedir novo vínculo desta pessoa neste relato."
                                    onConfirm={() => remove(id)} okText="Remover vínculo" cancelText="Cancelar">
                                    <Button disabled={sending} danger type="link">Remover</Button>
                                </Popconfirm>
                            </List.Item>
                        )} />
                </Space>
            )}
        </Drawer>
    );
}

export function Involvements({ record }: { record: Record.Model }) {
    const [lastStatus, setLastStatus] = useState<boolean>();
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button icon={<TeamOutlined />} onClick={() => setOpen(true)}>Envolvidos</Button>
            {lastStatus !== undefined && (
                <Tag title="Última consulta. Reabra o painel para atualizar.">{anonymityLabel(lastStatus)}</Tag>
            )}
            {open && <Panel key={record.id} record={record} close={value => {
                setLastStatus(value);
                setOpen(false);
            }} />}
        </>
    );
}
