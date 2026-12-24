# Contato Seguro Slim · Guia da entrega

## Primeira execução

Use Docker com o Compose v2 ou posterior. A partir da raiz de uma **nova cópia**, copie .env.dev.example para .env.dev. Substitua as duas ocorrências de replace_local_password pela mesma senha local e replace_root_password por outra senha. Em uma instalação já populada, preserve o .env.dev original. Não publique esse arquivo.

No PowerShell, o primeiro comando abaixo é somente para cópia sem .env.dev:

```powershell
if (!(Test-Path .env.dev)) { Copy-Item .env.dev.example .env.dev }
```

Depois de preencher as senhas, execute no PowerShell:

```powershell
$env:COMPOSE_FILE = 'docker-compose.yml;client/compose.volumes.yml'
docker compose up -d --build
docker compose exec api composer install
docker compose exec api composer run phinx:migrate
docker compose exec api composer run phinx:seed
docker compose logs --tail 10 frontend
```

Em Linux ou macOS, use `export COMPOSE_FILE=docker-compose.yml:client/compose.volumes.yml` no lugar da primeira linha. A configuração adicional mantém as dependências em volumes Linux e aguarda o MySQL. Use o mesmo COMPOSE_FILE sempre que abrir outro terminal nesta instalação. O seed é exclusivo da primeira inicialização. Para retomar basta docker compose up -d após definir COMPOSE_FILE. O ambiente original já preparado em D: possui seu próprio override. Não misture os perfis em uma cópia em uso.

Aguarde a indicação de que o Vite está pronto. Acesse https://localhost:5100/people e https://localhost:5100/records. O certificado é local de desenvolvimento. A API responde em http://localhost:8080. O painel inicial apresenta as quantidades de empresas, pessoas e relatos.

## Verificações

```sh
docker compose exec frontend pnpm test
docker compose exec frontend pnpm lint
docker compose exec frontend pnpm build
```

## Navegador em ambiente descartável

Os testes usam a porta 15100 para evitar alterações no banco habitual. Crie uma segunda cópia com nome de projeto exclusivo, por exemplo definindo $env:COMPOSE_PROJECT_NAME = 'csvalidacao'. No docker-compose.yml apenas dessa cópia, substitua os mapeamentos por 127.0.0.1:15100:5173, 127.0.0.1:18080:80 e 127.0.0.1:13306:3306. No .env.dev, ajuste CORS_ALLOWED_ORIGIN para https://localhost:15100 e VITE_API_URL para http://localhost:18080. Execute os passos de primeira instalação nessa cópia, incluindo os dados iniciais.

Use Node 22 e PNPM 10.10 no host. A partir da raiz da cópia de testes, no PowerShell:

```powershell
Set-Location client
pnpm install --frozen-lockfile
pnpm exec playwright install chromium --only-shell
$env:CS_DISPOSABLE = 'yes'
pnpm test:e2e
Remove-Item Env:CS_DISPOSABLE
```

Sem CS_DISPOSABLE o cenário com gravação é ignorado. O teste cria e exclui uma pessoa fictícia e um vínculo no relato 2. O banco preserva registros excluídos logicamente. Para gerar capturas, defina EVIDENCE_DIR com o caminho de uma pasta dedicada antes do comando de teste.

Consulte DESIGN_PLAN.md para o plano inicial, IMPLEMENTACAO.md para a evolução e TESTES_MANUAIS.md para resultados. O README.md original contém o processo de avaliação.
