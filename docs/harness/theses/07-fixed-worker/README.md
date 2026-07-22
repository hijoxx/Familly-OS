# 07. fixed-worker — modèle constant, l'environnement s'adapte

> On ne réentraîne pas le modèle et on ne le remplace pas pour l'adapter au repo. On
> façonne l'**environnement** pour que le worker fixe (le modèle) se comporte de
> façon fiable. Le modèle est la constante ; l'environnement est la variable qu'on
> ingénierie.

## La thèse

Le levier n'est pas le modèle — c'est ce qui l'entoure. Le même agent, lancé deux
fois, doit trouver deux fois le même environnement : mêmes outils installés, mêmes
variables, même infra joignable. Si les résultats varient, c'est l'environnement
qu'on corrige, pas le worker qu'on remplace. Un environnement **déterministe,
idempotent et reproductible** est la condition pour qu'un modèle constant produise
un résultat constant.

## Dans FamilyOs

**L'environnement se reconstruit tout seul, à l'identique.**
[`.claude/hooks/session-start.sh`](../../../../.claude/hooks/session-start.sh)
installe le SDK .NET 10 sur chaque container de session distante — sans intervention,
et sans jamais se contredire d'une fois sur l'autre :

- **Idempotent** : si `dotnet` est déjà sur le `PATH`, ou déjà installé dans
  `~/.dotnet`, il persiste l'env et sort. Re-lancer ne casse rien.
- **Épinglé** : l'installateur est fixé à un **commit précis + SHA-256** optionnel
  (« to avoid running tampered upstream content »). Le worker ne récupère pas un
  environnement différent à chaque fois.
- **Ciblé** : garde `CLAUDE_CODE_REMOTE != "true"` → ne s'exécute que là où c'est
  utile ; persiste `DOTNET_ROOT`/`PATH` via `CLAUDE_ENV_FILE`.

**Le contrat de l'environnement est écrit.**
[`.claude/hooks/README.md`](../../../../.claude/hooks/README.md) liste l'allowlist
réseau que l'environnement *doit* fournir (`raw.githubusercontent.com`,
`builds.dotnet.microsoft.com`, `aka.ms`, …). Ce n'est pas le worker qui s'adapte au
réseau : c'est le réseau (l'environnement) qu'on configure pour le worker.

**L'infra locale est reproductible.**
[`docker-compose.local.yml`](../../../../docker-compose.local.yml) monte Postgres,
RabbitMQ, pgAdmin et Seq d'une commande ; [`.env.example`](../../../../.env.example)
fixe le contrat des variables. Une session locale et une session distante voient le
même monde.

**Les changements d'environnement sont tracés, pas subis.** Le commentaire du hook
est explicite : « Bump these together via the existing dependency-update workflow. »
La version du SDK, le SHA de l'installateur : on les fait évoluer volontairement, via
un flux contrôlé — c'est l'environnement qui change, jamais le worker en douce.

## Signaux qu'on la viole

- Une étape qui ne marche que « si tu penses à installer X à la main ».
- Un setup non idempotent qui casse si on le relance.
- Un installateur non épinglé (le worker reçoit un environnement différent à chaque
  run).
- Une hypothèse d'environnement enfouie dans le code applicatif au lieu de la couche
  d'environnement (hook, compose, `.env`).

## Ancré dans

| Fichier | Ce qu'il apporte |
|---|---|
| [`.claude/hooks/session-start.sh`](../../../../.claude/hooks/session-start.sh) | Installe le SDK : idempotent, épinglé, ciblé. |
| [`.claude/hooks/README.md`](../../../../.claude/hooks/README.md) | Le contrat réseau de l'environnement. |
| [`docker-compose.local.yml`](../../../../docker-compose.local.yml) · [`.env.example`](../../../../.env.example) | Infra locale reproductible. |
| [`.claude/settings.json`](../../../../.claude/settings.json) → `SessionStart` | Câble le hook à chaque session. |

## Voir aussi

- [`feedback`](../06-feedback/README.md) — les leçons d'infra qui deviennent du setup
  documenté.
- [`durable-systems`](../04-durable-systems/README.md) — la cohérence côté code, dont
  l'environnement stable est le pendant côté machine.
- [`tool-legibility`](../12-tool-legibility/README.md) — les outils que cet
  environnement rend disponibles.
