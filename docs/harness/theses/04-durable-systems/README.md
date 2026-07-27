# 04. durable-systems — une cohérence qui survit aux sessions

> Deux sessions indépendantes, à des semaines d'écart, sans mémoire partagée,
> doivent produire du code qui semble écrit par une seule main. La cohérence
> s'obtient par des conventions imposées par la machine, pas en espérant que l'agent
> se souvienne.

## La thèse

La mémoire d'un agent s'arrête à la fin de la session. Si la cohérence du repo
dépend de ce qu'il *se rappelle*, elle dérive : chaque session réinvente un style,
un ncommage, une façon d'allouer une liste. La parade n'est pas la discipline —
c'est de rendre l'incohérence **impossible à committer**. Ce qui doit être uniforme
est soit imposé au build, soit décrit dans une table déterministe que n'importe
quelle session applique à l'identique.

## Dans FamilyOs

**Le style casse le build.** [`Directory.Build.props`](../../../../Directory.Build.props)
active `EnforceCodeStyleInBuild=true`, et [`.editorconfig`](../../../../.editorconfig)
élève `IDE0300–IDE0306` en **erreur** : une `.ToList()` là où une *collection
expression* `[..]` est attendue ne passe pas la compilation. La cohérence n'est pas
une revue, c'est un `dotnet build`.

**Le nommage est déterministe.** `CLAUDE.md` → *Naming Conventions* fixe une table :
`{Action}{Entity}UseCase`, `{Action}{Entity}Command`, `Get{Entity}Query`,
`I{Entity}Repository`, `EfCore{Entity}Repository`, `{Entity}{Action}Event`,
`{Entity}Entity`, `{Entity}Id`. Deux sessions nomment la même chose pareil parce
qu'il n'y a qu'un nom correct.

**Les constructeurs sont uniformes.** *Primary Constructors (Mandatory outside
Domain)* impose la syntaxe hors `*.Domain`, avec un test d'architecture
(`PrimaryConstructorConventionTests`) qui l'enforce et un **opt-out documenté** :
un `// non-primary: <raison>` sur la ligne au-dessus du constructeur, reconnu par le
test. La dérogation elle-même est cohérente.

**Une seule source de vérité par axe :**

- Versions NuGet → [`Directory.Packages.props`](../../../../Directory.Packages.props)
  (central package management ; les `.csproj` ne portent pas de numéro).
- Persistance → le *Snapshot Pattern* partout, pas un mapping ad hoc par agrégat.
- Octets → [`.gitattributes`](../../../../.gitattributes) + la vérif encodage/EOL du
  [`pre-push`](../../../../.githooks/pre-push) : UTF-8 sans BOM, LF only, sur tout le
  repo.

L'éthos est écrit dans le harness : *« Write code that reads like the surrounding
code: match its comment density, naming, and idiom. »*

## Signaux qu'on la viole

- Une classe nommée hors de la table de conventions.
- `new List<int> { 1, 2, 3 }` ou `Array.Empty<T>()` au lieu de `[1, 2, 3]` / `[]`.
- Une version de package écrite dans un `.csproj`.
- Un BOM ou des fins de ligne CRLF dans un fichier texte.
- Un constructeur explicite hors Domain sans le marqueur `// non-primary:`.
- Un mapping persistance qui court-circuite le snapshot.

## Ancré dans

| Fichier | Ce qu'il apporte |
|---|---|
| [`.editorconfig`](../../../../.editorconfig) | Style en erreur de build (collection expressions, etc.). |
| [`Directory.Build.props`](../../../../Directory.Build.props) | `EnforceCodeStyleInBuild=true`. |
| [`Directory.Packages.props`](../../../../Directory.Packages.props) | Versions centralisées. |
| [`CLAUDE.md`](../../../../CLAUDE.md) → *Naming Conventions*, *Primary Constructors*, *Collection Expressions*, *Snapshot Pattern* | Les conventions déterministes. |
| [`.gitattributes`](../../../../.gitattributes) | Normalisation au niveau git. |

## Voir aussi

- [`domain-modeling`](../03-domain-modeling/README.md) — le modèle que ces
  conventions gardent cohérent.
- [`proof`](../11-proof/README.md) — les tests de convention (architecture, primary
  ctor) qui les vérifient.
- [`last-mile-deployment`](../09-last-mile-deployment/README.md) — encodage/EOL
  vérifiés au push.
