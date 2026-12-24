import { useState } from 'react';

import { App, Button, Popconfirm, Space } from 'antd';

import { handleServiceError, hasServiceError } from '@domain/@shared/service.helper';
import { listLinks } from '@domain/involvement/involvement';
import { listRecords } from '@domain/record/api/list-records.service';

import { deletePerson, type Person } from './person';

// The API has no reverse lookup. Stop at the first match or failed check.
async function findLinkedRecord(id: number) {
    const records = await listRecords();
    if (hasServiceError(records)) throw new Error();
    for (const record of records.data.records) {
        const result = await listLinks(record.id);
        if (hasServiceError(result)) throw new Error();
        if (result.data.involvements.some(link => link.person_id === id)) return record.id;
    }
}

export function PersonActions({ person, edit, refresh }: {
    person: Person; edit: () => void; refresh: () => void;
}) {
    const app = App.useApp();
    const [checking, setChecking] = useState(false);

    async function remove() {
        if (checking) return;
        setChecking(true);
        try {
            const recordId = await findLinkedRecord(person.id);
            if (recordId) {
                app.message.warning('Exclusão bloqueada. Pessoa vinculada ao relato #' + recordId);
                return;
            }
            const result = await deletePerson(person.id);
            if (hasServiceError(result)) return handleServiceError(app, result);
            app.message.success('Pessoa excluída.');
            refresh();
        } catch {
            app.message.error('Falha ao verificar vínculos. Exclusão cancelada.');
        } finally {
            setChecking(false);
        }
    }

    return (
        <Space>
            <Button onClick={edit} disabled={checking}>Editar</Button>
            <Popconfirm title={'Excluir ' + person.name + '?'}
                description="A API pode impedir o reúso do CPF. Pessoas vinculadas serão preservadas."
                okText="Excluir pessoa" cancelText="Cancelar" onConfirm={remove}>
                <Button danger loading={checking}>Excluir</Button>
            </Popconfirm>
        </Space>
    );
}
