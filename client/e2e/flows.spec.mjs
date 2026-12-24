import { expect, test } from '@playwright/test';

const button = (page, name) => page.getByRole('button', { name });
const row = (page, text) => page.getByRole('row').filter({ hasText: text });
const shot = async (page, name) => {
    if (!process.env.EVIDENCE_DIR) return;
    await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.allSettled(document.getAnimations().filter(animation =>
            animation.effect?.getTiming().iterations !== Infinity).map(animation => animation.finished));
    });
    await page.screenshot({
        path: process.env.EVIDENCE_DIR + '/' + name + '.png', animations: 'disabled', fullPage: true,
    });
};

async function fill(page, cpf) {
    await button(page, /Cadastrar pessoa/).click();
    await page.getByRole('dialog').getByLabel('Nome completo').fill('Marina Exemplo');
    await page.getByPlaceholder('000.000.000-00').fill(cpf);
    await page.getByRole('dialog').getByLabel('E-mail').fill('marina@example.com');
    await page.getByRole('dialog').getByLabel('Data de nascimento').fill('1990-04-15');
}

async function choose(page, label, text) {
    const select = page.getByRole('combobox', { name: label });
    await select.click();
    await page.locator('.ant-select-item-option-content').filter({ hasText: text }).click();
}

test('falha de rede e nova tentativa', async ({ page }) => {
    await page.route('**/people', route => route.request().resourceType() === 'fetch'
        ? route.abort() : route.continue());
    await page.goto('/people');
    await expect(page.getByText('Não foi possível carregar as pessoas.')).toBeVisible();
    await page.unroute('**/people');
    await button(page, 'Tentar novamente').click();
    await expect(row(page, 'Ana Silva')).toBeVisible();
});

test('conflito concorrente preserva os campos', async ({ page }) => {
    await page.goto('/people');
    let posts = 0;
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    await page.route('**/people', async route => {
        if (route.request().method() !== 'POST') return route.continue();
        posts++;
        await gate;
        await route.fulfill({ status: 409, json: { statusCode: 409, error: { description: 'Conflict' } } });
    });
    await fill(page, '01234567890');
    const submit = button(page.getByRole('dialog'), /Cadastrar/);
    await submit.click();
    await expect.poll(() => posts).toBe(1);
    await expect(page.getByRole('dialog').getByLabel('Nome completo')).toBeDisabled();
    await submit.click({ force: true });
    release();
    await expect(page.getByText('Este CPF já está cadastrado.')).toBeVisible();
    await expect(page.getByRole('dialog').getByLabel('Nome completo')).toHaveValue('Marina Exemplo');
    expect(posts).toBe(1);
});

test('troca de relato ignora resposta antiga e evita consultas por linha', async ({ page }) => {
    let release;
    const gate = new Promise(resolve => { release = resolve; });
    const requests = [];
    await page.route('**/involvements', async route => {
        requests.push(route.request().url());
        const first = requests.length === 1;
        if (first) await gate;
        await route.fulfill({ json: { statusCode: 200, data: { involvements: [], is_anonymous: first } } });
    });
    await page.goto('/records');
    await expect(row(page, '#1')).toBeVisible();
    expect(requests).toHaveLength(0);
    await button(row(page, '#1'), /Envolvidos/).click();
    await expect.poll(() => requests.length).toBe(1);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await button(row(page, '#2'), /Envolvidos/).click();
    const panel = page.getByRole('dialog');
    await expect(panel.getByText('Identificado')).toBeVisible();
    const lateResponse = page.waitForResponse(response => response.url() === requests[0]);
    release();
    await lateResponse;
    await expect(panel.getByText('Relato #2', { exact: false })).toBeVisible();
    await expect(panel.getByText('Identificado')).toBeVisible();
});

for (const width of [390, 768, 1366, 1920]) {
    test('navegação e largura ' + width, async ({ page }) => {
        await page.setViewportSize({ width, height: width < 1000 ? 900 : 1080 });
        for (const path of ['/', '/people', '/records', '/companies']) {
            await page.goto(path);
            await expect(page.locator(path === '/' ? '.summary-link strong' : 'tbody tr[data-row-key]').first()).toBeVisible();
            await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
            if (path === '/people' && width === 390) {
                await button(page, /Cadastrar pessoa/).click();
                await expect(page.getByRole('dialog')).toBeVisible();
                await expect(page.getByRole('dialog').getByLabel('Nome completo')).toBeEditable();
                await shot(page, 'celular');
            }
        }
    });
}

test('ciclo completo no banco descartável', async ({ page }) => {
    test.skip(process.env.CS_DISPOSABLE !== 'yes', 'Somente para a instalação isolada com seed');
    test.setTimeout(300000);
    const cpf = '0' + String(Date.now()).slice(-10);
    await page.goto('/people');
    await fill(page, cpf);
    await shot(page, 'cadastro');
    const dialog = page.getByRole('dialog');
    await button(dialog, /^Cadastrar$/).click();
    const person = row(page, 'Marina Exemplo');
    await expect(person).toBeVisible();
    await page.getByPlaceholder('Buscar por nome ou CPF').fill('Marina');
    await shot(page, 'pessoas');
    const download = page.waitForEvent('download');
    await button(page, /Exportar CSV/).click();
    expect((await download).suggestedFilename()).toBe('pessoas.csv');
    await fill(page, cpf);
    await button(dialog, /^Cadastrar$/).click();
    await expect(page.getByText('Este CPF já está cadastrado.')).toBeVisible();
    await shot(page, 'duplicidade');
    await button(dialog, 'Cancelar').click();
    await button(person, 'Editar').click();
    await page.getByRole('dialog').getByLabel('Nome completo').fill('Marina Revisada');
    await button(dialog, 'Salvar').click();
    await expect(row(page, 'Marina Revisada')).toBeVisible();
    await page.goto('/records');
    await button(row(page, '#2'), /Envolvidos/).click();
    await expect(dialog.getByText('Anônimo')).toBeVisible();
    await shot(page, 'anonimo');
    await button(dialog, 'Vincular pessoa').click();
    await choose(page, /Pessoa/, 'Marina Revisada');
    await choose(page, /Tipo de envolvimento/, 'Relatante');
    await button(dialog, 'Confirmar vínculo').click();
    await expect(dialog.getByText('Identificado')).toBeVisible();
    await expect(dialog.getByText('Marina Revisada')).toBeVisible();
    await shot(page, 'identificado');
    await page.goto('/people');
    await button(row(page, 'Marina Revisada'), 'Excluir').click();
    await button(page, 'Excluir pessoa').click();
    await expect(page.getByText(/Exclusão bloqueada/)).toBeVisible();
    await page.goto('/records');
    await button(row(page, '#2'), /Envolvidos/).click();
    await button(dialog.getByRole('listitem').filter({ hasText: 'Marina Revisada' }), 'Remover').click();
    await button(page, 'Remover vínculo').click();
    await expect(dialog.getByText('Anônimo')).toBeVisible();
    await page.goto('/people');
    await button(row(page, 'Marina Revisada'), 'Excluir').click();
    await button(page, 'Excluir pessoa').click();
    await expect(page.getByText('Pessoa excluída.')).toBeVisible();
    await expect(row(page, 'Ana Silva')).toBeVisible();
    await expect(row(page, 'Marina Revisada')).toHaveCount(0);
});
