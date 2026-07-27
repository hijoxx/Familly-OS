# Sub-agent prompts — technical-debt audit

Copy-paste, four `Explore` agents in parallel. Each is self-contained; do not chain them.

---

## Axis 1 — Design-pattern compliance

```
Audit la compliance aux design patterns de la codebase FamilyOs (.NET 10, DDD, hexagonal) située dans /home/user/Familly-OS.

Contexte: Le fichier CLAUDE.md (lis-le en entier) impose des règles strictes :
- Snapshot Pattern (ToSnapshot/FromSnapshot) sur tous les aggregates
- Outbox Pattern via IOutboxUnitOfWork
- Layer dependencies strictes (Domain → SharedKernel only, jamais d'inversion)
- Result<T> au lieu d'exceptions
- Pas de DateTime.UtcNow direct (utiliser ICurrentDateTimeProvider)
- Pas d'async en domain
- Pas de DTOs/Helpers/Managers en domain
- Pas de mocking frameworks - fakes hand-written uniquement
- Strongly typed IDs
- sealed sur toutes les classes concrètes par défaut
- IUseCase<TCommand>

Pour chaque BC dans src/, vérifie chaque règle. Liste les violations avec fichier:ligne.

Réponds en français, rapport structuré (max 800 mots), note /10 par pattern, top 10 violations.
```

---

## Axis 2 — Code smells

```
Audit la dette technique "code smell" de la codebase FamilyOs située dans /home/user/Familly-OS (excluant node_modules, bin, obj, publish, local).

Lis CLAUDE.md pour le contexte.

Recherche et compte (avec exemples fichier:ligne) :
1. TODO / FIXME / HACK / XXX
2. #pragma warning disable
3. throw new NotImplementedException / NotSupportedException
4. catch (Exception) vides ou génériques
5. Console.WriteLine / Debug.WriteLine
6. magic numbers dans le domain
7. string literals comme clés
8. GUID hardcodés
9. Méthodes > 50 lignes (top 10)
10. Classes > 500 lignes (top 10)
11. Méthodes avec > 5 paramètres
12. Duplication évidente entre BCs
13. Commented-out code
14. EF Core migrations: combien par BC ? "FixXXX"/"Hotfix"/"Temp" ?
15. Frontend: any, @ts-ignore, console.log, alert/confirm/prompt
16. Tests skipped: [Fact(Skip = …)] ou xit/xdescribe
17. Empty interfaces ou interfaces avec une seule impl
18. Fichiers > 50 KB

Réponds en français, rapport structuré (max 1000 mots), note /10.
```

---

## Axis 3 — Test coverage & quality

```
Audit la qualité et couverture de tests de la codebase FamilyOs dans /home/user/Familly-OS.

Contexte: CLAUDE.md impose :
- TDD strict
- Unit tests sociables, fakes hand-written
- PAS de mocking frameworks
- Naming Should_X_When_Y
- PAS de // Given/When/Then ou AAA
- Assert sur snapshots
- Tests d'architecture NetArchTest obligatoires
- Stryker (80/60/50)

Pour chaque BC, compte :
1. Tests unitaires par BC
2. BCs sans tests
3. Use cases sans test
4. Moq/NSubstitute/FakeItEasy dans .csproj
5. // Given/When/Then ou AAA dans les tests
6. Ratio Should_X_When_Y vs autres
7. Tests Skip
8. tests/FamilyOs.ArchitectureTest/ : combien de règles ?
9. E2E par BC
10. Stryker
11. Integration tests testcontainers

Réponds en français, tableau par BC (Unit/Integration/E2E/Architecture), note /10, top 5 lacunes. Max 800 mots.
```

---

## Axis 4 — Providers & email surface

```
Audit le code "providers" de la codebase FamilyOs (.NET 10, hexagonal, DDD) située dans /home/user/Familly-OS.

Contexte: src/Providers/ contient des adapters externes (Resend email, Vonage SMS, Csv/Xlsx export). Identity utilise les emails.

Pour chaque provider :
1. Lister les providers (chemin + rôle)
2. Pour l'email (Resend) :
   - Architecture (ports/adapters)
   - Templates / i18n
   - Retry / fallback / outbox
   - Fake pour tests
   - Dette: hardcoded URLs, secrets, error handling, copy-paste, attachments
3. Autres providers : duplications, abstractions manquantes
4. Couverture tests

Liste fichiers + numéros de ligne.

Réponds en français, rapport structuré (max 600 mots), note /10, top 3-5 problèmes critiques.
```

---

## After all four return

You (the orchestrator) compose:

1. Read each agent's `<result>` block (do **not** open the `.output` files).
2. Score each axis 1–10 per the rubric in `SKILL.md`.
3. Composite = `0.30 × Axis1 + 0.20 × Axis2 + 0.30 × Axis3 + 0.20 × Axis4`.
4. Fill `references/audit-doc-template.md`.
5. Save to `docs/audits/YYYY-MM-technical-debt-audit.md`.
6. Open a PR titled `audit: technical-debt YYYY-MM`.
