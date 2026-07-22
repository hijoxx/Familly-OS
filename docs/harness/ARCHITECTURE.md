# Comment l'anthologie s'assemble — et la carte du harness réel

Ce document fait deux choses :

1. Il explique **comment les douze thèses tiennent ensemble** (l'ossature).
2. Il donne la **carte fichier-par-fichier** du harness de FamilyOs : chaque brique
   réelle du repo, reliée à la thèse qu'elle sert. C'est l'index des *sources* —
   tout ce que l'anthologie décrit pointe vers un fichier qui existe.

Si une thèse est le *pourquoi*, cette carte est le *où*.

---

## L'ossature : quatre couches, une boucle

Les douze thèses ne sont pas une liste plate. Elles se rangent en quatre couches
qui décrivent la vie d'un changement, du contrat au dépôt :

```
                       ┌─────────────────────────────────────────────┐
   CONTRAT             │ 01 authority          03 domain-modeling      │
   « ce que l'agent    │ 04 durable-systems    05 effectiveness        │
     doit respecter »  └─────────────────────────────────────────────┘
                                        │
                       ┌────────────────▼────────────────────────────┐
   ENVIRONNEMENT       │ 07 fixed-worker       08 just-in-time-context │
   « ce dans quoi il   │ 12 tool-legibility                            │
     travaille »       └─────────────────────────────────────────────┘
                                        │
                       ┌────────────────▼────────────────────────────┐
   PREUVE & LIVRAISON  │ 11 proof              09 last-mile-deployment │
   « comment il montre └─────────────────────────────────────────────┘
     et livre »                         │
                       ┌────────────────▼────────────────────────────┐
   MÉMOIRE             │ 10 lineage            06 feedback             │
   « ce qui reste      │ 02 continuous-maintenance                     │
     après »           └─────────────────────────────────────────────┘

                 whole-job = la boucle qui traverse les quatre couches
```

- **Contrat** — les invariants que l'agent ne négocie pas : l'autorité de
  `CLAUDE.md`, le modèle de domaine encodé en règles dures, les conventions qui
  survivent aux sessions, la préférence pour le résultat.
- **Environnement** — ce que le harness prépare : un SDK installé de façon
  déterministe, du contexte retrouvable à la demande, des outils lisibles.
- **Preuve & livraison** — comment l'agent montre son travail (tests, couverture,
  mutation) et le fait passer au dernier kilomètre (hooks, gates CI).
- **Mémoire** — ce qui s'accumule : l'historique append-only, les corrections
  devenues contexte, le repo qui reste enseignable.

[`whole-job`](theses/whole-job/README.md) raconte un tour complet de cette boucle
sur un vrai changement.

---

## La carte : chaque fichier → sa thèse

### Autorité & contrat

| Fichier | Rôle dans le harness | Thèse(s) |
|---|---|---|
| [`CLAUDE.md`](../../CLAUDE.md) | La loi suprême. Règles de domaine, de couche, de test, quality bar, tech-debt policy. « OVERRIDE any default behavior. » | 01, 03, 05 |
| [`AGENTS.md`](../../AGENTS.md) | Contrat cross-agent : point d'entrée pour tout agent, délègue l'autorité à `CLAUDE.md`. | 01 |
| [`.claude/settings.json`](../../.claude/settings.json) | Câble les hooks : `SessionStart` + garde `PreToolUse` qui force les PR en *draft*. | 01, 07, 09 |

### Modèle de domaine encodé

