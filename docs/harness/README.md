# Harness engineering — appliqué à FamilyOs

> **Commence ici.** Les douze thèses du *harness engineering*, ancrées dans le
> harness réel de ce repo : `CLAUDE.md`, `.claude/`, la CI, les hooks git.

Un **harness**, c'est tout ce que le repo apporte *autour* du modèle pour qu'un
agent (Claude Code, ou un autre) travaille de façon fiable et reproductible : les
règles qu'il suit, le contexte qu'il retrouve, les outils qu'il pilote, les
preuves qu'il produit, les garde-fous au moment de livrer.

FamilyOs a déjà un harness dense — un `CLAUDE.md` de 25 Ko, 29 skills, les
commandes `/tdd` et `/extract-tests`, un hook de session qui installe le SDK, des
gates CI de couverture, des hooks git. Cette anthologie **ne crée pas** un harness :
elle **nomme, explique et cartographie** celui qui existe déjà, pour qu'il reste
enseignable, auditable et améliorable.

C'est un document méta : il ne parle pas du *produit* (ça, c'est
[`docs/product-brief.md`](../product-brief.md)) ni des *règles de code* (ça, c'est
[`../../CLAUDE.md`](../../CLAUDE.md)). Il parle de la **machine à produire du code**
que forment ces fichiers ensemble.

---

## Les douze thèses

Chacune est un principe de *harness engineering*, décliné sur le harness concret de
FamilyOs avec des renvois `fichier:ligne` vérifiables. Douze thèses, plus une
treizième — `whole-job` — qui les emboîte en une seule boucle.

| # | Thèse | En une ligne | Ancrage principal |
|---|-------|--------------|-------------------|
| 01 | [authority](theses/01-authority/README.md) | qui l'agent écoute, et quand | `CLAUDE.md`, `.claude/settings.json` |
| 02 | [continuous-maintenance](theses/02-continuous-maintenance/README.md) | garder le repo enseignable dans le temps | `.claude/skills/`, *Technical Debt Policy* |
| 03 | [domain-modeling](theses/03-domain-modeling/README.md) | les exigences non-fonctionnelles dans le code | *Domain Layer Rules*, tests d'architecture |
| 04 | [durable-systems](theses/04-durable-systems/README.md) | une cohérence qui survit aux sessions | `.editorconfig`, `Directory.*.props`, conventions |
| 05 | [effectiveness](theses/05-effectiveness/README.md) | le résultat plutôt que la cérémonie | `Result<T>`, YAGNI de socle, *quality bar* |
| 06 | [feedback](theses/06-feedback/README.md) | les corrections deviennent du contexte | *Technical Debt Policy*, `docs/audits/` |
| 07 | [fixed-worker](theses/07-fixed-worker/README.md) | modèle constant, l'environnement s'adapte | `.claude/hooks/session-start.sh` |
| 08 | [just-in-time-context](theses/08-just-in-time-context/README.md) | retrouver l'intention à la demande | `docs/`, skills à divulgation progressive |
| 09 | [last-mile-deployment](theses/09-last-mile-deployment/README.md) | autorité + preuve au dernier kilomètre | CI, `pre-push`, PR-title-lint |
| 10 | [lineage](theses/10-lineage/README.md) | des trajectoires qui s'accumulent | *Outbox*, journal append-only, Conventional Commits |
| 11 | [proof](theses/11-proof/README.md) | comment l'agent montre son travail | TDD, couverture ≥ 90 %, mutation, NetArchTest |
| 12 | [tool-legibility](theses/12-tool-legibility/README.md) | de vrais systèmes qu'un agent peut piloter | `.claude/commands/`, `scripts/`, skills |
| — | [whole-job](theses/whole-job/README.md) | l'enveloppe du cycle de vie complet | la boucle intention → preuve → merge → historique |

---

## Comment naviguer

- **Tu découvres le repo ?** Lis les thèses dans l'ordre du tableau, puis
  [`whole-job`](theses/whole-job/README.md) pour voir comment elles s'enchaînent
  sur un vrai changement.
- **Tu veux la carte fichier-par-fichier ?** Va dans
  [`ARCHITECTURE.md`](ARCHITECTURE.md) : chaque brique du harness y est reliée à la
  thèse qu'elle sert.
- **Tu veux *agir* sur le harness ?** Les procédures exécutables sont dans
  [`playbooks/`](playbooks/) :
  - [`improve-harness.md`](playbooks/improve-harness.md) — ajouter une règle, un
    skill ou un gate proprement.
  - [`repository-review.md`](playbooks/repository-review.md) — auditer le repo
    contre les douze thèses (agent-readiness).
- **Tu es un agent (Claude Code ou autre) ?** Ton contrat d'entrée est
  [`../../AGENTS.md`](../../AGENTS.md) à la racine, qui délègue l'autorité à
  `CLAUDE.md`.

---

## Origine & crédit

Le vocabulaire des *douze thèses* et le format d'anthologie viennent du projet
**[`lopopolo/harness-engineering`](https://github.com/lopopolo/harness-engineering)**
de Ryan Lopopolo. Ce dossier n'en reproduit pas les textes : il **applique** ce
cadre au harness spécifique de FamilyOs. Les principes sont empruntés ; les
exemples, les renvois de code et les décisions sont ceux de ce repo.

Le cadre est une grille de lecture, pas une loi. En cas de conflit entre une thèse
et [`CLAUDE.md`](../../CLAUDE.md), **`CLAUDE.md` gagne** — voir la thèse
[`authority`](theses/01-authority/README.md).
