# Exploration — Import de plannings externes

*Exploration non engagée — juillet 2026. Ce document capture une réflexion de
design ; il ne décide d'aucune implémentation et ne fait entrer aucun scope en
v0. Cible : le jour où le **module 4 (`Tasks`)** est construit. Voir
`product-brief.md` §4 (« Explorations non engagées ») et l'invariant YAGNI de
socle (`architecture.md`).*

---

## 1. Origine du besoin

> « J'aimerais pouvoir ajouter un fichier image qui serait le calendrier [de
> collecte des poubelles] et que ça me planifie dans mon agenda : sortir les
> poubelles / rentrer les poubelles. Comment rendre ce point générique et
> applicable à différents contextes, pas seulement le mien ? »

Cas concret : la photo du calendrier municipal de collecte → deux rappels
récurrents dans l'agenda (« sortir les poubelles » la veille au soir, « rentrer
les poubelles » le lendemain).

Généralisation visée : **importer un planning daté externe → tâches / rappels
récurrents projetés dans les agendas des bonnes personnes, scopés au foyer.**

---

## 2. Ce qui existe déjà — ne rien réinventer

« Sortir les poubelles » est **déjà** l'exemple canonique du module 4 dans le
brief :

> *« récurrence possible (« sortir les poubelles le mardi ») »* — `product-brief.md` §4, module 4.

Conséquence directe : **les poubelles ne sont ni un type, ni un vertical, ni un
module.** C'est une `Task` récurrente, scopée au foyer, assignable, qui se
projette dans l'agenda de l'assigné via le **mécanisme de projection unique** de
la plateforme (`architecture.md`, mécanismes transverses n°2).

**Le seul élément réellement nouveau dans la demande, c'est l'import depuis une
image.** Tout le reste est du module 4 ordinaire. C'est là — et seulement là —
que se joue la question de la généricité.

---

## 3. Le piège du mot « générique »

| ❌ Mauvaise généricité | ✅ Bonne généricité |
|---|---|
| Construire un « moteur d'import générique » en avance de phase. | Modéliser les poubelles avec les **briques ordinaires** (tâche récurrente + projection). |
| Viole *« pas de moteur générique anticipé »* (`architecture.md`). | Respecte le YAGNI de socle. |
| Crée un silo « déchets » à côté de l'agenda. | La généricité est **émergente** : elle sort de la réutilisation, pas d'un framework. |

La règle : on ne rend pas ce point générique en l'abstrayant, on le rend
générique en refusant de le rendre spécial.

---

## 4. Où vit la généricité : deux coutures + un concept

### 4.1 Couture 1 — La projection (existe déjà)

Rien à créer. *« Un seul mécanisme de projection pour toute la plateforme »* :
tout ce qui porte un horaire tombe dans l'agenda des personnes de son scope. Les
tâches poubelles y passent sans une ligne de code spécifique. C'est ce qui rend
le tout applicable à n'importe quel foyer : **chacun importe *son* calendrier,
les tâches sont scopées à *son* foyer, jamais « publiques dans le compte ».**

### 4.2 Couture 2 — L'import (à créer : un port + des adaptateurs)

La transformation « image → dates » est de l'I/O externe (OCR / vision) : elle
appartient à un **adaptateur secondaire**, derrière un **port** défini dans
l'Application. Le domaine ne sait *jamais* que la source était une image.

```csharp
// Application — port secondaire (contrat, sans implémentation)
public interface IScheduleImportParser
{
    Task<Result<ImportedSchedule>> ParseAsync(ImportSource source, CancellationToken ct);
}

// Application — contrat NORMALISÉ (DTO d'application, PAS un type du domaine)
public sealed record ImportedSchedule(IReadOnlyList<ImportedOccurrence> Occurrences);
public sealed record ImportedOccurrence(DateOnly Date, string StreamLabel);
```

```csharp
// Infrastructure — un adaptateur par nature de source
public sealed class OcrImageScheduleParser(/* IVisionClient, ... */) : IScheduleImportParser;  // ← ton cas, à faire en premier
public sealed class IcsScheduleParser(/* ... */)                     : IScheduleImportParser;  // ← un .ics de la mairie, plus tard
public sealed class CsvScheduleParser(/* ... */)                     : IScheduleImportParser;  // ← si un besoin réel arrive
```

