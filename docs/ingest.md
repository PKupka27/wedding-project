# Hromadné nahrání fotek (`scripts/ingest.mjs`) – tok „na klíč“

Nahraje složku fotek do existujícího alba **přes admin API** (presigned PUT URL z BE). Žádné S3 credentials nejsou potřeba.

```bash
# jednorázově: npm install (sharp + heic-convert jsou devDependencies)
unzip fotky.zip -d fotky/janapetr12062027
ADMIN_API_KEY=… node scripts/ingest.mjs --slug janapetr12062027 --dir fotky/janapetr12062027 --dry-run   # jen kontrola
ADMIN_API_KEY=… node scripts/ingest.mjs --slug janapetr12062027 --dir fotky/janapetr12062027
# nebo: npm run ingest -- --slug … --dir …
```

| Volba / env | Výchozí | Popis |
|---|---|---|
| `--slug` | – | slug alba (z `/admin`) |
| `--dir` | – | složka s fotkami |
| `--chapter` | `obrad` | kapitola pro fotky přímo v `--dir` |
| `--concurrency` | `4` | kolik fotek najednou |
| `--retries` | `3` | pokusy na krok (5xx/síť/429; 4xx se neopakuje) |
| `--dry-run` | – | jen projde a zmenší, nic nenahraje (klíč není potřeba) |
| `ADMIN_API_KEY` | – | admin klíč BE (povinný mimo `--dry-run`) |
| `API_URL` | `https://api.dneszitranavzdy.cz/api` | lokálně např. `http://localhost:8080/api` |

- **Podsložky = kapitoly**: název bez diakritiky → id (`Obřad` → `obrad`, `Přípravy` → `pripravy`). Výchozí kapitoly alba: `pripravy, obrad, portrety, hostina, vecer`; jiný název se uloží, ale v albu se ukáže na konci pod svým id (přidejte kapitolu v `/sprava`). Hlouběji vnořené složky patří do kapitoly 1. úrovně.
- Pořadí v kapitole = přirozené řazení názvů souborů (`IMG_2` před `IMG_10`).
- Zmenšení: plná verze 2560 px / JPEG q85, náhled 800 px / q80, otočení podle EXIF (stejně jako uploader v `/sprava`).
- Formáty: JPEG, PNG, WebP, TIFF, **HEIC/HEIF** (přes `heic-convert`, prebuilt `sharp` HEVC neumí).
- Chyba jedné fotky nezastaví ostatní; na konci je report a exit code 2, pokud něco selhalo.
- `<dir>/.ingest.json` = manifest nahraných souborů; opakované spuštění je přeskočí (stačí spustit znovu).
- Limit balíčku (BASIC 200 / STANDARD 300 / PREMIUM 500 fotek alba; fotky hostů ze vzkazníku se nepočítají) hlídá BE → 409; skript ho vypíše předem a po prvním 409 další fotky nenahrává. Víc fotek = změnit balíček v `/admin`.
