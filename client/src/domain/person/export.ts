import { maskedCpf, type Person } from './person';

function escapeCell(text: string) {
    // Prevent formulas in spreadsheet applications.
    const safe = /^[\s]*[=+@-]/.test(text) ? '\'' + text : text;
    return '"' + safe.replace(/"/g, '""') + '"';
}

export function peopleCsv(people: Person[]) {
    const rows = people.map(person => [person.name, maskedCpf(person.cpf), person.email, person.birth_date]);
    return [['Nome', 'CPF parcial', 'E-mail', 'Nascimento'], ...rows]
        .map(row => row.map(escapeCell).join(';')).join('\r\n');
}

export function exportPeople(people: Person[]) {
    const url = URL.createObjectURL(new Blob(['\uFEFF', peopleCsv(people)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pessoas.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
