# 02. continuous-maintenance — garder le repo enseignable dans le temps

> Un harness se dégrade s'il n'est pas entretenu. Le savoir doit être capturé en
> unités réutilisables et découvrables, et la dette doit être liquidée en continu —
> sinon le repo devient illisible pour la prochaine session.

## La thèse

« Enseignable » (*teachable*) veut dire : un agent qui arrive frais, sans mémoire de
la session d'avant, peut apprendre ce qu'il faut au moment où il en a besoin, et
produire du travail cohérent. Ça ne tient pas tout seul. La connaissance se fige en
unités nommées ; les docs sont recalées sur le code ; la dette est traitée avant
qu'elle ne rende une zone du repo opaque. La maintenance n'est pas une corvée
séparée du travail — c'est une condition pour que le harness continue de fonctionner.

## Dans FamilyOs

**La connaissance est cristallisée en 25 skills.** Chaque skill sous
[`.claude/skills/`](../../../../.claude/skills/) est une unité : un `SKILL.md` avec
une `description` qui contrôle *quand* il se déclenche, et des `references/` qui ne
se chargent qu'au besoin. Des audits (`technical-debt-audit`, `tell-dont-ask-audit`,
`database-performance-audit`, `accessibility-audit`), des patterns
(`outbox-pattern`, `secondary-adapter-pattern`), tout un design system. C'est de la
maintenance préventive : la prochaine session n'a pas à ré-inférer ces règles.

**La dette est liquidée dans la session, pas reportée.** La *Technical Debt Policy*
de `CLAUDE.md` est explicite :

> « On ne laisse jamais de dette technique non traitée à la fin d'une session. […]
> Pas de "noté pour plus tard". […] Une refonte non finie est une régression, pas
> une étape. »

Corollaire : pas de « remaining debt » dans les récaps. Si on ne peut pas finir, on
découpe en plusieurs PRs, chacune à scope clos.

**Les audits gardent le repo légible.** Le skill
[`technical-debt-audit`](../../../../.claude/skills/technical-debt-audit/) produit à
la demande un snapshot dans `docs/audits/YYYY-MM-…md` : score composite, top 10
actionnable, plan de remédiation. C'est l'outil qui empêche la dérive silencieuse.

## Signaux qu'on la viole

- Un skill dont la `description` ne correspond plus à la réalité du repo.
- Des docs qui divergent du code (une règle dans `CLAUDE.md` qu'aucun test
  n'enforce, un exemple qui ne compile plus).
- « Dette restante » listée en fin de session au lieu d'être traitée ou explicitement
  repoussée avec raison.
- Un skill qui parle du domaine d'**un autre projet** — voir ci-dessous.

### Dette du harness lui-même (finding réel, liquidé)

La maintenance s'applique **au harness aussi** — et cette anthologie en a fait la
démonstration. La bibliothèque de skills avait été portée quasi telle quelle depuis
un autre projet (« Wow », plus un cluster marketing d'une plateforme musicale) : noms
de projet, chemins fantômes (`WowPve.E2E.Tests`, `@wow/i18n`), services externes
gaming (Warcraft Logs, Blizzard), exemples travaillés dans un domaine « Coaching », et
une fausse historique d'audit (« mai 2026 »). L'audit
[`docs/audits/2026-07-agent-readiness.md`](../../../audits/2026-07-agent-readiness.md)
l'a chiffré (finding **F1**), puis le playbook
[`improve-harness.md`](../../playbooks/improve-harness.md) (recette D) l'a liquidé :
les skills backend/infra ont été **re-ancrés** sur FamilyOs (BC `Identity`, `Circles`,
`Scheduling`, `Engagements` ; `@familyos/i18n` ; domaine `TimeSlot` / `Engagement` /
`MonthlyStatement`), et le cluster marketing/SEO — sans surface dans un OS privé — a
été **retiré**. C'est la boucle [`feedback`](../06-feedback/README.md) qui se referme :
une dette trouvée par un audit, traitée dans la foulée, pas « notée pour plus tard ».

## Ancré dans

| Fichier | Ce qu'il apporte |
|---|---|
| [`.claude/skills/`](../../../../.claude/skills/) | 25 unités de savoir réutilisables et découvrables. |
| [`CLAUDE.md`](../../../../CLAUDE.md) → *Technical Debt Policy* | La règle « pas de dette non traitée ». |
| [`.claude/skills/technical-debt-audit/`](../../../../.claude/skills/technical-debt-audit/) | L'outil d'audit périodique. |

## Voir aussi

- [`feedback`](../06-feedback/README.md) — comment une correction *devient* une
  unité de savoir maintenue.
- [`just-in-time-context`](../08-just-in-time-context/README.md) — la divulgation
  progressive qui rend les skills chargeables au bon moment.
- [`repository-review.md`](../../playbooks/repository-review.md) — l'audit
  agent-readiness qui mesure cette thèse.