Ce découpage suit le `secondary-adapter-pattern` du repo (port + options
validées + fake + tests d'intégration). **On implémente l'adaptateur image en
premier, les autres uniquement quand un besoin réel se présente.** Un même port,
des adaptateurs qui s'ajoutent : c'est ça, la généricité — pas un framework
spéculatif.

> Les extraits ci-dessus sont **illustratifs** : ils montrent l'intention, pas du
> code prêt à compiler (le socle n'existe pas encore).

### 4.3 Concept réellement nouveau — la dérivation à offset

Le calendrier municipal dit « collecte **mardi** ». L'utilisateur veut **deux**
rappels décalés :

```
Occurrence de référence (collecte, mardi)
  → tâche dérivée « Sortir les poubelles »   (offset −1 jour, 19:00)
  → tâche dérivée « Rentrer les poubelles »  (offset  0 jour, 19:00)
```

Modèle générique : **« occurrences dérivées avec offset par rapport à un
événement de référence ».** Réutilisable tel quel ailleurs : médicament (rappel
de prise + rappel de renouvellement), échéance module 6 (« renouveler 30 j
avant »).

**Mais — YAGNI —** pour les poubelles, on n'a besoin que de « référence ±
offset ». On n'ajoute que ça ; on n'anticipe pas un moteur de règles de
dérivation.

---

## 5. Flux bout-en-bout (cas poubelles)

1. L'utilisateur upload la photo du calendrier → endpoint API → `ImportScheduleUseCase`.
2. Le use case appelle `IScheduleImportParser` → liste d'occurrences (dates de collecte + flux : ordures ménagères / tri / verre…).
3. Il crée les `Task` récurrentes scopées au foyer, avec les deux dérivations (sortir / rentrer), et **trace l'import comme événement métier** : `ScheduleImportedEvent` (source, référence du fichier, nombre d'occurrences, par qui, quand) → journal append-only via l'outbox.
4. La projection existante fait le reste : chaque occurrence apparaît dans l'agenda de l'assigné.

Ré-importer l'année suivante = **un nouvel événement**, jamais un écrasement : le
diff reste consultable (*« historique tracé »*).

---

## 6. Généricité : autres contextes, même machinerie

Sans une ligne de plus que le port d'import + la dérivation à offset, la même
mécanique couvre :

| Contexte | Source importée | Tâches / rappels dérivés |
|---|---|---|
| **Poubelles** (le cas d'amorce) | Calendrier municipal (image / .ics) | Sortir la veille, rentrer le lendemain |
| Calendrier scolaire | PDF / .ics de l'établissement | Vacances, demi-journées, réunions |
| Club / sport | Planning de saison | Entraînements, matchs |
| Garde alternée | Calendrier de garde | Qui a les enfants, quand |
| Nettoyage de rue / stationnement | Arrêté municipal | Déplacer la voiture |
| Traitement médical | Ordonnance / protocole | Prise + renouvellement |

**Les poubelles ne sont que le premier adaptateur.** Le caractère local /
national du calendrier (semaine A/B, jours fériés décalés, tournées) vit **dans
la donnée importée et l'adaptateur**, jamais en règle dans le domaine — ce qui
respecte pile *« aucune règle nationale dans le domaine »* (`product-brief.md`
§2).

---

## 7. Le point d'architecture à ne pas rater

C'est la **seule chose à anticiper dès la conception de la récurrence**
(`Scheduling` / `Tasks`) pour que l'import se branche plus tard **sans refonte** :

> Le modèle de récurrence doit savoir représenter des **dates irrégulières**, pas
> seulement « tous les mardis ». Un calendrier de collecte réel n'est presque
> jamais une règle simple.

L'inspiration est le modèle iCalendar :

```
Recurrence (Value Object du domaine)
  Rule?       — RRULE-like   → le cas régulier      (« tous les mardis »)
  ExtraDates  — RDATE        → dates explicites      (calendrier importé : le gros du volume)
  Exclusions  — EXDATE       → dates retirées        (jour férié décalé, tournée annulée)
```

Un calendrier importé remplit surtout `ExtraDates`. Si la récurrence de `Task`
sait exprimer `règle + dates explicites + exceptions`, l'import s'y branche
proprement le jour venu. **C'est le seul choix de v0/v1 qui, mal fait,
coûterait une refonte.**

---

## 8. Ce que ce document ne décide pas

- **Aucun choix de fournisseur** OCR / vision (adaptateur → à trancher au moment de le construire).
- **Aucun scope produit engagé** : reste une exploration tant que le module 4 n'est pas là.
- **Séquencement** : v1+, strictement après le socle (`Identity` + `Circles`) + `Scheduling` (projection) + `Tasks` (récurrence). Rien de tout ceci ne se code avant.

---

## 9. En une phrase

On ne construit pas un « moteur d'import générique » : on traite les poubelles
comme **une tâche récurrente importée** — une couture d'import (port + adaptateur
image d'abord) et une dérivation à offset — et on laisse la projection existante
faire le reste. Le générique est émergent, pas anticipé.

---

## Références

- `docs/product-brief.md` — §2 (principes), §4 (module 4 & explorations non engagées), §7 (modèle de données).
- `docs/architecture.md` — mécanismes transverses (projection, journal), invariant YAGNI de socle.
- `CLAUDE.md` — règles de couche, `secondary-adapter-pattern`, outbox, projection agenda.
