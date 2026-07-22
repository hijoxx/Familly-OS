# whole-job — l'enveloppe du cycle de vie complet

> Les douze thèses ne sont pas un menu où l'on pioche. Elles s'emboîtent en **une
> seule boucle** qui enveloppe la vie entière d'un changement, de l'intention à la
> mémoire. `whole-job`, c'est faire **tout** le travail — pas un fragment.

## La thèse

Un agent utile ne rend pas un demi-travail. Il ne s'arrête pas au code qui compile en
laissant les tests, la preuve, les gates et l'historique « pour plus tard ». Les onze
autres thèses décrivent des facettes ; `whole-job` est la contrainte qui les relie :
la même main tient le changement du début à la fin. Dans FamilyOs, cette exigence est
déjà écrite noir sur blanc — la *Technical Debt Policy* : « Une refonte non finie est
une régression, pas une étape. » `whole-job`, c'est cette phrase élevée au rang de
principe de harness.

## La boucle, sur un vrai changement

Prenons un changement du socle v0 : **« projeter un `TimeSlot` dans l'agenda scopé
d'une personne »** (module 2). Voici le cycle complet et la thèse qui gouverne chaque
étape.

| # | Étape | Ce qui se passe | Thèse |
|---|---|---|---|
| 1 | **Intention** | Retrouver le *pourquoi* : la projection scopée dans [`product-brief.md`](../../../product-brief.md) §4-5, le mapping BC dans [`architecture.md`](../../../architecture.md). `CLAUDE.md` fait loi. | [08](../08-just-in-time-context/README.md) · [01](../01-authority/README.md) |
| 2 | **Modèle** | Poser la forme : `TimeSlot`, résolution `(ressource × lien)`, dépendances `Domain → SharedKernel`, IDs typés, `Result<T>`. | [03](../03-domain-modeling/README.md) |
| 3 | **Environnement** | Le SDK est déjà là (`session-start.sh`), l'infra locale tourne (`docker-compose.local.yml`). Rien à installer à la main. | [07](../07-fixed-worker/README.md) |
| 4 | **Preuve d'abord** | `/tdd unit: projeter un créneau dans l'agenda scopé` → un test RED *comportemental*, à travers le use case, fake écrit à la main. | [11](../11-proof/README.md) |
| 5 | **Vert, sans détour** | Implémentation minimale et propre : `Result<T>`, aucun moteur de projection générique anticipé (YAGNI de socle). | [05](../05-effectiveness/README.md) |
| 6 | **Cohérence** | `ProjectTimeSlotUseCase`, primary constructor, collection expressions — imposés au build. Ça ressemble au reste du repo. | [04](../04-durable-systems/README.md) |
| 7 | **Outils** | Piloter le système avec des outils lisibles : les commandes, `pre-pr-check.ps1`, `dotnet test`. | [12](../12-tool-legibility/README.md) |
| 8 | **Dernier kilomètre** | `pre-push` (encodage/EOL/Sonar), CI + `diff-coverage` ≥ 90 %, `pr-title-lint` non-contournable, PR en draft. | [09](../09-last-mile-deployment/README.md) |
| 9 | **Historique** | La projection émet un événement métier (outbox, append-only) ; squash-merge → un commit Conventional lisible. | [10](../10-lineage/README.md) |
| 10 | **Feedback** | Toute correction reçue devient une règle / un skill / un test ; la dette est liquidée dans la session, pas notée. | [06](../06-feedback/README.md) |
| 11 | **Maintenance** | Le savoir produit reste enseignable : skill à jour, audit si nécessaire, carte du harness rafraîchie. | [02](../02-continuous-maintenance/README.md) |

Puis la boucle recommence — l'étape 10-11 nourrit l'intention (étape 1) du changement
suivant.

## Ce que `whole-job` interdit

- **Livrer le code sans la preuve.** Un GREEN sans test, c'est l'étape 4 sautée.
- **Laisser une trainée de TODO.** « Pas de "remaining debt" dans les récap de
  session » — l'étape 10 fait partie du travail, pas d'un suivi ultérieur.
- **S'arrêter au build vert.** Le dernier kilomètre (étape 8) et l'historique (étape
  9) sont dans le périmètre, toujours.
- **Uniformiser à moitié.** « Si on commence à uniformiser un pattern, on le finit
  sur la totalité du périmètre annoncé. » — cette anthologie s'y plie : les douze
  thèses sont écrites, pas trois.

## Ancré dans

| Fichier | Ce qu'il apporte |
|---|---|
| [`CLAUDE.md`](../../../../CLAUDE.md) → *Technical Debt Policy*, *Quality Bar* | « Une refonte non finie est une régression. » |
| [`docs/harness/ARCHITECTURE.md`](../../ARCHITECTURE.md) | Les quatre couches que la boucle traverse. |
| Les douze thèses | Chacune une facette de la même boucle. |

## Voir aussi

- [`README.md`](../../README.md) — la table des douze thèses.
- [`playbooks/improve-harness.md`](../../playbooks/improve-harness.md) — faire un tour
  complet de la boucle *sur le harness lui-même*.
- [`playbooks/repository-review.md`](../../playbooks/repository-review.md) — vérifier
  que le tour complet est bien fait.
