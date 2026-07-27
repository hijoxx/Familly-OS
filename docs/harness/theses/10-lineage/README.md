# 10. lineage — des trajectoires qui s'accumulent

> L'histoire de comment le système est arrivé à son état actuel est préservée et
> s'accumule — des trajectoires, pas des instantanés. On peut toujours reconstruire
> le chemin. Append-only, jamais d'écrasement.

## La thèse

Un état sans son histoire est indéfendable : quand deux personnes ne sont pas
d'accord sur « ce qui a été fait », c'est la **trajectoire** qui tranche, pas la
photo finale. Un harness qui prend l'IA au sérieux traite l'historique comme un
actif : chaque changement s'ajoute au journal, aucun n'écrase le précédent. Ça donne
l'auditabilité, la reconstruction, et la possibilité de comparer deux compréhensions
du même fait.

## Dans FamilyOs

**Le domaine est append-only par construction.** C'est un invariant de plateforme
(`CLAUDE.md` → *Core Domain Model* et *Outbox Pattern*) :

> « Toute modification est un **événement métier** (journal append-only via
> l'outbox), jamais un état écrasable. […] every adjustment to a `TimeSlot`, `Task`,
> or `Engagement` is an event (who, what, when), never an overwritable state. »

Un ajustement de créneau ne *remplace* pas l'ancien : il s'ajoute. Le
`MonthlyStatement` est « recalculable » — la trajectoire d'événements reconstruit
l'état. Le skill [`outbox-pattern`](../../../../.claude/skills/outbox-pattern/) en
fixe les règles dures.

**L'histoire ne peut être retirée à personne.** Les *faits co-détenus* (voir
[`docs/product-brief.md` §5.5](../../../product-brief.md)) : « chaque partie conserve un
accès en lecture permanent à sa propre histoire, même après la fin du rattachement.
[…] aucune ne peut retirer à l'autre sa propre histoire. » La lignée est un droit,
pas une politesse.

**L'historique de code est une trajectoire lisible.** Conventional Commits
(commitlint en local via [`commitlint.config.mjs`](../../../../commitlint.config.mjs),
gate CI via [`pr-title-lint.yml`](../../../../.github/workflows/pr-title-lint.yml)) +
squash-merge : chaque merge devient **une** étape signifiante dans l'histoire, pas
un fouillis de commits « wip ». Le titre de PR — donc le message permanent — est
validé au dernier kilomètre.

**Les audits s'empilent en série temporelle.** Le skill `technical-debt-audit` écrit
dans `docs/audits/YYYY-MM-…md` : chaque snapshot daté construit une trajectoire de la
santé du repo, et sert de « worked example » au suivant.

## Signaux qu'on la viole

- Un état écrasé au lieu d'un événement ajouté (l'ajustement efface l'original).
- Une valeur dont on ne peut pas reconstruire *comment* elle a été atteinte.
- Un `git push --force` qui réécrit une trajectoire partagée.
- Une migration nommée `Fix*` / `Temp* `/ `Hotfix*` qui masque le chemin (le skill
  `technical-debt-audit` la signale comme smell).
- Des commits hors Conventional Commits qui rendent l'histoire illisible.

## Ancré dans

| Fichier | Ce qu'il apporte |
|---|---|
| [`CLAUDE.md`](../../../../CLAUDE.md) → *Outbox Pattern*, *Core Domain Model* | Le journal append-only du domaine. |
| [`docs/product-brief.md`](../../../product-brief.md) → §5.5, §7 | Les faits co-détenus, l'histoire inaliénable. |
| [`.claude/skills/outbox-pattern/`](../../../../.claude/skills/outbox-pattern/) | Les règles dures du journal. |
| [`commitlint.config.mjs`](../../../../commitlint.config.mjs) · [`pr-title-lint.yml`](../../../../.github/workflows/pr-title-lint.yml) | La trajectoire de commits lisible. |

## Voir aussi

- [`feedback`](../06-feedback/README.md) — les corrections qui s'inscrivent dans le
  journal.
- [`last-mile-deployment`](../09-last-mile-deployment/README.md) — le titre de PR
  validé qui entre dans l'histoire.
- [`proof`](../11-proof/README.md) — l'historique comme preuve consultable.
