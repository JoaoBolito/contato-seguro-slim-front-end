import { describe, expect, it } from 'vitest';

import { digits, formatCpf, maskedCpf, matchesPerson } from './person';

const person = { id: 1, name: 'Lívia Teste', cpf: '01234567890', email: 'teste@example.com', birth_date: '1992-04-17' };

describe('CPF', () => {
    it('preserves leading zeros through display and submission', () => {
        expect(formatCpf(person.cpf)).toBe('012.345.678-90');
        expect(digits(formatCpf(person.cpf))).toBe(person.cpf);
    });

    it('handles partially typed input and formatted pastes', () => {
        expect(formatCpf('0123')).toBe('012.3');
        expect(formatCpf('012.345.678-90')).toBe('012.345.678-90');
    });

    it('hides the first six digits', () => {
        expect(maskedCpf(person.cpf)).toBe('***.***.678-90');
    });
});

describe('people search', () => {
    it.each([' livia ', 'LÍVIA', '012345', '012.345.678-90'])('finds %s', query => {
        expect(matchesPerson(person, query)).toBe(true);
    });

    it.each(['João', '999', 'a012'])('excludes %s', query => {
        expect(matchesPerson(person, query)).toBe(false);
    });
});
