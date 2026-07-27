# Playbook — revue d'agent-readiness (les douze thèses)

**But :** auditer, à la demande, à quel point ce repo est *prêt pour un agent* —
c'est-à-dire à quel point les douze thèses du harness sont réellement tenues, pas
seulement documentées. Sortie : un score par thèse, des findings avec `fichier:ligne`,
et un plan de remédiation à liquider dans la session.

**Quand l'utiliser :** revue périodique du harness ; après avoir importé des skills
d'un autre projet ; avant d'ouvrir le repo à un nouveau contributeur (humain ou
agent) ; quand un agent « se trompe » de façon répétée et qu'on soupçonne le harness.

**Ne pas l'utiliser pour :** une revue de PR (c'est `/code-review`) ou un bug isolé.
Cette revue juge le *harness*, pas un diff.

---

## Comment la mener

1. Passe les douze thèses dans l'ordre du tableau ci-dessous. Pour chacune, exécute
   les vérifs, note un statut et **cite la preuve** (`fichier:ligne` ou sortie de
   commande).
2. Statuts : ✅ tenue · ⚠️ partielle (dérive localisée) · ❌ non tenue (finding P0/P1).
3. Écris le résultat dans `docs/audits/YYYY-MM-agent-readiness.md` (même dossier que
   les audits de dette — la lignée s'accumule au même endroit).
4. Liquide les findings dans la session, ou découpe en scopes clos (Technical Debt
   Policy). Pas de « remaining ».

> Repère utile : le repo est en **bootstrap** (couche méta complète, code des BC pas
> encore scaffoldé — voir [`architecture.md`](../../architecture.md)). Une thèse dont
> l'ancrage est marqué « (cible) » se note sur la couche méta existante, pas sur du
> code absent.

---

## Le scorecard

| Thèse | Vérifs concrètes | Critère de réussite |
|---|---|---|
| [01 authority](../theses/01-authority/README.md) | L'en-tête de `CLAUDE.md` affirme la primauté ; `.claude/settings.json` câble `SessionStart` + `PreToolUse`. Aucune source concurrente ne contredit `CLAUDE.md`. | La hiérarchie est explicite et câblée ; aucun skill ne prime sur `CLAUDE.md`. |
| [02 continuous-maintenance](../theses/02-continuous-maintenance/README.md) | `grep -rlniE "wow\|coaching\|artichoke\|WowPve" .claude/skills/` → doit être vide. Les `description` de skills correspondent au repo. | Aucun skill ne parle d'un autre projet ; docs alignées sur le code. |
| [03 domain-modeling](../theses/03-domain-modeling/README.md) | `CLAUDE.md` porte *Domain Layer Rules* + *Tell, Don't Ask* ; `architecture.md` mappe les BC. `grep -rnE "DateTime\.(Now\|UtcNow)" src/**/*.Domain/` (quand le code existe) → vide. | Modèle et NFR encodés ; zéro `DateTime.*` en Domain. |
| [04 durable-systems](../theses/04-durable-systems/README.md) | `Directory.Build.props` a `EnforceCodeStyleInBuild=true` ; `.editorconfig` met `IDE0300–IDE0306` en `error` ; table de nommage présente ; versions dans `Directory.Packages.props` seulement. | Le style casse le build ; nommage déterministe ; une source de version. |
| [05 effectiveness](../theses/05-effectiveness/README.md) | *Error Handling* impose `Result<T>` ; *Testing Rules* interdit le défensif sans test ; YAGNI de socle présent dans `architecture.md`. | Pas de `Result` contourné par exception ; pas de moteur générique anticipé. |
| [06 feedback](../theses/06-feedback/README.md) | `grep -rn "TODO: refactor later" .` → vide ; les dérogations portent une raison (`// non-primary:`) ; `.claude/hooks/README.md` documente les leçons d'infra. | Corrections tracées ; zéro TODO fantôme. |
| [07 fixed-worker](../theses/07-fixed-worker/README.md) | `session-start.sh` est idempotent (gardes `command -v dotnet`, `-x $DIR/dotnet`) et épinglé (commit + SHA-256) ; `docker-compose.local.yml` + `.env.example` présents. | Environnement reproductible, idempotent, épinglé. |
| [08 just-in-time-context](../theses/08-just-in-time-context/README.md) | Chaîne `README → product-brief → architecture → CLAUDE.md` reliée ; skills avec `references/`. | L'intention est récupérable ; divulgation progressive en place. |
| [09 last-mile-deployment](../theses/09-last-mile-deployment/README.md) | `pr-title-lint.yml` présent (gate non-contournable) ; `ci.yml` appelle `diff-coverage` (≥ 90 %) ; `pre-push` actif ; `PreToolUse` force les PR en draft. | Au moins un gate autoritaire ; preuve exigée sur les lignes modifiées. |
| [10 lineage](../theses/10-lineage/README.md) | *Outbox Pattern* décrit le journal append-only ; Conventional Commits (`commitlint.config.mjs` + `pr-title-lint`) ; pas de migration `Fix*`/`Temp*`. | Historique append-only ; commits lisibles. |
| [11 proof](../theses/11-proof/README.md) | `/tdd` impose RED→GREEN ; *Quality Bar* ≥ 90 % couverture + 90–95 % mutation ; `stryker-config.json` + `coverlet.runsettings` présents ; `grep -rniE "Moq\|NSubstitute\|FakeItEasy" **/*.csproj` (quand le code existe) → vide. | Test d'abord ; barre chiffrée ; aucun framework de mock. |
| [12 tool-legibility](../theses/12-tool-legibility/README.md) | Commandes à frontmatter/contrat ; `pre-pr-check.ps1` a un bloc d'aide ; *Frontend Rules* interdit d'afficher un ID brut. | Outils documentés et prévisibles ; lisibilité jusqu'à l'UI. |
| [whole-job](../theses/whole-job/README.md) | *Technical Debt Policy* + *Quality Bar* présentes ; aucune « remaining debt » dans les récaps récents ; refontes finies sur tout leur périmètre. | Le travail se rend entier ; pas de fragment. |

---

## Score & rédaction

- Compte : ✅ = 1, ⚠️ = 0.5, ❌ = 0, sur 13. Le score est l'accroche ; ce sont les
  **findings** qui pilotent le travail.
- Pour chaque ⚠️/❌ : un finding avec `fichier:ligne`, la thèse touchée, la sévérité
  (P0 = un garde-fou absent ou contournable qui devrait mordre ; P1 = dérive
  localisée ; P2 = cosmétique), et le pas de remédiation.
- Remédiation en vagues (comme le skill `technical-debt-audit`) : Vague 1 = quick
  wins + P0 mono-fichier ; Vague 2 = structurel (nouveau test/gate/skill) ; Vague 3 =
  polish.

## Anti-patterns de la revue

1. **Noter la doc, pas la réalité.** Une thèse « documentée » mais sans mécanisme qui
   la vérifie est ⚠️, pas ✅.
2. **Auto-corriger pendant l'audit.** La revue produit un plan ; les fixes sont des
   commits séparés (sinon on pollue le signal).
3. **Padding.** Un finding réel avec `fichier:ligne` vaut mieux que dix paragraphes
   génériques.
4. **Oublier que le repo est en bootstrap.** Ne compte pas ❌ une thèse « (cible) »
   dont l'ancrage viendra avec le code — note-la sur la couche méta actuelle.
