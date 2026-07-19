# Vision produit — OS personnel & gestion du foyer
*Nom de code : à définir. Document de vision pour le développement — v5, juillet 2026.*

---

## 1. Vision

Un **OS personnel** : chaque personne y stocke ses données, gère son planning, et les partage de façon **scopée** à travers un graphe de personnes et de cercles — foyer, famille élargie, intervenants, amis. Chaque donnée appartient à quelqu'un et n'est visible que du sous-ensemble précis du graphe qui la concerne. Jamais de donnée "publique dans le compte".

Ce n'est pas un outil de télégestion ni un outil déclaratif : la coordination reste informelle, comme dans la vraie vie. Le produit remplace les bricolages actuels (calendriers papier, calendriers partagés génériques, messages, mémoire) par une source de vérité consultable — l'emploi à domicile n'étant qu'un cas d'usage parmi d'autres du même moteur.

---

## 2. Principes de conception

- **Scoping par défaut** : la visibilité se définit par ressource et par lien (personne ou cercle), pas par compte. Tu vois les créneaux de ton jardinier *chez toi*, pas son agenda entier.
- **Un fait existe une fois** : un créneau, une tâche, un document, une note sont uniques et se *projettent* différemment selon qui regarde.
- **L'agenda comme surface universelle** : tout ce qui a un horaire — créneau d'intervenant, tâche assignée, rappel d'échéance — se projette dans l'agenda des personnes concernées. Une seule vue pour "qu'est-ce que j'ai à faire / qu'est-ce qui se passe chez moi".
- **Informel par design** : pas de workflow de validation formel, pas de scellement, pas de signature. En cas de doute, chacun consulte l'historique et compare — la transparence remplace la procédure.
- **Historique tracé** : toute modification est un événement (qui, quoi, quand). L'historique est un journal, jamais un état écrasable.
- **Aucune donnée légale** : pas de calcul de cotisations, d'impôts ni de déclaration ; pas d'intégration avec un organisme national. Le produit fournit les chiffres et l'historique, l'utilisateur en fait ce qu'il veut.
- **International par conception** : dates en UTC + fuseau de l'utilisateur, montants en devise du contexte, aucune règle nationale dans le domaine.

---

## 3. Le socle (pas un module — le cœur que tout consomme)

Le **graphe d'identité et de partage** :

- **Personnes** — identité unique, multi-cercles.
- **Cercles** — foyer, famille élargie, intervenants, amis… Un cercle regroupe des personnes ; une personne appartient à plusieurs cercles.
- **Permissions par ressource** — chaque ressource (créneau, tâche, document, note, liste…) porte son scope : visible/éditable par telles personnes ou tels cercles.
- **Deux natures de lien** — l'**appartenance** à un cercle (membre : conjoint, enfant, proche) et le **rattachement temporaire** (une relation d'intervenant) : le second n'ouvre que le scope de sa relation, jamais la vie du cercle.

C'est le socle qui rend tous les modules possibles ; il est livré avec la v0 mais uniquement au niveau nécessaire aux modules cœur (pas de moteur générique anticipé).

---

## 4. Modules

### Modules cœur (v0)

| # | Module | Contenu |
|---|---|---|
| 1 | **Agenda personnel** | Le planning individuel de chaque personne, source de vérité sur laquelle tout le reste se superpose. |
| 2 | **Graphe de plannings partagés** | Le module différenciant : superposition de plusieurs agendas avec visibilité scopée. Un créneau existe une fois et se projette différemment selon qui regarde. Chacun voit exactement ce qui le concerne, rien d'autre. |
| 3 | **Intervenants du foyer** | Le cas d'usage emploi à domicile, en version informelle : créneaux récurrents pré-générés, heures réalisées, ajustements tracés, historique et récap mensuel (heures × taux) consultables par les deux parties. Pas de workflow de validation — en cas de doute, on consulte et on compare. |

### Modules cœur (juste après)

| # | Module | Contenu |
|---|---|---|
| 4 | **Tâches & courses assignables** | Une tâche avec horaire, lieu et assigné : "aller chercher les courses à 18h au drive", assignée à un membre du foyer. Statut (à faire / fait), réassignation, récurrence possible ("sortir les poubelles le mardi"). Une tâche assignée se projette dans l'agenda de l'assigné ; son contenu peut être une liste (module 8). |
| 5 | **Coffre documents** | Stockage personnel + partage scopé : ce document est visible de telle personne ou tel cercle, point. |
| 6 | **Échéances & rappels** | Dates d'expiration et de renouvellement (papiers, assurances, contrats, entretiens), liées à un document ou autonomes, avec rappels aux bonnes personnes — projetés dans leur agenda. |

### Modules de confort (après le cœur)

