# 01. authority — qui l'agent écoute, et quand

> Un agent a besoin d'une autorité **ordonnée** : une chaîne claire de ce qu'il
> obéit, et du moment où il rend la main à l'humain. Une autorité ambiguë produit
> de la dérive.

## La thèse

Sans hiérarchie explicite, un agent traite toutes ses sources d'instruction à plat :
ses défauts de modèle, une phrase dans un skill, un commentaire de code et une règle
d'architecture pèsent le même poids. C'est faux. Le harness doit dire, sans
ambiguïté, **qui l'emporte sur qui** — et, tout aussi important, **quand l'agent
doit s'arrêter et demander** plutôt que trancher seul.

## Dans FamilyOs

La chaîne d'autorité, du plus fort au plus faible :

1. **`CLAUDE.md`** — la loi suprême. Le harness charge ses instructions comme
   **prioritaires sur les comportements par défaut de l'agent**, et le fichier
   marque lui-même ses règles cœur « (Mandatory, non-negotiable) », « **NEVER** … »,
   « La qualité prime sur tout le reste ». Tout le reste s'y subordonne.
2. **Les gardes mécaniques** — ce qui est imposé par la machine, pas par la
   bonne volonté de l'agent : les hooks de [`.claude/settings.json`](../../../../.claude/settings.json),
   les erreurs de build du [`.editorconfig`](../../../../.editorconfig)
   (`EnforceCodeStyleInBuild`), les tests d'architecture. Un agent ne peut pas
   « oublier » une règle qui casse le build.
3. **Les skills** — expertise réutilisable. Ils *guident*, ils ne *priment pas* sur
   `CLAUDE.md`.
4. **Les commandes** (`/tdd`, `/extract-tests`) — des procédures, subordonnées aux
   règles.
5. **Les défauts du modèle** — en dernier, quand rien au-dessus ne s'applique.

L'autorité n'est pas qu'un texte : elle est **câblée**. La garde `PreToolUse` sur
`mcp__github__create_pull_request` réécrit l'entrée de l'outil pour forcer
`draft: true` — le harness qui *corrige* l'action de l'agent, mécaniquement :

```jsonc
// .claude/settings.json — le harness impose, l'agent n'a pas le choix
"PreToolUse": [{ "matcher": "mcp__github__create_pull_request",
  "hooks": [{ "type": "command", "command": "jq … + {draft:true} …" }] }]
```

### Quand rendre la main à l'humain

L'autorité inclut ses propres limites. `CLAUDE.md` désigne l'utilisateur comme
autorité sur **le scope**, pas sur les règles :

- La *Technical Debt Policy* autorise à repousser un finding **uniquement** s'il est
  « explicitement repoussé avec une raison concrète documentée dans le message de
  l'utilisateur ». Le report est une décision humaine, tracée.
- Les *non-négociables* (`Quality Bar (Mandatory, non-negotiable)`) ne se délèguent
  pas : « Le temps de calcul ou la longueur de la session ne sont jamais une raison
  pour livrer en dessous de ce seuil. » L'agent ne demande pas la permission de
  baisser la barre — il ne baisse pas la barre.

## Signaux qu'on la viole

- Un skill (ou un commentaire de code) est suivi *contre* une règle de `CLAUDE.md`.
- L'agent invente une règle absente de `CLAUDE.md` et l'applique comme si elle
  faisait autorité.
- Un gate est contourné (`git push --no-verify`, PR marquée ready à la main) sans
  raison documentée.
- L'agent demande à l'humain une décision que `CLAUDE.md` tranche déjà (p. ex.
  « est-ce que j'utilise un mock ? » — non, jamais).
- L'agent baisse la quality bar « parce que la session est longue ».

## Ancré dans

| Fichier | Ce qu'il apporte |
|---|---|
| [`CLAUDE.md`](../../../../CLAUDE.md) (règles *(Mandatory)* + *Quality Bar*, *Technical Debt Policy*) | La loi et ses non-négociables. |
| [`AGENTS.md`](../../../../AGENTS.md) | Le contrat cross-agent qui délègue à `CLAUDE.md`. |
| [`.claude/settings.json`](../../../../.claude/settings.json) | L'autorité câblée (hooks `SessionStart` + `PreToolUse`). |

## Voir aussi

- [`domain-modeling`](../03-domain-modeling/README.md) — le *contenu* des règles qui
  font autorité.
- [`last-mile-deployment`](../09-last-mile-deployment/README.md) — l'autorité
  ré-affirmée au moment de livrer.
- [`effectiveness`](../05-effectiveness/README.md) — pourquoi la barre ne se négocie
  pas.
