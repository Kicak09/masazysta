# Masażysta

Wirtualny gabinet pracy z ciałem: człowiek 3D, na którym widać, gdzie ucisnąć, jak trzymać dłoń, jak długo i po czym poznać, że puściło. Działa w przeglądarce, także bez internetu.

## Co jest w środku

- **Gabinet**: stuknij w ciało, a zobaczysz, co masz pod palcem, od skóry do kości, i czego tam nie uciskać.
- **Co boli?**: wywiad z pytaniami o bezpieczeństwo i krótkimi testami, potem plan pracy, ocena bólu przed i po oraz „Co to naprawi na dłużej”. Najpierw bieganie, potem pływanie, rower i inne sporty.
- **Emocje**: gdzie ludzie je czują, co mierzono w mięśniach, co mówi tradycja, i spokojna praca krok po kroku.
- **Trening**: jak biegać, błędy i co po nich boli, porównanie butów, rozluźnianie po treningu.
- **Więcej**: techniki, stawy w ruchu (Mulligan), ocena popularnych metod, sprzęt, ćwiczenie palpacji, dziennik, zasady.

Każdy krok pracy można zatrzymać, obrócić i obejrzeć jako skórę, okno anatomiczne, mięśnie, kości albo nerwy.

## Uruchomienie

```bash
npm install
```

```bash
npm run dev
```

Testy: `npm test`. Przejście całej apki w przeglądarce (wymaga Playwrighta): `npm run build && npm run preview`, a potem `node scripts/e2e.mjs` (typowe ścieżki) i `node scripts/obchod.mjs` (wszystkie ekrany). Wersja bez service workera: `ARTIFACT=1 npm run build`.

## Jak to jest zbudowane

| Miejsce | Co robi |
| --- | --- |
| `src/scene` | gabinet, ciało, dłonie i kamera (three.js) |
| `src/engine` | dobór problemu i testów, ocena przed i po, porównanie butów |
| `src/data` | treść: mięśnie, problemy, testy, emocje, techniki, sprzęt, stawy, bieganie |
| `src/views`, `src/components` | ekrany |
| `docs/research` | źródła do każdego działu; `weryfikacja-*.md` to druga, niezależna kontrola |
| `scripts/anatomia` | przygotowanie modelu z danych BodyParts3D |
| `tests` | spójność treści, trafność punktów na modelu, typowe historie bólu |

Dziennik, buty i sprzęt zapisują się tylko na urządzeniu (`localStorage`).

## Ograniczenia

Apka nie bada i nie stawia diagnozy. Dopasowuje odpowiedzi do opisów i mówi „nie wiem”, gdy nic nie pasuje. Miejsca nacisku wyznaczono na jednym modelu mężczyzny, więc u konkretnej osoby trzeba je potwierdzić ruchem. Siła dowodów jest podana przy każdej poradzie: A przeglądy i badania z losowaniem, B małe badania, C praktyka, D badania temu przeczą.

## Licencja modelu

BodyParts3D, © The Database Center for Life Science, [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en). Pliki w `public/model` są zmienioną wersją i zostają na tej samej licencji. Mitsuhashi N. i in., *BodyParts3D: 3D structure database for anatomical concepts*, Nucleic Acids Research 2009, [doi 10.1093/nar/gkn613](https://doi.org/10.1093/nar/gkn613).
