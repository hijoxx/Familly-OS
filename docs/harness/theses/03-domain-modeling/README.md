# 03. domain-modeling — les exigences non-fonctionnelles dans le code

> Le modèle de domaine et ses contraintes non-fonctionnelles (couplage, couches,
> invariants) sont encodés comme des **règles exécutables**, pas comme des vœux dans
> une doc. L'agent ne peut pas produire une forme fausse sans que quelque chose
> proteste.

## La thèse

Un agent modélise bien s'il est *empêché* de modéliser mal. Les exigences
non-fonctionnelles — testabilité, encapsulation, direction des dépendances,
découplage de la persistance — ne tiennent pas si elles restent des recommandations.
Elles doivent être : (a) écrites comme des règles précises, et (b) adossées à un
mécanisme qui les vérifie. Le harness fournit *la carte du domaine* et *les gardes
qui empêchent d'en sortir*.

## Dans FamilyOs

**Le domaine est décrit noir sur blanc.** `CLAUDE.md` → *Core Domain Model* et
*Bounded Contexts* posent les agrégats (`Person`, `Circle`, `Membership`, `Scope`,
`Engagement`, `TimeSlot`, …) et les invariants de plateforme : visibilité résolue au
niveau `(ressource × lien)`, faits co-détenus, projection agenda unique, journal
append-only. [`docs/architecture.md`](../../../architecture.md) fait le pont vision →
bounded contexts. L'agent n'a pas à deviner la forme du domaine.

**Les NFR de couche sont des règles dures.** La direction des dépendances est
fixée et vérifiée par NetArchTest :

```
Domain → SharedKernel only
Application → Domain + SharedKernel
Infrastructure → Application + Domain + SharedKernel
API → Infrastructure + Application + Domain + SharedKernel
```

**Les invariants d'agrégat sont non-contournables** : pas d'EF/framework en Domain,
pas de `DateTime.Now`/`UtcNow` (injecter `ICurrentDateTimeProvider`), pas d'async,
pas de setter public (factories + méthodes de domaine), `sealed` par défaut, IDs
fortement typés, `Result<T>` au lieu d'exceptions métier, agrégats référencés **par
ID**.

**L'encapsulation est un NFR outillé.** La section *Tell, Don't Ask & Law of Demeter*
liste les smells à « refuser à vue » (chaînes de 3+ accès, VO construit dans un use
case, mutation conditionnée par l'état brut d'un agrégat, port qui reçoit des parts
de VO déballées) et le skill
[`tell-dont-ask-audit`](../../../../.claude/skills/tell-dont-ask-audit/) les traque.
La *règle de décision* est donnée : « si retirer la lecture de la propriété `X`
retire aussi une écriture ou une décision, cette logique est du domaine. Déplace-la. »

**Le découplage persistance est un pattern imposé** : `ToSnapshot()` /
`FromSnapshot()` sur chaque agrégat, modèles de persistance séparés des modèles de
domaine.

## Signaux qu'on la viole

- Un type de domaine avec un setter public, ou un `Guid` brut qui traverse deux
  agrégats.
- `DateTime.UtcNow` dans un projet `*.Domain` ou `*.Application`.
- De la logique métier dans un use case (il *demande* l'état de l'agrégat pour
  décider, au lieu de lui *dire* quoi faire).
- Un import direct d'un `*.Domain` depuis un autre bounded context (au lieu de
  passer par events + ports).
- Une exception levée pour une règle métier au lieu d'un `Result.Failure(…)`.

## Ancré dans

| Fichier | Ce qu'il apporte |
|---|---|
| [`CLAUDE.md`](../../../../CLAUDE.md) → *Domain / Application Layer Rules*, *Core Domain Model*, *Tell, Don't Ask* | La forme du domaine + ses invariants. |
| [`docs/architecture.md`](../../../architecture.md) | Le mapping modules → bounded contexts. |
| [`.claude/skills/tell-dont-ask-audit/`](../../../../.claude/skills/tell-dont-ask-audit/) | L'audit d'encapsulation. |
| `tests/FamilyOs.ArchitectureTest/` (cible) | NetArchTest : les règles de couche exécutables. |

## Voir aussi

- [`authority`](../01-authority/README.md) — pourquoi ces règles font loi.
- [`proof`](../11-proof/README.md) — les tests d'architecture qui les vérifient.
- [`durable-systems`](../04-durable-systems/README.md) — les conventions qui rendent
  ce modèle cohérent d'une session à l'autre.
