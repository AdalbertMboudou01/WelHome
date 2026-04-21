# Scripts SQL WelHome (`sql/recommended/`)

Ces fichiers sont des **propositions DDL** pour l’**étape 2** (cohérence des bases).  

- **Ne sont pas** exécutés par Maven, Symfony ou `dotnet` automatiquement.  
- À lancer **manuellement** après lecture (ex. `psql` contre la bonne base).  
- Après application SQL, il faut **aligner le code** (entités JPA, migration Doctrine, modèle EF).

Ordre suggéré : `01` → `04`, une base à la fois.
