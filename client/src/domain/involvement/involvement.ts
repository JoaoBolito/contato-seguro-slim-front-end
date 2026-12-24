import { Request } from '@domain/@shared/request';
import type { Result } from '@domain/@shared/useResource';
import type { Person } from '@domain/person/person';

export const roles = {
    whistleblower: 'Relatante',
    witness: 'Testemunha',
    victim: 'Vítima',
    denounced: 'Denunciado',
};

export type LinkInput = { person_id: number; type: keyof typeof roles };
type Link = LinkInput & { id: number; person: Person | null };
type Details = { involvements: Link[]; is_anonymous: boolean };

const route = (id: number) => `/records/${id}/involvements` as const;

export const listLinks = (id: number): Result<Details> => Request.get(route(id));
export const removeLink = (recordId: number, linkId: number): Result<unknown> =>
    Request.delete(`${route(recordId)}/${linkId}`);
export const addLink = (id: number, body: LinkInput): Result<unknown> => Request.post(route(id), body);

export function availablePeople(people: Person[], links: LinkInput[]) {
    const linked = new Set(links.map(link => link.person_id));
    return people.filter(person => !linked.has(person.id));
}

export function anonymityLabel(anonymous: boolean) {
    return anonymous ? 'Anônimo' : 'Identificado';
}
