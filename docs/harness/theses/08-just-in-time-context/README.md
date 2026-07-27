# 08. just-in-time-context — retrouver l'intention à la demande

> L'agent peut retrouver l'intention derrière n'importe quelle décision au moment où
> il en a besoin — non pas en gardant tout en contexte, mais en sachant où regarder,
> avec un contexte structuré pour que la bonne pièce se charge au bon moment.

## La thèse

Le contexte d'un agent est fini et coûteux. Tout charger d'avance le noie ; ne rien
charger le laisse deviner. La bonne stratégie est la **divulgation progressive** :
un contexte organisé en couches, où chaque niveau pointe vers le suivant, de sorte
que l'agent descend chercher le détail *quand la tâche le réclame*, pas avant. Et
surtout : l'**intention** (le *pourquoi* d'une règle) doit rester récupérable, pas
seulement la règle.

## Dans FamilyOs

**Les docs sont en couches, chacune renvoyant à l'intention.** Le chemin de
récupération est explicite :

```
README.md              → « commence ici » : démarrage, stack, liens
  └─ docs/product-brief.md   → la vision, l'intention derrière chaque règle
       └─ docs/architecture.md → le pont vision → bounded contexts
            └─ CLAUDE.md        → les règles exécutables
```

`CLAUDE.md` referme la boucle vers l'intention : « La vision produit complète est
dans `docs/product-brief.md`. Le mapping vision → architecture est dans
`docs/architecture.md`. » Un agent qui tombe sur une règle peut remonter à *pourquoi*
elle existe.

**Les skills sont à divulgation progressive.** Un `SKILL.md` est un index ; le détail
vit dans `references/` et ne se charge qu'au besoin — p. ex.
`database-performance-audit/` a huit fichiers `references/` (indexing, types,
partitioning…) qu'on n'ouvre que pour l'axe concerné. La `description` du skill
contrôle *quand* il se déclenche. C'est du contexte JIT au niveau du savoir.

**Les commandes tirent le contexte selon la situation.**
[`/tdd`](../../../../.claude/commands/tdd.md) détecte le type de test et n'applique
que les skills utiles (table *Conditionally Applied* : `tdd-core-patterns` pour
l'unitaire, `tdd-e2e-patterns` pour l'E2E…). Le contexte se charge en fonction de la
tâche détectée, pas en bloc.

**L'intention de l'état actuel est notée.**
[`docs/architecture.md` → *État actuel du repo*](../../../architecture.md) explique
*pourquoi* le code des BC n'est pas encore là (« bootstrap config & règles »). Un
agent ne perd pas de temps à chercher un code qui n'existe pas encore par choix.

**Cette anthologie est elle-même un outil de contexte JIT** : la
[carte](../../ARCHITECTURE.md) permet de retrouver *pourquoi* un garde-fou du harness
existe, sans relire tout le repo.

## Signaux qu'on la viole

- Une règle sans *pourquoi* récupérable (l'intention est perdue).
- Deux sources de vérité sur le même sujet qui divergent avec le temps.
- Un skill qui déballe tout d'entrée au lieu d'indexer + `references/`.
- L'agent re-dérive un fait déjà documenté parce qu'il ne savait pas où chercher.

## Ancré dans

| Fichier | Ce qu'il apporte |
|---|---|
| [`README.md`](../../../../README.md) · [`docs/product-brief.md`](../../../product-brief.md) · [`docs/architecture.md`](../../../architecture.md) | Les couches de contexte, de l'entrée à l'intention. |
| `.claude/skills/*/references/` | Divulgation progressive du savoir. |
| [`.claude/commands/tdd.md`](../../../../.claude/commands/tdd.md) | Chargement conditionnel des skills. |
| [`ARCHITECTURE.md`](../../ARCHITECTURE.md) | La carte du harness lui-même. |

## Voir aussi

- [`continuous-maintenance`](../02-continuous-maintenance/README.md) — les unités de
  savoir qu'on charge à la demande.
- [`domain-modeling`](../03-domain-modeling/README.md) — l'intention du domaine, dans
  le brief et l'architecture.
- [`tool-legibility`](../12-tool-legibility/README.md) — des outils dont l'usage est,
  lui aussi, récupérable à la demande.
