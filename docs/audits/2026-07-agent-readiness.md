# Audit agent-readiness — 2026-07

**Playbook :** [`docs/harness/playbooks/repository-review.md`](../harness/playbooks/repository-review.md)
**Périmètre :** le harness (couche méta) — `CLAUDE.md`, `.claude/`, CI, hooks,
scripts, docs. **Pas** de code applicatif (le repo est en bootstrap : 0 `.csproj`,
pas de `src/`).
**Méthode :** les douze thèses + `whole-job`, chacune vérifiée par des commandes
concrètes, preuve à l'appui. Statuts : ✅ tenue · ⚠️ partielle · ❌ non tenue.

## Résumé

**Score : 9,6 / 10** (12 ✅ · 1 ⚠️ · 0 ❌ sur 13).

Le harness méta est solide et cohérent. Un seul finding structurant : **la
bibliothèque de skills a été portée quasi telle quelle depuis un autre projet
(« Wow ») et n'est pas re-ancrée sur FamilyOs** (F1, P1). Un point d'attention
d'environnement : **les hooks git locaux ne sont pas armés dans un clone frais / une
session web** (F2, P2) — seuls les gates CI côté serveur sont garantis.

> Le score est l'accroche ; ce sont les **findings** qui pilotent le travail.

## Scorecard

