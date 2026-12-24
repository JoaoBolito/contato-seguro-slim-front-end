import { Request } from '@domain/@shared/request';
import type { Result } from '@domain/@shared/useResource';

export type NewPerson = { name: string; cpf: string; email: string; birth_date: string };
export type Person = NewPerson & { id: number };

export const listPeople = (): Result<{ people: Person[] }> => Request.get('/people');
export const createPerson = (body: NewPerson): Result<unknown> => Request.post('/people', body);

export function digits(value: string) {
    return value.replace(/\D/g, '');
}

export function formatCpf(value: string) {
    return digits(value).slice(0, 11)
        .replace(/^(\d{3})(\d)/, '$1.$2')
        .replace(/^(\d{3}\.\d{3})(\d)/, '$1.$2')
        .replace(/\.(\d{3})(\d)/, '.$1-$2');
}

export function maskedCpf(cpf: string) {
    return '***.***.' + cpf.slice(6, 9) + '-' + cpf.slice(9);
}

function normalize(value: string) {
    return value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function matchesPerson(person: Person, query: string) {
    const number = digits(query);
    return normalize(person.name).includes(normalize(query))
        || (number.length > 0 && /^[\d.\s-]+$/.test(query) && person.cpf.includes(number));
}

export const updatePerson = (id: number, body: NewPerson): Result<unknown> =>
    Request.put(`/people/${id}`, body);
export const deletePerson = (id: number): Result<unknown> => Request.delete(`/people/${id}`);
