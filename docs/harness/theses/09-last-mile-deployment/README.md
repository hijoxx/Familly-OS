# 09. last-mile-deployment — autorité + preuve au dernier kilomètre

> Le moment le plus risqué, c'est le dernier kilomètre : quand le code quitte les
> mains de l'agent (push, PR, merge). L'autorité et la preuve doivent y être
> ré-affirmées **mécaniquement**, parce que c'est là qu'une erreur devient le
> problème de tout le monde. Des gates qu'on ne peut pas sauter.

## La thèse

Tout le soin apporté en amont ne vaut que s'il est vérifié à la sortie. Un agent
peut se tromper, une session peut être bâclée — le harness ne parie pas sur la bonne
foi au moment de livrer. Il met des **gates** au bord : certains rapides et locaux
(faillibles, pour le confort), au moins un **non-contournable** (autoritaire, pour la
garantie). La défense est en profondeur : ce qui passe le local est re-vérifié par le
central.

## Dans FamilyOs

**Garde locale, rapide.** [`.githooks/pre-push`](../../../../.githooks/pre-push)
lance [`scripts/pre-pr-check.ps1`](../../../../scripts/pre-pr-check.ps1) avant qu'un
octet ne parte : encodage (UTF-8 sans BOM), fins de ligne (LF), scan Sonar sur les
BC touchés. Contournable en urgence (`git push --no-verify`) — c'est assumé, parce
que ce n'est pas la dernière ligne de défense.

**Gate central, non-contournable.**
[`.github/workflows/pr-title-lint.yml`](../../../../.github/workflows/pr-title-lint.yml)
le dit mot pour mot :

> « Ce check Conventional Commits est le garde-fou **non-contournable** (un hook
> local peut être passé avec `--no-verify`, pas ce check CI). »

En stratégie squash-merge, le titre de la PR **devient** le message de commit
permanent — donc il est validé au dernier kilomètre, casse minuscule comprise
(`subjectPattern: ^(?![A-Z]).+$`).

**La preuve est exigée sur les lignes livrées.**
[`ci.yml`](../../../../.github/workflows/ci.yml) build + teste, puis l'action
[`diff-coverage`](../../../../.github/actions/diff-coverage/action.yml) fait échouer
la PR si la couverture des **lignes modifiées** tombe sous 90 %. On ne merge pas du
code non prouvé, même dans un repo par ailleurs bien couvert.

**L'autorité empêche le déclenchement accidentel.** La garde `PreToolUse` de
[`.claude/settings.json`](../../../../.claude/settings.json) force toute PR créée par
l'agent en `draft: true` — « to avoid triggering CI/CD; mark ready manually when
done ». Le dernier kilomètre reste sous contrôle humain : c'est une personne qui fait
passer la PR en *ready*.

## Signaux qu'on la viole

- Un merge avec une CI rouge.
- S'en remettre uniquement au hook local (contournable) pour garantir quelque chose.
- Une PR ouverte en *ready* par l'agent, déclenchant la CI/CD prématurément.
- Du code mergé dont les lignes ajoutées ne sont pas couvertes.

## Ancré dans

| Fichier | Ce qu'il apporte |
|---|---|
| [`.githooks/pre-push`](../../../../.githooks/pre-push) · [`scripts/pre-pr-check.ps1`](../../../../scripts/pre-pr-check.ps1) | Garde locale (encodage, EOL, Sonar). |
| [`.github/workflows/pr-title-lint.yml`](../../../../.github/workflows/pr-title-lint.yml) | Le gate Conventional Commits non-contournable. |
| [`ci.yml`](../../../../.github/workflows/ci.yml) · [`diff-coverage`](../../../../.github/actions/diff-coverage/action.yml) | Preuve exigée sur les lignes modifiées. |
| [`.claude/settings.json`](../../../../.claude/settings.json) → `PreToolUse` | PR en draft par défaut. |

## Voir aussi

- [`proof`](../11-proof/README.md) — la preuve que le gate de couverture vérifie.
- [`authority`](../01-authority/README.md) — l'autorité câblée qui garde le
  dernier kilomètre.
- [`lineage`](../10-lineage/README.md) — le titre de PR validé qui entre dans
  l'historique.
