# 05. effectiveness — le résultat plutôt que la cérémonie

> Le harness optimise le logiciel qui marche et les résultats mesurables, pas le
> théâtre de procédure. Ce qui ne déplace pas le résultat est coupé. Le TDD est là
> parce qu'il produit un meilleur design et une preuve — pas comme rituel.

## La thèse

Beaucoup de « bonnes pratiques » sont de la cérémonie : du code défensif que
personne n'a demandé, une abstraction générique construite pour un seul appelant, un
workflow de validation qui rassure sans rien garantir. La cérémonie coûte et ne
livre pas. Un harness efficace mesure le **résultat** (le comportement, la couverture
réelle, le design qui tient) et refuse le geste qui n'y contribue pas.

## Dans FamilyOs

**Les erreurs sont des valeurs, pas des cérémonies.** `Result<T>` / `Result` avec
`TranslationKey` remplacent les exceptions pour toute règle métier (`CLAUDE.md` →
*Error Handling*). Une erreur métier est un résultat qu'on manipule, pas une pile
d'appels à rattraper. Les exceptions sont réservées aux bugs et pannes d'infra.

**Pas de code défensif spéculatif.** Les *Testing Rules* sont catégoriques :
« NEVER add defensive code unless a test demands it. » Le test justifie chaque ligne.
Le TDD n'est pas un rite : « Tests drive ALL design decisions. »

**Pas de moteur générique anticipé.** Le principe YAGNI de socle
([`docs/architecture.md`](../../../architecture.md)) : « le socle v0 implémente le
scoping et la projection *strictement nécessaires* aux modules 1-3 ; les abstractions
générales s'extraient quand les modules 4-6 arrivent, pas avant. » On ne construit
pas la machine avant d'avoir deux cas qui la réclament.

**La barre se mesure au résultat, pas à l'effort.** *Quality Bar* : « On ne raisonne
pas en budget. On ne clôt pas un BC "parce que c'est long". On le finit. » Le seuil
est un nombre (≥ 90 % couverture, 90–95 % mutation), pas une impression d'avoir
« bien travaillé ».

**Le produit lui-même incarne la thèse.** *Informel par design*
([`docs/product-brief.md`](../../../product-brief.md)) : pas de workflow de validation,
pas de scellement, pas de signature — « la transparence remplace la procédure ». Le
harness et le produit partagent la même préférence : résultat consultable plutôt que
cérémonie déclarative.

Même la CI refuse la cérémonie : le job build/test a une garde « any .NET project
yet? » qui **saute** l'étape en état bootstrap au lieu d'échouer pour la forme
([`ci.yml`](../../../../.github/workflows/ci.yml)).

## Signaux qu'on la viole

- Du code défensif (null-checks, try/catch) qu'aucun test n'exige.
- Une abstraction générique introduite pour un unique appelant.
- Un gate de validation ajouté là où la transparence (l'historique consultable)
  suffirait.
- « J'ai passé beaucoup de temps » invoqué à la place d'un score de couverture.
- Narrer trois options au lieu d'en choisir une et d'agir.

## Ancré dans

| Fichier | Ce qu'il apporte |
|---|---|
| [`CLAUDE.md`](../../../../CLAUDE.md) → *Error Handling*, *Testing Rules*, *Quality Bar* | `Result<T>`, « pas de défensif sans test », la barre au résultat. |
| [`docs/architecture.md`](../../../architecture.md) | Le YAGNI de socle. |
| [`docs/product-brief.md`](../../../product-brief.md) | *Informel par design* : transparence > procédure. |

## Voir aussi

- [`proof`](../11-proof/README.md) — le résultat *mesuré* (tests, mutation).
- [`authority`](../01-authority/README.md) — la barre non-négociable.
- [`whole-job`](../whole-job/README.md) — la boucle qui va du besoin au résultat sans
  détour.