| Fichier | Rôle | Thèse(s) |
|---|---|---|
| [`CLAUDE.md`](../../CLAUDE.md) → *Domain / Application / Infrastructure / API Layer Rules* | Le DDD hexagonal en règles vérifiables (pas d'EF en Domain, pas de `DateTime.Now`, `sealed`, IDs typés, `Result<T>`). | 03 |
| [`CLAUDE.md`](../../CLAUDE.md) → *Tell, Don't Ask & Law of Demeter* | La logique reste dans le domaine ; liste de smells à refuser. | 03 |
| [`.claude/skills/tell-dont-ask-audit/`](../../.claude/skills/tell-dont-ask-audit/) | Audit outillé de ces violations. | 03, 02 |
| [`docs/architecture.md`](../architecture.md) | Mapping vision → bounded contexts, séquencement, mécanismes transverses. | 03, 08 |

### Cohérence durable

| Fichier | Rôle | Thèse(s) |
|---|---|---|
| [`.editorconfig`](../../.editorconfig) | Style machine-imposé ; `IDE0300–IDE0306` en erreur de build (collection expressions). | 04 |
| [`Directory.Build.props`](../../Directory.Build.props) | `EnforceCodeStyleInBuild=true` : le style casse le build, pas juste un lint. | 04 |
| [`Directory.Packages.props`](../../Directory.Packages.props) | Versions NuGet centralisées : une seule source de vérité. | 04 |
| [`CLAUDE.md`](../../CLAUDE.md) → *Naming Conventions*, *Primary Constructors* | Tables de conventions ; `PrimaryConstructorConventionTests` les enforce. | 04 |
| [`.gitattributes`](../../.gitattributes) | Normalisation EOL/encodage au niveau git. | 04, 09 |

### Environnement (fixed-worker)

| Fichier | Rôle | Thèse(s) |
|---|---|---|
| [`.claude/hooks/session-start.sh`](../../.claude/hooks/session-start.sh) | Installe le SDK .NET 10 à chaque session distante : idempotent, installateur épinglé (commit + SHA-256). | 07 |
| [`.claude/hooks/README.md`](../../.claude/hooks/README.md) | Documente l'allowlist réseau requise — une correction devenue contexte durable. | 07, 06 |
| [`docker-compose.local.yml`](../../docker-compose.local.yml) | Infra locale reproductible (Postgres, RabbitMQ, pgAdmin, Seq). | 07 |
| [`.env.example`](../../.env.example) | Contrat des variables d'environnement. | 07 |

### Contexte à la demande

| Fichier | Rôle | Thèse(s) |
|---|---|---|
| [`README.md`](../../README.md) | Point d'entrée humain : démarrage, stack, liens. | 08 |
| [`docs/product-brief.md`](../product-brief.md) | La vision produit — l'intention derrière chaque règle. | 08 |
| [`docs/architecture.md`](../architecture.md) | Le pont vision → architecture. | 08 |
| `.claude/skills/*/references/` | Divulgation progressive : le détail se charge quand la tâche le demande. | 08, 12 |

### Outils pilotables

| Fichier | Rôle | Thèse(s) |
|---|---|---|
| [`.claude/commands/tdd.md`](../../.claude/commands/tdd.md) | Machine à états TDD pilotable (`/tdd`). | 12, 11 |
| [`.claude/commands/extract-tests.md`](../../.claude/commands/extract-tests.md) | Génère une spec de tests depuis un doc fonctionnel. | 12, 11 |
| [`.claude/skills/`](../../.claude/skills/) | 29 skills : audits, patterns, design system — chacun un outil nommé et déclenchable. | 12, 02 |
| [`scripts/pre-pr-check.ps1`](../../scripts/pre-pr-check.ps1) | Vérifs pré-PR (encodage, EOL, Sonar) exécutables à la main. | 12, 09 |
| [`scripts/install-hooks.ps1`](../../scripts/install-hooks.ps1) | Installe les hooks git. | 12 |

### Preuve

| Fichier | Rôle | Thèse(s) |
|---|---|---|
| [`.claude/commands/tdd.md`](../../.claude/commands/tdd.md) | RED → GREEN : le test précède le code. | 11 |
| [`CLAUDE.md`](../../CLAUDE.md) → *Testing Rules*, *Quality Bar* | Couverture ≥ 90 %, mutation 90–95 % par BC ; sociable tests ; snapshot asserts. | 11 |
| [`stryker-config.json`](../../stryker-config.json) | Configuration mutation testing. | 11 |
| [`coverlet.runsettings`](../../coverlet.runsettings) | Collecte de couverture. | 11 |
| `tests/FamilyOs.ArchitectureTest/` (cible) | NetArchTest : les règles de couche sont exécutables. | 11, 03 |

### Dernier kilomètre

| Fichier | Rôle | Thèse(s) |
|---|---|---|
| [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) | Build + tests + gate de couverture sur les lignes modifiées (≥ 90 %). | 09, 11 |
| [`.github/actions/diff-coverage/action.yml`](../../.github/actions/diff-coverage/action.yml) | Le gate `diff-cover` lui-même. | 09, 11 |
| [`.github/workflows/pr-title-lint.yml`](../../.github/workflows/pr-title-lint.yml) | Conventional Commits non-contournable (le titre devient le message de squash). | 09, 10 |
| [`.githooks/pre-push`](../../.githooks/pre-push) | Garde locale avant push. | 09 |
| [`.claude/settings.json`](../../.claude/settings.json) → `PreToolUse` | Force les PR en draft pour ne pas déclencher la CI par accident. | 09, 01 |

### Historique & mémoire

| Fichier | Rôle | Thèse(s) |
|---|---|---|
| [`CLAUDE.md`](../../CLAUDE.md) → *Outbox Pattern*, *Snapshot Pattern* | Le journal append-only du domaine : chaque modification est un événement, jamais un état écrasé. | 10 |
| [`.claude/skills/outbox-pattern/`](../../.claude/skills/outbox-pattern/) | Les règles dures de l'outbox. | 10, 02 |
| [`commitlint.config.mjs`](../../commitlint.config.mjs) | Conventional Commits en local. | 10 |
| [`CLAUDE.md`](../../CLAUDE.md) → *Technical Debt Policy* | Les corrections sont liquidées dans la session, pas reportées. | 06, 02 |
| [`.claude/skills/technical-debt-audit/`](../../.claude/skills/technical-debt-audit/) | Produit un snapshot de dette dans `docs/audits/`. | 06, 02 |

---

## Ce qui n'existe pas encore (et pourquoi c'est noté ici)

Le repo est en **bootstrap** : la couche méta (règles, CI, `.claude/`) est complète,
le code des bounded contexts n'est pas encore scaffoldé (voir
[`docs/architecture.md` → *État actuel*](../architecture.md)). Quelques ancrages de
cette carte pointent donc vers des **cibles** :

- `tests/FamilyOs.ArchitectureTest/` — les tests d'architecture NetArchTest.
- Les projets `src/{BC}.Domain/…` et leurs `*.UnitTests`.
- Le tier mutation (Stryker) dans la CI (`ci.yml` note « wired in as the
  corresponding projects land »).

Ces cibles sont marquées « (cible) » dans les tableaux. Quand le code arrive, la
carte se met à jour — c'est le travail du playbook
[`improve-harness.md`](playbooks/improve-harness.md).
