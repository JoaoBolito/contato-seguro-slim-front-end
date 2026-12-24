import { expect, it } from 'vitest';

import { peopleCsv } from './export';

const person = { id: 1, name: 'Teste "A"; B', cpf: '01234567890', email: 'test@example.com', birth_date: '2000-01-01' };

it('masks CPF and escapes quotes and delimiters in CSV', () => {
    const csv = peopleCsv([person]);
    expect(csv).toContain('"Teste ""A""; B"');
    expect(csv).toContain('***.***.678-90');
    expect(csv).not.toContain(person.cpf);
});

it.each(['=1+1', '  +1', '-1', '@teste'])('neutralizes a formula prefix in %s', name => {
    expect(peopleCsv([{ ...person, name }])).toContain('\'' + name);
});
