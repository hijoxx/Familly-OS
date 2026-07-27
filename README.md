# FamilyOs

Un **OS personnel & de gestion du foyer** : chaque personne stocke ses données,
gère son planning, et les partage de façon **scopée** à travers un graphe de
personnes et de cercles (foyer, famille élargie, intervenants, amis). Chaque
donnée appartient à quelqu'un et n'est visible que du sous-ensemble du graphe qui
la concerne.

- **Vision produit** → [`docs/product-brief.md`](docs/product-brief.md)
- **Architecture & séquencement** → [`docs/architecture.md`](docs/architecture.md)
- **Règles de développement (obligatoires)** → [`CLAUDE.md`](CLAUDE.md)
- **Contrat cross-agent** → [`AGENTS.md`](AGENTS.md)
- **Harness engineering (méta : les douze thèses appliquées à ce repo)** → [`docs/harness/`](docs/harness/README.md)

## Stack

.NET 10 / C# 14 · ASP.NET Core · EF Core 10 + PostgreSQL · RabbitMQ (outbox) ·
.NET Aspire · xUnit + FluentAssertions · Stryker.NET (mutation) · Testcontainers ·
NetArchTest · React + Vite · turbo + npm workspaces.

Architecture **Hexagonal / Clean + DDD**, découpée en bounded contexts
(`Domain / Application / Infrastructure / Application.UnitTests`), TDD strict,
quality bar ≥ 90 % coverage + 90–95 % mutation par BC.

## Démarrage

```bash
# 1. Infra locale (Postgres, RabbitMQ, pgAdmin, Seq)
docker compose -f docker-compose.local.yml up -d

# 2. Outils JS (husky, commitlint, eslint, turbo)
npm install

# 3. Hooks git (pre-push : encodage UTF-8 sans BOM + EOL LF)
pwsh scripts/install-hooks.ps1

# 4. .NET — le SDK 10 s'installe automatiquement dans les sessions Claude Code web
#    (voir .claude/hooks/session-start.sh). En local :
#    https://dotnet.microsoft.com/download/dotnet/10.0
dotnet build FamilyOs.slnx
dotnet test  FamilyOs.slnx
```

## Conventions

- **Commits & titres de PR** : [Conventional Commits](https://www.conventionalcommits.org/)
  (vérifié par commitlint en local et par le workflow *PR Title Lint* en CI).
- **CI** : `ci.yml` build + exécute les tests unitaires avec coverage à chaque push
  / PR, et applique un gate de couverture sur les lignes modifiées (≥ 90 %).
- **TDD** : utiliser la commande `/tdd` (voir `.claude/commands/tdd.md`).

## Structure

Voir [`CLAUDE.md` → *Project Structure*](CLAUDE.md). À ce stade le repo contient la
couche méta (config, règles, CI, `.claude/`) ; le code des bounded contexts est
scaffoldé dans les passes suivantes.
