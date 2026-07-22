# 11. proof — comment l'agent montre son travail

> Un agent n'affirme pas que son code est correct : il le **prouve**. La preuve est
> exécutable, mesurable, et produite avant d'être crue — des tests, une couverture,
> un score de mutation, des règles d'architecture qui passent.

## La thèse

« Ça marche » n'est pas une preuve — c'est une opinion. Un agent qui livre doit
laisser derrière lui de quoi *vérifier* sans le croire sur parole : un test rouge qui
passe au vert, un chiffre de couverture, un mutant tué. La preuve est le produit
autant que le code. Et elle vient **d'abord** : le test précède l'implémentation, ce
qui garantit que la preuve teste bien un comportement, pas l'implémentation qu'on
vient d'écrire.

## Dans FamilyOs

**La preuve précède le code : TDD strict.**
[`/tdd`](../../../../.claude/commands/tdd.md) est une machine à états — RED (le test
échoue *comportementalement*, pas « classe introuvable ») → GREEN → CLEAN. Règles
d'application : « NEVER write production code before the test » ; « Test must fail
behaviorally ». La commande route même le type de test (unit / e2e / integration)
et applique les skills adéquats.

**La preuve est sociable et parle métier.** *Testing Rules* : vrais objets de
domaine, fakes écrits à la main (« NO mocking frameworks »), tests à travers les use
cases, nommage `Should_[Outcome]_When_[Condition]`, assertions sur **snapshots** et
non sur les propriétés internes. On prouve le comportement observable, pas la
plomberie.

**La preuve est chiffrée, et le seuil est non-négociable.** *Quality Bar* : chaque
BC (Domain *et* Application) doit atteindre **≥ 90 % de couverture** et **90–95 % de
mutation** ([`stryker-config.json`](../../../../stryker-config.json),
[`coverlet.runsettings`](../../../../coverlet.runsettings)). Les seuls survivants
tolérés sont les mutants prouvablement **équivalents**, « justifiable en une phrase ».
La preuve a une barre, pas une impression.

**La preuve couvre l'architecture elle-même.** Les tests NetArchTest
(`tests/FamilyOs.ArchitectureTest/`, cible) rendent les règles de couche et de
convention *exécutables* : la direction des dépendances, les primary constructors, le
`sealed`, les IDs typés — vérifiés, pas espérés.

**La preuve est exigée à la livraison.** La CI ([`ci.yml`](../../../../.github/workflows/ci.yml))
+ [`diff-coverage`](../../../../.github/actions/diff-coverage/action.yml) refusent une
PR dont les lignes modifiées passent sous 90 % — voir
[`last-mile-deployment`](../09-last-mile-deployment/README.md).

Et [`/extract-tests`](../../../../.claude/commands/extract-tests.md) génère la preuve
*à l'avance* : une spec de tests dérivée d'un doc fonctionnel, qui sert de plan TDD.

## Signaux qu'on la viole

- Du code de production écrit avant son test.
- Un test qui échoue par « classe/méthode introuvable » présenté comme un RED
  valide.
- Un mock d'un framework (Moq, NSubstitute) au lieu d'un fake écrit à la main.
- Une assertion sur une propriété interne plutôt que sur un snapshot.
- Un BC clos sous la barre « parce que c'était long ».
- Un survivant de mutation non justifié.

## Ancré dans

| Fichier | Ce qu'il apporte |
|---|---|
| [`.claude/commands/tdd.md`](../../../../.claude/commands/tdd.md) · [`extract-tests.md`](../../../../.claude/commands/extract-tests.md) | La preuve d'abord (RED→GREEN) et la spec de tests. |
| [`CLAUDE.md`](../../../../CLAUDE.md) → *Testing Rules*, *Quality Bar* | Sociable, sans mock, snapshot, barre chiffrée. |
| [`stryker-config.json`](../../../../stryker-config.json) · [`coverlet.runsettings`](../../../../coverlet.runsettings) | Mutation + couverture. |
| `tests/FamilyOs.ArchitectureTest/` (cible) | Les règles d'architecture exécutables. |

## Voir aussi

- [`domain-modeling`](../03-domain-modeling/README.md) — ce que les tests
  d'architecture vérifient.
- [`effectiveness`](../05-effectiveness/README.md) — la preuve mesurée plutôt que la
  cérémonie.
- [`last-mile-deployment`](../09-last-mile-deployment/README.md) — la preuve exigée
  au gate CI.
