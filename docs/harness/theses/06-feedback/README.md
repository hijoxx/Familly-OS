# 06. feedback — les corrections deviennent du contexte

> Quand quelque chose est corrigé — un bug, une hypothèse fausse, un rappel de
> l'utilisateur — la correction doit devenir du contexte durable (une règle, un
> skill, un test, une raison documentée), pas s'évaporer à la fin de la session.
> Sinon la même erreur revient à chaque session.

## La thèse

Un agent sans mémoire répète ses erreurs — à moins que la correction ne soit écrite
*quelque part que la prochaine session lira*. Le feedback n'a de valeur que
capitalisé : une correction verbale qui ne devient pas un artefact du repo est perdue.
Le harness transforme donc chaque correction en contexte : au bon endroit (là où
l'erreur se produit), sous une forme que le mécanisme d'autorité fera respecter.

## Dans FamilyOs

**Une correction est liquidée ou tracée — jamais oubliée.** La *Technical Debt
Policy* (`CLAUDE.md`) ne laisse pas de troisième option : un finding est traité dans
la session, **ou** « explicitement repoussé avec une raison concrète documentée dans
le message de l'utilisateur ». Et surtout : « Pas de `// TODO: refactor later`. »
Une correction reportée sans raison écrite est interdite.

**L'exception se documente à l'endroit exact où elle vit.** Le marqueur
`// non-primary: <raison>` (voir [`durable-systems`](../04-durable-systems/README.md))
est du feedback capturé au point de dérogation : le constructeur qui ne peut pas être
un primary constructor porte, sur la ligne au-dessus, *pourquoi* — et le test
d'architecture le reconnaît. La correction devient contexte lisible par la machine.

**Le domaine lui-même est fait de feedback append-only.** Le journal d'événements
(voir [`lineage`](../10-lineage/README.md)) matérialise le principe produit : « en
cas de doute, chacun consulte l'historique et compare »
([`docs/product-brief.md`](../../../product-brief.md)). Un ajustement de créneau est un
**événement**, pas un écrasement : la correction *est* l'enregistrement.

**Les leçons d'infra deviennent du setup documenté.**
[`.claude/hooks/README.md`](../../../../.claude/hooks/README.md) fige une correction
apprise à la dure : l'allowlist réseau exacte sans laquelle le hook « exits with 403
Unable to download …latest.version ». La prochaine session n'a pas à re-découvrir la
panne.

**Les skills citent les échecs passés.** Les audits s'accumulent dans `docs/audits/`
(« use it as a worked example »), et des skills encodent des corrections nommées —
p. ex. les *failure modes* d'un audit passé cristallisés en règles dures. Le skill
[`technical-debt-audit`](../../../../.claude/skills/technical-debt-audit/) *est* la
boucle de feedback outillée.

## Signaux qu'on la viole

- La même erreur commise deux fois dans deux sessions différentes.
- Une correction donnée à l'oral par l'utilisateur, jamais transcrite en
  règle/skill/test.
- Un `// TODO: refactor later` (du feedback qui s'évapore).
- Une dérogation à une règle sans raison documentée à côté.
- Un état écrasé au lieu d'un événement ajouté (la correction efface l'historique).

## Ancré dans

| Fichier | Ce qu'il apporte |
|---|---|
| [`CLAUDE.md`](../../../../CLAUDE.md) → *Technical Debt Policy* | Correction = traitée ou tracée, jamais un TODO. |
| [`.claude/hooks/README.md`](../../../../.claude/hooks/README.md) | Une panne devenue setup documenté. |
| [`.claude/skills/technical-debt-audit/`](../../../../.claude/skills/technical-debt-audit/) | La boucle de feedback outillée (`docs/audits/`). |

## Voir aussi

- [`continuous-maintenance`](../02-continuous-maintenance/README.md) — le feedback
  cristallisé en unité de savoir maintenue.
- [`lineage`](../10-lineage/README.md) — le journal append-only où les corrections
  s'inscrivent.
- [`fixed-worker`](../07-fixed-worker/README.md) — l'environnement qui absorbe les
  leçons d'infra.
