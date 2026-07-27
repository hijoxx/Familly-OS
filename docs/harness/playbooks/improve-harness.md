# Playbook — améliorer le harness, pas à pas

**But :** ajouter ou renforcer une brique du harness (une règle, un skill, un gate)
proprement, sans laisser de dette. Une amélioration du harness est elle-même un
[`whole-job`](../theses/whole-job/README.md) : elle passe par la même boucle que
n'importe quel changement.

**Quand l'utiliser :** une règle est souvent oubliée et devrait être imposée par la
machine ; une connaissance revient de session en session et mérite un skill ; un type
d'erreur passe les gates et il en faut un nouveau ; un skill porté d'un autre projet
doit être re-ancré.

**Principe directeur (autorité) :** [`CLAUDE.md`](../../../CLAUDE.md) est la loi. Toute
règle ajoutée s'y rattache, et — dès que possible — s'adosse à un mécanisme qui la
vérifie (build, test d'architecture, gate CI). Une règle qui ne repose que sur la
bonne volonté de l'agent n'est pas encore finie.

---

## Recette A — Ajouter ou durcir une règle

Sert : [domain-modeling](../theses/03-domain-modeling/README.md),
[durable-systems](../theses/04-durable-systems/README.md),
[authority](../theses/01-authority/README.md).

1. **Écris la règle** dans la bonne section de `CLAUDE.md` (Domain / Application /
   Naming / …). Formule-la comme un invariant vérifiable, pas comme un conseil.
2. **Adosse un mécanisme** — sans mécanisme, la règle dérivera :
   - Style → `.editorconfig` (sévérité `error`) + `EnforceCodeStyleInBuild`.
   - Convention structurelle → un test dans `tests/FamilyOs.ArchitectureTest/`
     (NetArchTest), sur le modèle de `PrimaryConstructorConventionTests`.
   - Contenu/qualité récurrent → un skill d'audit (recette B).
3. **Prouve** que le mécanisme échoue quand la règle est violée (écris un cas rouge),
   puis passe au vert.
4. **Documente l'échappatoire** si elle existe (ex. le marqueur
   `// non-primary: <raison>`), et fais-la reconnaître par le test.
5. **Mets à jour** [`ARCHITECTURE.md`](../ARCHITECTURE.md) : ajoute la ligne
   fichier → thèse.

---

## Recette B — Ajouter un skill (cristalliser une connaissance)

Sert : [continuous-maintenance](../theses/02-continuous-maintenance/README.md),
[tool-legibility](../theses/12-tool-legibility/README.md).

1. Crée `.claude/skills/<nom>/SKILL.md` avec un frontmatter `name` + `description`.
   **La `description` dit *quand* déclencher le skill** — c'est ce qui le rend
   découvrable. Rédige-la en termes de situations, pas de fonctionnalités.
2. Garde le `SKILL.md` comme index ; déporte le détail dans `references/` (divulgation
   progressive — voir [just-in-time-context](../theses/08-just-in-time-context/README.md)).
3. Donne un **exemple travaillé** réel du repo quand c'est possible (les skills
   existants pointent vers un artefact concret).
4. Vérifie que le skill ne parle que de **FamilyOs** (pas d'un autre projet — voir
   recette D).

---

## Recette C — Ajouter un gate (dernier kilomètre)

Sert : [last-mile-deployment](../theses/09-last-mile-deployment/README.md),
[proof](../theses/11-proof/README.md).

1. Décide **où** : local (rapide, contournable) ou CI (autoritaire, non-contournable).
   Un gate qui doit *garantir* quelque chose va en CI.
2. Local → étends [`scripts/pre-pr-check.ps1`](../../../scripts/pre-pr-check.ps1)
   (ajoute une étape numérotée, un `-Skip…`, un override env). Le
   [`pre-push`](../../../.githooks/pre-push) le lancera.
3. CI → un job/step dans [`.github/workflows/`](../../../.github/workflows/), ou une
   action composite comme
   [`diff-coverage`](../../../.github/actions/diff-coverage/action.yml).
4. **Fais-le échouer d'abord** sur une entrée fautive, pour prouver qu'il mord.
5. Note-le dans `ARCHITECTURE.md` et, si l'agent doit s'y plier, dans
   [`AGENTS.md`](../../../AGENTS.md).

---

## Recette D — Re-ancrer un skill porté d'un autre projet

Sert : [continuous-maintenance](../theses/02-continuous-maintenance/README.md),
[feedback](../theses/06-feedback/README.md).

> **Dette connue.** Plusieurs skills ont été importés d'un autre repo (« Wow
> backend ») et parlent encore de son domaine. Exemple vérifié :
> `.claude/skills/technical-debt-audit/SKILL.md` référence *Wow*, `src/Web/`, un
> « coaching-platform pivot » et `WowPve.E2E.Tests`, qui n'existent pas ici.

1. **Repère** les skills à re-ancrer :
   ```bash
   grep -rlniE "wow|coaching|artichoke|WowPve|WowSso" .claude/skills/
   ```
2. Pour chacun : remplace les noms de BC, chemins et exemples par ceux de FamilyOs
   (`Identity`, `Circles`, `Scheduling`, `Engagements` ; `src/{BC}/…` ;
   `tests/*.E2E.Tests/`). Recale les exemples de tests (`Should_…`) sur le domaine
   réel (`TimeSlot`, `Engagement`, `MonthlyStatement`).
3. Recale les chemins d'audit sur `docs/audits/` de **ce** repo.
4. Vérifie qu'il ne reste rien :
   ```bash
   grep -rniE "wow|coaching|artichoke" .claude/skills/ || echo "clean"
   ```
5. **Liquide dans la session** (Technical Debt Policy) : ne laisse pas un skill
   à moitié re-ancré. Si le périmètre est trop large, découpe en plusieurs commits,
   chacun à scope clos.

---

## Recette E — Rafraîchir la carte quand le code arrive

Sert : [just-in-time-context](../theses/08-just-in-time-context/README.md),
[lineage](../theses/10-lineage/README.md).

Certaines lignes d'[`ARCHITECTURE.md`](../ARCHITECTURE.md) sont marquées « (cible) »
(tests d'architecture, projets de BC, tier mutation). Quand un de ces artefacts est
scaffoldé :

1. Retire la mention « (cible) » et pointe le vrai chemin.
2. Si un tier de test s'active (intégration, E2E, mutation), câble-le dans
   [`ci.yml`](../../../.github/workflows/ci.yml) et note-le dans
   [proof](../theses/11-proof/README.md) / [last-mile](../theses/09-last-mile-deployment/README.md).

---

## Checklist de sortie (à ne pas sauter)

- [ ] La règle/le skill/le gate est **adossé à un mécanisme** (build, test, CI), pas
      à la seule bonne volonté.
- [ ] Un cas fautif a **prouvé** que le mécanisme mord (rouge → vert).
- [ ] `CLAUDE.md` et/ou `AGENTS.md` reflètent le changement si l'agent doit s'y plier.
- [ ] [`ARCHITECTURE.md`](../ARCHITECTURE.md) : la carte fichier → thèse est à jour.
- [ ] Aucun skill ne parle d'un autre projet (recette D passée).
- [ ] **Zéro dette laissée** : pas de `// TODO: refactor later`, pas de « remaining »
      dans le récap. Fini, ou découpé en scopes clos.
