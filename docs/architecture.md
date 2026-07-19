# FamilyOs — Architecture & séquencement

Ce document relie la **vision produit** (`product-brief.md`) à l'**architecture
technique** (`../CLAUDE.md`). Il n'est pas normatif sur les règles de code (voir
CLAUDE.md) ; il cartographie les modules produit en bounded contexts et fixe le
séquencement.

## Style architectural

Hexagonal / Clean Architecture + DDD, en .NET 10 / C# 14, structuré en bounded
contexts. Chaque BC est découpé en `Domain / Application / Infrastructure /
Application.UnitTests`, avec un couplage cross-BC **uniquement** par events
(outbox) + ports. Les dépendances de couche sont strictes et vérifiées par des
tests d'architecture (NetArchTest) :

```
Domain → SharedKernel only
Application → Domain + SharedKernel
Infrastructure → Application + Domain + SharedKernel
API (Primary Adapter) → Infrastructure + Application + Domain + SharedKernel
```

## Mapping modules produit → bounded contexts

| Module (brief) | Bounded Context | Notes |
|---|---|---|
| Socle — graphe d'identité & de partage | **Identity** + **Circles** | `Person`, `Circle`, `Membership`, `Scope`, invitations. Résolution de visibilité (ressource × lien). |
| 1. Agenda personnel | **Scheduling** | Planning individuel, source de vérité. |
| 2. Graphe de plannings partagés | **Scheduling** | Projection scopée : un `TimeSlot` existe une fois, se projette selon le regardeur. |
| 3. Intervenants du foyer | **Engagements** | `Engagement` (rattachement temporaire), créneaux réalisés, ajustements tracés, `MonthlyStatement`. |
| 4. Tâches & courses assignables | **Tasks** | `Task` avec horaire/lieu/assigné ; contenu = `List`. |
| 5. Coffre documents | **Documents** | Stockage perso + partage scopé. |
| 6. Échéances & rappels | **Deadlines** | Projetés dans l'agenda du scope. |
| 7. Notes & infos du foyer | **Notes** | Infos pratiques scopées. |
| 8. Listes partagées | **Tasks** (List) | Attachables à une tâche. |
| 9. Annuaire | **Directory** | Contacts & prestataires, reliés aux plannings/tâches/documents. |
| 10. Dépenses simples | **Expenses** | Montants attachés à créneaux / tâches / listes. |

## Mécanismes transverses (un seul de chaque, pour toute la plateforme)

1. **Scope** — la visibilité/édition se résout au niveau `(ressource × lien)`,
   jamais au niveau compte. Deux natures de lien : **appartenance** (`Membership`)
   et **rattachement temporaire** (`Engagement`).
2. **Projection agenda** — tout ce qui porte un horaire (`TimeSlot`, `Task`, rappel
   de `Deadline`) se projette dans l'agenda des personnes de son scope.
3. **Journal append-only** — toute modification est un événement métier (qui, quoi,
   quand), matérialisé via l'outbox. Jamais d'état écrasable.
4. **Faits co-détenus** — les créneaux et récaps d'une relation restent lisibles
   par les deux parties, même après la fin du rattachement.
5. **International** — UTC + fuseau utilisateur, devise du contexte, aucune règle
   nationale dans le domaine.

> **Principe YAGNI de socle** : le socle v0 implémente le scoping et la projection
> *strictement nécessaires* aux modules 1-3. Les abstractions générales (moteur de
> scope/projection réutilisable) s'extraient quand les modules 4-6 arrivent, pas
> avant. Pas de moteur générique anticipé.

## Séquencement

1. **v0** — socle (`Identity` + `Circles`) + `Scheduling` (modules 1-2) +
   `Engagements` (module 3). Écrans : *Mon agenda*, *Mes cercles*, *Détail d'une
   relation intervenant*, *Récap mensuel*.
2. **v1** — `Tasks` (modules 4 & 8), `Documents` (5), `Deadlines` (6).
3. **Ensuite** — modules de confort `Notes` (7), `Directory` (9), `Expenses` (10)
   au fil des besoins observés ; puis arbitrage des explorations non engagées
   (suivi santé, inventaire maison, plannings multi-foyers complexes).

## État actuel du repo

Bootstrap **config & règles** : toute la couche méta est en place (tooling,
`.claude/`, CLAUDE.md, CI, hooks, solution vide). Le code (`SharedKernel`,
bounded contexts) n'est pas encore scaffoldé — il arrive dans les passes
suivantes, en suivant strictement les règles de `CLAUDE.md` et le TDD (`/tdd`).