| # | Module | Contenu |
|---|---|---|
| 7 | **Notes & infos du foyer** | Les infos pratiques scopées : code wifi, digicode, consignes pour un intervenant, adresses utiles. |
| 8 | **Listes partagées** | Courses, checklists, inventaires légers, scopées par cercle — et attachables à une tâche (la liste de courses est le contenu de "aller chercher les courses"). |
| 9 | **Annuaire** | Contacts et prestataires du foyer, reliés à leurs plannings, tâches et documents. |
| 10 | **Dépenses simples** | Montants attachés à des créneaux, tâches ou listes (heures × taux d'un intervenant, courses partagées), sans comptabilité ni dimension fiscale. |

### Explorations non engagées
À ne décider qu'avec de l'usage réel : suivi santé/bien-être personnel, inventaire maison et garanties, plannings multi-foyers complexes (type garde d'enfants).

---

## 5. Workflows clés

### 5.1 Mise en place
1. Une personne crée son espace (agenda personnel) et son foyer (un cercle).
2. Elle invite des personnes dans ses cercles (email/lien) ; une personne déjà inscrite via un autre cercle retrouve tout dans le même espace.
3. Pour un intervenant : elle crée la relation (activité, taux horaire, devise, récurrence type — "mardi 9h–12h") et définit le scope (ex. sa sœur voit ce planning).

### 5.2 Au fil de l'eau
1. Les créneaux récurrents sont pré-générés ; chacun ajuste selon ses droits (déplacé, prolongé, annulé, ajouté) — chaque ajustement est un événement tracé.
2. Chaque personne voit dans son agenda la superposition de ce qui la concerne : ses créneaux perso + les projections des plannings partagés + les tâches qui lui sont assignées + les rappels d'échéances dans son scope.

### 5.3 Tâches assignables
1. Un membre crée une tâche : intitulé, horaire (ou échéance souple), lieu optionnel, contenu optionnel (une liste), et l'assigne à un membre du cercle — ou à lui-même.
2. La tâche apparaît dans l'agenda de l'assigné ; il la marque faite, la réassigne ou la replanifie (événements tracés).
3. Les tâches récurrentes se régénèrent automatiquement (mêmes mécaniques que les créneaux d'intervenants).

### 5.4 Consultation mensuelle (intervenants)
1. Le récap mensuel se construit automatiquement : heures totales, montant (heures × taux), détail des créneaux.
2. Les deux parties (et les personnes dans le scope, ex. le tiers de la famille) le consultent librement ; en cas d'écart perçu, l'historique tranche.
3. Le récap et l'historique restent consultables et exportables (PDF) — mémoire durable de la relation.

### 5.5 Vue intervenant (multi-foyers)
Un intervenant **n'appartient pas** aux foyers où il travaille : il y est **rattaché temporairement** par sa relation, au scope étroit. Il ne voit d'un foyer que ce que la relation expose (ses créneaux chez eux, les consignes qu'on lui partage) — jamais la vie du cercle.

En revanche, les faits produits par la relation lui appartiennent aussi : son planning et son historique (créneaux réalisés, récaps) restent visibles dans son espace personnel, tous foyers confondus — y compris après la fin d'un rattachement. Un créneau est un **fait co-détenu** par les deux parties : chacune en garde sa projection, aucune ne peut retirer à l'autre sa propre histoire.

---

## 6. Écrans v0

1. **Mon agenda** — vue unifiée : mes créneaux + projections scopées des plannings partagés (+ mes tâches assignées dès le module 4).
2. **Mes cercles** — foyer(s), personnes, invitations, scopes.
3. **Détail d'une relation intervenant** — calendrier des créneaux, historique des ajustements, paramètres (taux, devise, récurrence, scope).
4. **Récap mensuel** — consolidation heures × taux, détail, export.

---

## 7. Modèle de données cœur

- `Person` — identité unique, multi-cercles.
- `Circle` — cercle (foyer, famille, intervenants…) ; porte fuseau horaire et langue par défaut.
- `Membership` — n-à-n Person↔Circle.
- `Scope` — visibilité/édition d'une ressource : liste de personnes et/ou cercles, par ressource.
- `Engagement` — relation intervenant (cercle, personne, activité, taux, devise, récurrence). **Rattachement temporaire**, distinct d'un `Membership` : il n'ouvre que le scope de sa relation, et peut se terminer sans effacer l'histoire.
- `TimeSlot` — créneau (propriétaire ou engagement, dates, statut : prévu/réalisé/ajusté/annulé).
- `Task` — tâche assignable : intitulé, assigné, horaire ou échéance, lieu optionnel, statut (à faire/fait), récurrence optionnelle, lien optionnel vers une `List`.
- `Document`, `Note`, `List`, `Deadline` — ressources des modules 5-8, toutes portées par le même mécanisme de `Scope`.
- `MonthlyStatement` — récap mensuel d'un engagement, recalculable, consultable, exportable.

**Règles structurantes :**
- Toute modification est un événement métier (journal append-only).
- La visibilité se résout au niveau (ressource × lien), jamais au niveau compte.
- Les faits d'une relation (créneaux, récaps) sont **co-détenus** : chaque partie conserve un accès en lecture permanent à sa propre histoire, même après la fin du rattachement.
- Tout ce qui porte un horaire (`TimeSlot`, `Task`, rappel de `Deadline`) se projette dans l'agenda des personnes de son scope — un seul mécanisme de projection pour toute la plateforme.
- Le socle v0 implémente le scoping strictement nécessaire aux modules 1-3 ; les abstractions générales s'extraient quand les modules 4-6 arrivent, pas avant.

---

## 8. Séquencement

1. **v0** : socle + modules 1-2-3 (agenda, plannings partagés scopés, intervenants du foyer).
2. **v1** : modules 4-5-6 (tâches & courses assignables, coffre documents, échéances & rappels).
3. **Ensuite** : modules de confort (7-10) au fil des besoins observés, puis arbitrage des explorations.
