import { useState } from 'react';

import { App, Form, Input, Modal } from 'antd';

import { handleServiceError, hasServiceError } from '@domain/@shared/service.helper';

import { createPerson, digits, formatCpf, type NewPerson, type Person, updatePerson } from './person';

type Props = { person?: Person; onClose: () => void; onSaved: () => void };

export function PersonModal({ person, onClose, onSaved }: Props) {
    const [form] = Form.useForm<NewPerson>();
    const [sending, setSending] = useState(false);
    const app = App.useApp();

    async function submit(values: NewPerson) {
        if (sending) return;
        setSending(true);
        try {
            const body = { ...values, name: values.name.trim(), cpf: digits(values.cpf) };
            const response = await (person ? updatePerson(person.id, body) : createPerson(body));

            if (hasServiceError(response)) {
                if (!(response instanceof Error) && response.statusCode === 409) {
                    form.setFields([{ name: 'cpf', errors: ['Este CPF já está cadastrado.'] }]);
                    form.getFieldInstance('cpf')?.focus();
                    return;
                }
                if (!(response instanceof Error) && response.statusCode >= 500) {
                    app.message.error('Falha ao salvar. Um CPF de cadastro excluído pode exigir restauração pelo suporte.');
                    return;
                }
                return handleServiceError(app, response);
            }
            app.message.success(person ? 'Pessoa atualizada.' : 'Pessoa cadastrada.');
            onSaved();
        } finally {
            setSending(false);
        }
    }

    return (
        <Modal open title={person ? 'Editar pessoa' : 'Cadastrar pessoa'} onCancel={onClose} onOk={form.submit}
            okText={person ? 'Salvar' : 'Cadastrar'} cancelText="Cancelar" confirmLoading={sending}
            closable={!sending} maskClosable={!sending} keyboard={!sending}
            cancelButtonProps={{ disabled: sending }}>
            <Form initialValues={person && { ...person, cpf: formatCpf(person.cpf) }} form={form} layout="vertical" onFinish={submit} disabled={sending}>
                <Form.Item name="name" label="Nome completo"
                    rules={[{ required: true, whitespace: true, message: 'Informe o nome completo.' }]}>
                    <Input autoFocus autoComplete="name" />
                </Form.Item>
                <Form.Item name="cpf" label="CPF" normalize={formatCpf}
                    rules={[{ required: true, len: 14, message: 'Informe os 11 dígitos do CPF.' }]}>
                    <Input inputMode="numeric" placeholder="000.000.000-00" />
                </Form.Item>
                <Form.Item name="email" label="E-mail"
                    rules={[{ required: true, type: 'email', message: 'Informe um e-mail válido.' }]}>
                    <Input autoComplete="email" />
                </Form.Item>
                <Form.Item name="birth_date" label="Data de nascimento"
                    rules={[{ required: true, message: 'Informe a data de nascimento.' }]}>
                    <Input type="date" autoComplete="bday" />
                </Form.Item>
            </Form>
        </Modal>
    );
}
