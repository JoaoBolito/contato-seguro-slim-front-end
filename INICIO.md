# Executar a entrega

Para uma nova cópia sem .env.dev, copie .env.dev.example para .env.dev na raiz. Substitua os valores de exemplo de senha antes de iniciar o banco, mantendo DATABASE_PASSWORD igual a MYSQL_PASSWORD e uma senha diferente para MYSQL_ROOT_PASSWORD. Se já possui o arquivo original do desafio e um volume inicializado, mantenha os valores existentes.

No PowerShell, apenas em instalação nova:

```powershell
Copy-Item .env.dev.example .env.dev
```

Após ajustar as senhas, execute na raiz:

```sh
docker compose up -d
docker compose exec api composer install
docker compose exec api composer run phinx:migrate
docker compose exec api composer run phinx:seed
```

Use o seed somente para inicializar o banco de demonstração. Aguarde o Vite ficar pronto em `docker compose logs -f frontend`. Acesse https://localhost:5100/people e https://localhost:5100/records. O ambiente de desenvolvimento utiliza HTTPS local. Para retomar com banco pronto, basta executar `docker compose up -d`.

O volume de dependências específico da máquina de desenvolvimento foi excluído do pacote. Em uma instalação nova, use apenas o Docker para instalar as dependências. Se também utilizar Node no Windows, separe /app/node_modules em um volume Docker para evitar misturar pacotes de plataformas diferentes.

Leia DESIGN_PLAN.md para entender as decisões e TESTES_MANUAIS.md para reproduzir a validação. O README.md original contém as instruções da avaliação.
