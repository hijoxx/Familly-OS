# AGENTS.md — contrat cross-agent

Ce fichier est le **point d'entrée pour tout agent de code** qui travaille sur
FamilyOs (Claude Code, ou tout outil lisant la convention `AGENTS.md`). Il est
volontairement court : il fixe le contrat et délègue les détails.

## L'autorité

**[`CLAUDE.md`](CLAUDE.md) est la loi.** Il contient les règles de domaine, de
couche, de test et la *quality bar*. En cas de conflit entre ce fichier et
`CLAUDE.md`, **`CLAUDE.md` gagne**. Ce fichier ne fait que le résumer et l'aiguiller
pour les agents qui ne lisent pas encore `CLAUDE.md` par défaut.

La hiérarchie complète (qui l'emporte sur qui) est décrite dans la thèse
[`authority`](docs/harness/theses/01-authority/README.md).

## Ce que tu ne négocies pas

- **Architecture** — Hexagonal / Clean + DDD. Dépendances de couche strictes
  (`Domain → SharedKernel` uniquement) ; couplage cross-BC **par events (outbox) +
  ports** seulement. Jamais d'import croisé de `*.Domain`.
- **Domaine** — pas d'EF/ORM/framework, pas de `DateTime.Now`/`UtcNow` (injecter
  `ICurrentDateTimeProvider`), pas d'async, pas de setter public, `sealed` par
  défaut, IDs fortement typés, invariants dans les agrégats.
- **Erreurs métier** — `Result<T>` / `Result` avec `TranslationKey`, **jamais**
  d'exception pour une règle métier.
- **Tests d'abord** — TDD strict via [`/tdd`](.claude/commands/tdd.md). On n'écrit
  pas de code de production avant le test. Pas de framework de mock (fakes écrits à
  la main). Quality bar : **≥ 90 % de couverture et 90–95 % de mutation par BC**.
- **Primary constructors** — obligatoires hors `*.Domain` (voir `CLAUDE.md`).
- **Dette technique** — on ne laisse **jamais** de dette non traitée en fin de
  session (voir `CLAUDE.md` → *Technical Debt Policy*). Pas de `// TODO: refactor
  later`.
- **Frontend** — jamais d'identifiant brut à l'écran ; tout passe par l'i18n ; dates
  et montants dans le contexte du lecteur.

## L'environnement

- Les sessions distantes installent le SDK .NET 10 via
  [`.claude/hooks/session-start.sh`](.claude/hooks/session-start.sh) (idempotent).
- Infra locale : `docker compose -f docker-compose.local.yml up -d`.
- Build / test : `dotnet build FamilyOs.slnx` · `dotnet test FamilyOs.slnx`.

## Livrer

- **Commits & titres de PR** : [Conventional Commits](https://www.conventionalcommits.org/)
  (sujet en minuscule ; vérifié par commitlint en local et par *PR Title Lint* en
  CI, non-contournable).
- La CI applique un gate de couverture ≥ 90 % sur les lignes modifiées.
- Le hook `pre-push` vérifie encodage (UTF-8 sans BOM) et fins de ligne (LF).
- Ne crée pas de Pull Request sans qu'on te le demande explicitement.

## Pour comprendre *pourquoi* le harness est fait ainsi

Lis l'anthologie [`docs/harness/`](docs/harness/README.md) : les douze thèses du
*harness engineering* appliquées à ce repo, et la
[carte fichier-par-fichier](docs/harness/ARCHITECTURE.md) qui relie chaque garde-fou
à son intention.