| Thèse | Statut | Preuve |
|---|:--:|---|
| 01 authority | ✅ | `CLAUDE.md` marque ses règles cœur *(Mandatory, non-negotiable)* / `NEVER` ; `.claude/settings.json` câble `SessionStart` + `PreToolUse` (`draft:true` vérifié). |
| 02 continuous-maintenance | ⚠️ | Machinerie saine (Technical Debt Policy, skill `technical-debt-audit`, playbook `improve-harness`) **mais** 15/29 skills référencent le projet « Wow » → **F1**. |
| 03 domain-modeling | ✅ | `CLAUDE.md` porte *Domain Layer Rules* + *Tell, Don't Ask* ; `docs/architecture.md` mappe les BC. Checks code (`DateTime.*` en Domain) : N/A bootstrap. |
| 04 durable-systems | ✅ | `Directory.Build.props` → `EnforceCodeStyleInBuild` ✓ ; `.editorconfig` → `IDE0300–0306` ✓ ; table de nommage ✓ ; versions centralisées (`Directory.Packages.props`) ✓. |
| 05 effectiveness | ✅ | *Error Handling* `Result<T>` ✓ ; *Testing Rules* « no defensive without test » ✓ ; YAGNI de socle dans `architecture.md` ✓. |
| 06 feedback | ✅ | Aucun `// TODO: refactor later` réel (seule occurrence = la règle qui l'interdit, `CLAUDE.md:279`) ; `.claude/hooks/README.md` fige la leçon d'allowlist réseau. |
| 07 fixed-worker | ✅ | `session-start.sh` idempotent (`command -v dotnet`) + installateur épinglé (commit 40-hex + `INSTALLER_SHA256`) ; `docker-compose.local.yml` + `.env.example` présents. |
| 08 just-in-time-context | ✅ | Chaîne `README → product-brief → architecture → CLAUDE.md` reliée ; 12 skills ont un `references/`. |
| 09 last-mile-deployment | ✅ | `pr-title-lint.yml` (gate non-contournable) ✓ ; `ci.yml` appelle `diff-coverage` ✓ ; `.githooks/pre-push` + `settings.json` `PreToolUse` ✓. Réserve d'environnement → **F2**. |
| 10 lineage | ✅ | *Outbox Pattern* (journal append-only) documenté ; Conventional Commits (`commitlint.config.mjs` + `pr-title-lint`). Migrations `Fix*/Temp*` : N/A (pas de migration). |
| 11 proof | ✅ | `/tdd` RED→GREEN ; *Quality Bar* ≥ 90 % + 90–95 % mutation ; `stryker-config.json` + `coverlet.runsettings` présents. Frameworks de mock : 0 (pas de `.csproj`). Tiers de test réels : *(cible)*. |
| 12 tool-legibility | ✅ | Commandes à frontmatter/contrat ; `pre-pr-check.ps1` a un bloc `.SYNOPSIS` ; *Frontend Rules* interdit l'ID brut. |
| whole-job | ✅ | *Technical Debt Policy* + *Quality Bar* présentes ; ce PR ne laisse pas de fragment (voir Notes). |

## Findings

### F1 — Bibliothèque de skills non re-ancrée (thèse 02) · **P1**

**Constat.** 15 des 29 skills contiennent une référence littérale au projet tiers
« Wow » (recherche word-boundary `\bwow\b`, + `WowPve`, `WowSso`, `Blizzard`,
`Warcraft`, `coaching-platform`, `@wow/i18n`). Occurrences : `Wow` ×84, `WOW` ×4,
`Blizzard` ×4, `WowSso` ×2, `WowPve` ×2, `coaching-platform`, `WowCharacterRef`,
`Warcraft`.

**Pourquoi c'est P1 (pas P0).** Aucun comportement incorrect n'est livré en prod (il
n'y a pas encore de prod). Mais un agent qui suit ces skills est **activement induit
en erreur** : il ira auditer `src/Web/` et `tests/WowPve.E2E.Tests/` qui n'existent
pas, ou importer `@wow/i18n` au lieu de `@familyos/i18n` (règle explicite de
`CLAUDE.md` → *Frontend / UI Rules*).

**Preuve (`fichier:ligne`).**

- `.claude/skills/technical-debt-audit/SKILL.md:3` — « audit of the **Wow backend** »
- `.claude/skills/technical-debt-audit/SKILL.md:8` — « the backend (`src/`, excluding
  `src/Web/`) »
- `.claude/skills/technical-debt-audit/SKILL.md:18` — « the May 2026
  **coaching-platform** pivot »
- `.claude/skills/technical-debt-audit/SKILL.md:129` — « `tests/WowPve.E2E.Tests/`,
  `tests/WowSso.E2E.Tests/` »
- `.claude/skills/design-system-audit/SKILL.md:111` — « `@wow/i18n` » (devrait être
  `@familyos/i18n`)

**Skills concernés (15) :** `data-analysis`, `database-performance-audit`,
`design-system-audit`, `design-system-component-api`, `geo-aeo-optimization`,
`hateoas-design`, `organic-growth-marketing`, `outbox-pattern`,
`secondary-adapter-pattern`, `seo-content-strategy`, `seo-technical-audit`,
`technical-debt-audit`, `tell-dont-ask-audit`, `transactional-email`,
`visual-qa-playwright`.

**Remédiation.** Playbook [`improve-harness.md`](../harness/playbooks/improve-harness.md)
**recette D** : remplacer noms de BC / chemins / packages / exemples par ceux de
FamilyOs (`Identity`, `Circles`, `Scheduling`, `Engagements` ; `@familyos/*` ;
domaine `TimeSlot`/`Engagement`/`MonthlyStatement`), puis vérifier
`grep -rniE '\bwow\b|coaching|artichoke' .claude/skills/` → vide. À liquider dans la
session (Technical Debt Policy) ou découper en commits par skill, scope clos.

### F2 — Hooks git locaux non armés en clone frais / session web (thèse 09) · **P2**

**Constat.** Dans ce clone : `git config core.hooksPath` = *(non défini)*, `pwsh`
absent, husky non activé (nécessite `npm install`). Conséquence : ni
`.githooks/pre-push` (encodage/EOL/Sonar) ni le `commit-msg` husky (commitlint) ne
s'exécutent tant que `scripts/install-hooks.ps1` + `npm install` n'ont pas tourné —
et `pre-push` requiert de toute façon un binaire PowerShell absent des sessions web.

**Portée.** La défense en profondeur locale (feedback rapide) est **latente** ; seule
la couche autoritaire côté serveur est garantie — et elle **l'est** :
`pr-title-lint.yml` (non-contournable) + `diff-coverage` en CI. Le dernier kilomètre
reste donc tenu, mais sans filet local dans les environnements éphémères.

**Remédiation (optionnelle).** Documenter que les sessions web s'appuient sur les
gates CI ; envisager un check encodage/EOL **portable** (sans pwsh) déclenché par la
CI ou un hook bash, pour ne pas dépendre de PowerShell.

## Remédiation — vagues

| Vague | Horizon | Contenu |
|---|---|---|
| **1** | cette session | **F1** : re-ancrer les skills « Wow » (recette D). Au minimum les skills backend qui citent des chemins fantômes (`technical-debt-audit`, `tell-dont-ask-audit`, `outbox-pattern`, `secondary-adapter-pattern`, `transactional-email`, `database-performance-audit`, `hateoas-design`, `design-system-audit`). |
| **2** | ce sprint | **F2** : check encodage/EOL portable côté CI ; rafraîchir la carte quand un BC est scaffoldé (recette E). |
| **3** | ce trimestre | Retirer les mentions « (cible) » de `ARCHITECTURE.md` au fur et à mesure que les tests (architecture, mutation, E2E) atterrissent. |

## Réserves « bootstrap » (checks N/A à ce stade)

Le repo n'a pas encore de code applicatif. Ces vérifs se feront quand les BC
arriveront, et sont notées « (cible) » dans
[`ARCHITECTURE.md`](../harness/ARCHITECTURE.md) :

- `DateTime.Now/UtcNow` en `*.Domain` / `*.Application` (thèse 03) — 0 `.csproj`.
- Frameworks de mock `Moq/NSubstitute/FakeItEasy` (thèse 11) — aucun.
- Migrations `Fix*/Temp*/Hotfix*` (thèse 10) — aucune migration.
- Tiers de test intégration / E2E / mutation réellement câblés en CI (thèses 09/11).

## Notes

- Cet audit a été mené **sans auto-correction du code audité** (anti-pattern #2 du
  playbook) : F1/F2 restent un plan, pas un fix.
- Exception assumée : une **inexactitude de l'anthologie elle-même** a été détectée
  pendant la revue — la thèse `authority` citait une ligne « OVERRIDE any default
  behavior » absente de `CLAUDE.md` (c'est du cadrage harness, pas le fichier). Comme
  il s'agit d'une erreur introduite dans **ce même PR**, elle a été corrigée ici
  (thèse `authority` re-formulée sur du texte réellement présent). C'est la boucle
  [`feedback`](../harness/theses/06-feedback/README.md) → [`proof`](../harness/theses/11-proof/README.md)
  qui fonctionne.
