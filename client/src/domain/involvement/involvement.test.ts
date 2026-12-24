import { describe, expect, it } from 'vitest';

import { anonymityLabel, availablePeople, roles } from './involvement';

const person = { id: 1, name: 'Teste', cpf: '01234567890', email: 't@example.com', birth_date: '2000-01-01' };

describe('record involvement', () => {
    it('excludes a person regardless of their role in this record', () => {
        const other = { ...person, id: 2 };
        expect(availablePeople([person, other], [{ person_id: 1, type: 'victim' }])).toEqual([other]);
    });

    it('allows the same person when another record has no links', () => {
        expect(availablePeople([person], [])).toEqual([person]);
    });

    it('maps every documented role', () => {
        expect(roles).toEqual({
            whistleblower: 'Relatante', denounced: 'Denunciado', victim: 'Vítima', witness: 'Testemunha',
        });
    });

    it('uses the server flag for both labels', () => {
        expect(anonymityLabel(true)).toBe('Anônimo');
        expect(anonymityLabel(false)).toBe('Identificado');
    });
});
