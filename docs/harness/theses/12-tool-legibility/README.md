# 12. tool-legibility — de vrais systèmes qu'un agent peut piloter

> Les outils que l'agent manipule doivent être **lisibles** : il comprend ce qu'un
> outil fait, quand l'employer et ce qu'il va produire. Alors il pilote de vrais
> systèmes, pas des jouets. Et cette lisibilité se prolonge jusqu'à l'humain.

## La thèse

Un agent ne peut opérer un système que s'il le *lit* : un outil opaque, aux effets
imprévisibles, est un outil qu'il faut éviter — donc du travail non fait. La
lisibilité, c'est : chaque outil est nommé, documenté, découvrable, et son
comportement est déclaré (ce qu'il fait, ses options, ses garde-fous). Un harness
lisible transforme des scripts et des commandes en surface pilotable. Et le même
principe vaut pour l'utilisateur final : ce que le système montre doit être lisible
par un humain, pas des identifiants bruts.

## Dans FamilyOs

**Les commandes déclarent leur contrat.**
[`/tdd`](../../../../.claude/commands/tdd.md) porte un frontmatter explicite —
`enforcement_level: STRICT`, `workflow_type: STATE_MACHINE`, `user_gates`,
`autonomous_phases` — puis décrit ses trois états, ses règles d'enforcement, sa
détection de type de test. L'agent sait exactement ce que la commande va faire, et
où elle s'arrête. [`/extract-tests`](../../../../.claude/commands/extract-tests.md)
déclare son INPUT, son GOAL, sa méthodologie et son format de sortie.

**Les skills sont une surface d'outils auto-descriptive.** Les 25 skills sous
[`.claude/skills/`](../../../../.claude/skills/) portent chacun une `description` qui
dit *quand* les déclencher — ils sont découvrables et sélectionnables, pas cachés.

**Les scripts sont documentés et prévisibles.**
[`scripts/pre-pr-check.ps1`](../../../../scripts/pre-pr-check.ps1) ouvre sur un bloc
`.SYNOPSIS` / `.DESCRIPTION` / `.PARAMETER` / `.EXAMPLE`, expose des interrupteurs
(`-SkipEncoding` / `-SkipEol` / `-SkipSonar`) et des overrides par variable
d'environnement, et documente son extensibilité (`$BcMap` : « Add entries here as new
BCs get SonarCloud projects »). On peut le lancer et prédire ce qu'il fait.

**Les hooks sont des commandes lisibles.**
[`.claude/settings.json`](../../../../.claude/settings.json) attache des commandes
nommées à des événements (`SessionStart`, `PreToolUse`), avec une
`permissionDecisionReason` qui explique *pourquoi* — « Defaulting PR to draft… ».

**La lisibilité descend jusqu'à l'utilisateur.** *Frontend / UI Rules* : « NEVER
display a raw identifier to the user. » Un GUID, un entier d'enum (`TimeSlotStatus`)
ne s'affichent jamais — ils sont résolus en **nom localisé** via l'i18n, avec un
fallback (« Personne inconnue »). Le système est rendu lisible aux deux bouts : à
l'agent qui le pilote, et à l'humain qui le regarde.

## Signaux qu'on la viole

- Un outil sans contrat documenté : l'agent doit deviner ce qu'il fait.
- Un script aux flags cryptiques, sans bloc d'aide.
- Un skill dont la `description` ne dit pas *quand* l'employer.
- Un GUID ou un entier d'enum affiché tel quel dans l'UI.
- Une étape « magique » que l'agent ne peut pas expliquer avant de la lancer.

## Ancré dans

| Fichier | Ce qu'il apporte |
|---|---|
| [`.claude/commands/tdd.md`](../../../../.claude/commands/tdd.md) · [`extract-tests.md`](../../../../.claude/commands/extract-tests.md) | Des commandes à contrat déclaré. |
| [`.claude/skills/`](../../../../.claude/skills/) | Une surface d'outils auto-descriptive. |
| [`scripts/pre-pr-check.ps1`](../../../../scripts/pre-pr-check.ps1) · [`install-hooks.ps1`](../../../../scripts/install-hooks.ps1) | Des scripts documentés et prévisibles. |
| [`CLAUDE.md`](../../../../CLAUDE.md) → *Frontend / UI Rules* | La lisibilité jusqu'à l'utilisateur (jamais d'ID brut). |

## Voir aussi

- [`just-in-time-context`](../08-just-in-time-context/README.md) — la divulgation qui
  rend l'usage d'un outil récupérable au besoin.
- [`fixed-worker`](../07-fixed-worker/README.md) — l'environnement qui met ces outils
  à disposition.
- [`proof`](../11-proof/README.md) — les commandes de test comme outils pilotables.
