import { Link } from 'react-router';

import { Alert, Button, Col, Row, Typography } from 'antd';

import { type Result, useResource } from '@domain/@shared/useResource';
import { listCompanies } from '@domain/company/api/list-companies.service';
import { listPeople } from '@domain/person/person';
import { listRecords } from '@domain/record/api/list-records.service';

type Props<T> = {
    path: string;
    label: string;
    load: () => Result<T>;
    count: (data: T) => number;
};

function Summary<T>({ path, label, load, count }: Props<T>) {
    const { state, reload } = useResource(load);
    return (
        <Col xs={24} md={8}>
            <Link to={path} className="summary-link">
                {label}
                <strong>{state.status === 'ready' ? count(state.data) : '—'}</strong>
                {state.status === 'loading' ? 'Carregando…' : 'Ver lista →'}
            </Link>
            {state.status === 'error' && <Button onClick={reload}>Tentar novamente</Button>}
        </Col>
    );
}

export function Dashboard() {
    return (
        <>
            <Typography.Title level={3}>Visão geral</Typography.Title>
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Summary label="Empresas" path="/companies" load={listCompanies} count={data => data.companies.length} />
                <Summary label="Pessoas" path="/people" load={listPeople} count={data => data.people.length} />
                <Summary label="Relatos" path="/records" load={listRecords} count={data => data.records.length} />
            </Row>
            <Alert type="info" showIcon message="Ambiente de demonstração"
                description="Os dados são fictícios e servem apenas para desenvolvimento e testes." />
        </>
    );
}
