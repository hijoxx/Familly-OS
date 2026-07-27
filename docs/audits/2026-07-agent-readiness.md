# Audit agent-readiness — 2026-07

**Playbook :** [`docs/harness/playbooks/repository-review.md`](../harness/playbooks/repository-review.md)
**Périmètre :** le harness (couche méta) — `CLAUDE.md`, `.claude/`, CI, hooks,
scripts, docs. **Pas** de code applicatif (le repo est en bootstrap : 0 `.csproj`,
pas de `src/`).
**Méthode :** les douze thèses + `whole-job`, chacune vérifiée par des commandes
concrètes, preuve à l'appui. Statuts : ✅ tenue · ⚠️ partielle · ❌ non tenue.

## Résumé

**Score : 9,6 / 10 → 10 / 10 après remédiation.** L'audit a trouvé 12 ✅ · 1 ⚠️ · 0 ❌
sur 13 ; le finding ⚠️ (thèse 02, F1) a été **liquidé dans ce PR**, portant la thèse 02
à ✅. Reste F2 (P2), une observation d'environnement sous la thèse 09 (déjà ✅).

Le harness méta est solide et cohérent. Le finding structurant — **la bibliothèque de
skills avait été portée quasi telle quelle depuis un autre projet (« Wow » + un
cluster marketing musical) et n'était pas re-ancrée sur FamilyOs** (F1, P1) — a été
**liquidé dans ce PR** (voir §Remédiation F1). Reste un point d'attention
d'environnement : **les hooks git locaux ne sont pas armés dans un clone frais / une
session web** (F2, P2) — seuls les gates CI côté serveur sont garantis.

> Le score est l'accroche ; ce sont les **findings** qui pilotent le travail.

## Scorecard

| Thèse | Statut | Preuve |
|---|:--:|---|
| 01 authority | ✅ | `CLAUDE.md` marque ses règles cœur *(Mandatory, non-negotiable)* / `NEVER` ; `.claude/settings.json` câble `SessionStart` + `PreToolUse` (`draft:true` vérifié). |
| 02 continuous-maintenance | ✅ | Machinerie saine (Technical Debt Policy, `technical-debt-audit`, `improve-harness`). F1 (skills « Wow ») **liquidé dans ce PR** — voir §Remédiation. |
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

### F1 — Bibliothèque de skills non re-ancrée (thèse 02) · **P1** · ✅ LIQUIDÉ (ce PR)

**Constat.** 15 des 29 skills contiennent une référence littérale au projet tiers
« Wow » (recherche word-boundary `\bwow\b`, + `WowPve`, `WowSso`, `Blizzard`,
`Warcraft`, `coaching-platform`, `@wow/i18n`). Occurrences : `Wow` ×84, `WOW` ×4,
`Blizzard` ×4, `WowSso` ×2, `WowPve` ×2, `coaching-platform`, `WowCharacterRef`,
`Warcraft`.

**Ce compte a sous-estimé la dette.** Le grep `\bwow\b` a raté ce qui ne portait pas
le mot « Wow » : des **exemples travaillés** dans un domaine « Coaching »
(`PlayerCoachingProfile`, DPS, deaths avoided), une **fausse historique d'audit**
(« mai 2026 » / `2026-05` pointant des docs inexistants), et un **cluster marketing**
entier (`geo-aeo`, `organic-growth`, `seo-content`, `seo-technical`) bâti autour d'une
plateforme musicale publique. La vraie contamination touchait ~24 fichiers, pas 15 —
une correction de la revue par elle-même (boucle feedback → proof).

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

**Skills concernés (initialement 15) :** `data-analysis`, `database-performance-audit`,
`design-system-audit`, `design-system-component-api`, `geo-aeo-optimization`,
`hateoas-design`, `organic-growth-marketing`, `outbox-pattern`,
`secondary-adapter-pattern`, `seo-content-strategy`, `seo-technical-audit`,
`technical-debt-audit`, `tell-dont-ask-audit`, `transactional-email`,
`visual-qa-playwright` — plus `data-analysis` (exemple « musician ») repéré au second
passage.

**Remédiation (faite dans ce PR).** Via la recette D de
[`improve-harness.md`](../harness/playbooks/improve-harness.md), en deux commits à
scope clos :

1. **Re-ancrage** des skills backend/infra sur FamilyOs : namespaces
   `FamilyOs.Kernel.Shared`, chemins `tests/FamilyOs.*`, `@familyos/i18n`, services
   Resend/Vonage (WCL/Blizzard/Wago retirés), exemples travaillés réécrits en domaine
   FamilyOs (`MonthlyStatement` ready, `RealizedSlot`), fausse historique d'audit
   neutralisée.
2. **Suppression** des 4 skills marketing/SEO (`geo-aeo-optimization`,
   `organic-growth-marketing`, `seo-content-strategy`, `seo-technical-audit`) — une
   plateforme musicale publique n'a **pas de surface** dans un OS privé (« jamais de
   donnée publique »). La bibliothèque passe de 29 à **25 skills**.

Critère de sortie vérifié :
`grep -rniE '\bwow\b|coaching|warcraft|blizzard|musician' .claude/skills/` → ne reste
que `WoW` = *Week-over-Week* dans `data-analysis` (faux positif légitime) et un mot-clé
design générique (`artist`) dans `hallmark`.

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
| **1** | **fait (ce PR)** | **F1 liquidé** : skills backend/infra re-ancrés sur FamilyOs + cluster marketing/SEO supprimé (recette D). Bibliothèque 29 → 25 skills. |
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

- La **revue** (score + findings) a été menée sans auto-correction — anti-pattern #2
  respecté. La **remédiation F1** a ensuite été traitée dans des **commits séparés**
  (recette D), comme le playbook l'exige (« les fixes sont des commits séparés »).
  **F2** (P2) reste un plan.
- Exception assumée : une **inexactitude de l'anthologie elle-même** a été détectée
  pendant la revue — la thèse `authority` citait une ligne « OVERRIDE any default
  behavior » absente de `CLAUDE.md` (c'est du cadrage harness, pas le fichier). Comme
  il s'agit d'une erreur introduite dans **ce même PR**, elle a été corrigée ici
  (thèse `authority` re-formulée sur du texte réellement présent). C'est la boucle
  [`feedback`](../harness/theses/06-feedback/README.md) → [`proof`](../harness/theses/11-proof/README.md)
  qui fonctionne.
