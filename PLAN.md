# Plán rozvoje — dneszitranavzdy.cz

> Stav k 2026-08-11. Aktualizuj při každé větší změně.

---

## Co už máme (základ)

### Frontend (tento repozitář)
- `[slug]/page.tsx` — server-side fetch, renderuje galerii podle `photoSetKey`
- `[slug]/edit/page.tsx` — PIN-chráněný editor s drag-drop, S3 upload, config save
- `GuestBook` — vzkazy hosté → backend `/api/messages` (nebo localStorage v demo)
- `GiftThanks` — poděkování za dary → `/api/settings` (nebo localStorage)
- Šablony: Světlo, Zlato, Louka, Klasický, Moderní, Romantické, Kniha 1/2/3, Zápisník, Časová osa, Editorial, Vzkazník
- ThemeDropdown — přepínání šablon

### Backend (api.dneszitranavzdy.cz / localhost:8080)
Endpointy, které již existují a frontend volá:
| Endpoint | Co dělá |
|---|---|
| `GET /weddings/{slug}` | Načte metadata galerie |
| `POST /weddings/{slug}/verify-pin` | Ověří PIN editora |
| `POST /weddings/{slug}/presigned-upload` | Vrátí presigned S3 URL |
| `POST /weddings/{slug}/config` | Uloží rozmístění fotek |
| `GET /messages?weddingId=` | Načte vzkazy vzkazníku |
| `POST /messages` | Přidá vzkaz |
| `GET /settings?weddingId=&type=` | Načte text (dary, poděkování) |
| `POST /settings` | Uloží text |

### DB (co pravděpodobně existuje)
- `weddings` — id, slug, partner1Name, partner2Name, weddingDate, templateId, photoSetKey, photoBaseUrl, giftThanksLocked
- `messages` — id, weddingId, guestName, messageText, createdAt
- `settings` — weddingId, type, text

---

## Co chybí — prioritizovaný backlog

### P0 — Nutné pro produkci

#### 1. Workflow vytváření nového slugu
**Kdo:** Petr (admin) vytvoří galerii, systém vygeneruje slug.

**Co chybí v DB:**
```sql
ALTER TABLE weddings ADD COLUMN status VARCHAR(20) DEFAULT 'PRE_EVENT';
  -- hodnoty: 'PRE_EVENT', 'PUBLISHED', 'EXPIRED'
ALTER TABLE weddings ADD COLUMN package_type VARCHAR(20) DEFAULT 'STANDARD';
  -- 'BASIC' (50 fotek), 'STANDARD' (100), 'PREMIUM' (176)
ALTER TABLE weddings ADD COLUMN expires_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE weddings ADD COLUMN editor_pin VARCHAR(255) NOT NULL; -- bcrypt hash
ALTER TABLE weddings ADD COLUMN photographer_link VARCHAR(255);
```

**Co chybí v backendu:**
- `POST /admin/weddings` — vytvoří záznam, vygeneruje slug (`jana-a-petr-2026`), nastaví expires_at podle balíčku, vrátí edit URL
- Admin autentizace (jednoduchý admin token v hlavičce)

**Co chybí ve frontendu:**
- Admin stránka `/admin` (jen pro Petra) — formulář: jména, datum, balíček → zavolá API → zobrazí vygenerovaný slug + edit odkaz

**Pre-event landing page** (`status === 'PRE_EVENT'`):
- Aktuálně: `[slug]/page.tsx` vrátí 404 pokud galerie neexistuje
- Potřeba: pokud `status === 'PRE_EVENT'` (galerie existuje, ale fotky nejsou), vykreslit elegantní stránku:
  - „Svatba [Jméno & Jméno] se připravuje! Fotky budou brzy."
  - Vzkazník je ihned aktivní — hosté mohou psát přání ještě před svatbou

---

#### 2. Zaheslování galerie (Lock Screen)
**Kdy:** Klient si chce privátní galerii viditelnou jen pro pozvané hosty.

**Co chybí v DB:**
```sql
ALTER TABLE weddings ADD COLUMN password_hash VARCHAR(255) NULL;
-- NULL = veřejná galerie
```

**Co chybí v backendu:**
- `POST /weddings/{slug}/unlock` — přijme heslo, ověří bcrypt hash, vrátí JWT session token (např. platný 7 dní)

**Co chybí ve frontendu** (`src/app/[slug]/page.tsx`):
- Server-side: pokud `data.passwordProtected === true`, zkontrolovat cookie/session token
- Pokud není token: vykreslit `<LockScreen>` komponentu místo galerie
- `LockScreen`: jméno páru + input na heslo → `POST /weddings/{slug}/unlock` → po úspěchu nastavit cookie a reloadovat
- **Bonus:** spustit hudbu po kliknutí na odemknout (user gesture → `audio.play()` funguje)

---

### P1 — Klíčové funkce pro UX

#### 3. Notifikační emaily
**Scénáře:**
1. **Potvrzení vzkazu** — host napíše do vzkazníku → automaticky dostane email „Váš vzkaz byl uložen"
2. **Registrace zájemce** — na hlavní stránce dneszitranavzdy.cz formulář „Zašlete mi info" → uloží email, pošle info email
3. **Výroční připomenutí** — viz sekce 4

**Co chybí v DB:**
```sql
CREATE TABLE email_subscribers (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  source VARCHAR(50),  -- 'landing', 'guestbook'
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Co chybí v backendu:**
- Napojení na emailovou službu (AWS SES — already configured in antiknewsletterbe, reuse)
- Email template: potvrzení vzkazu (jednoduché HTML)
- `POST /messages` rozšířit o volitelný `email` parametr → pošle potvrzení

**Co chybí ve frontendu:**
- `GuestBook` formulář: přidat volitelné pole „Váš email (pro potvrzení)" 
- Při odeslání vzkazníku ho předat do POST body

---

#### 4. Výroční/časově odložené zprávy
**Scénář:** Host napíše vzkaz „otevřít za rok od svatby" → přijde email pár na výročí.

**Co chybí v DB:**
```sql
CREATE TABLE anniversary_messages (
  id BIGSERIAL PRIMARY KEY,
  wedding_id BIGINT REFERENCES weddings(id) ON DELETE CASCADE,
  author_name VARCHAR(100) NOT NULL,
  author_email VARCHAR(255),           -- pokud chce dostat potvrzení
  message TEXT NOT NULL,
  deliver_at TIMESTAMP NOT NULL,       -- wedding_date + 1 year (nebo 2, 5...)
  delivered BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**Co chybí v backendu:**
- `POST /weddings/{slug}/anniversary-messages` — uloží zprávu s `deliver_at`
- Cron job (každý den ráno): SELECT WHERE `deliver_at <= NOW() AND delivered = FALSE` → pošle email páru, nastaví `delivered = TRUE`

**Co chybí ve frontendu:**
- Nová sekce ve vzkazníku (nebo samostatná záložka): „Zanechat vzkaz na výročí"
- Výběr: za 1 rok / 2 roky / 5 let / vlastní datum
- Po odeslání: „Váš vzkaz bude doručen [datum]"

**Zobrazení v galerii:**
- Na výroční den se v galerii zobrazí banner „Dnes je váš výroční den! Hosté vám nechali vzkazy 💌"
- Kliknout → zobrazí se výroční vzkazy (po ověření PINem)

---

#### 5. Vzkazy s fotkami (Guestbook photo attachments)
**Kdy:** Od balíčku Standard výše.

**Co chybí v DB:**
```sql
ALTER TABLE messages ADD COLUMN photo_url VARCHAR(550) NULL;
ALTER TABLE messages ADD COLUMN is_approved BOOLEAN DEFAULT TRUE;
```

**Co chybí v backendu:**
- `POST /weddings/{slug}/guestbook-upload` — presigned URL pro S3 složku `guestbook/{slug}/`
- Uložit `photo_url` k zprávě

**Co chybí ve frontendu** (`GuestBook.tsx`):
- Přidat `<input type="file" accept="image/*">` do formuláře
- Client-side komprese před uploadem (`browser-image-compression` npm balíček): max 1920px, JPEG 80%, ~400 kB
- Upload flow: (1) vyžádej presigned URL, (2) PUT na S3, (3) pošli photo_url s POST /messages
- Zobrazení: v kartičce vzkazu zobrazit připojenou fotku pod textem

---

#### 6. Lajky u fotek
**Kdy:** Hosté mohou hlasovat o oblíbené fotky (bez přihlášení).

**Co chybí v DB:**
```sql
CREATE TABLE photos (
  id BIGSERIAL PRIMARY KEY,
  wedding_id BIGINT REFERENCES weddings(id),
  s3_url VARCHAR(550) NOT NULL,
  slot_key VARCHAR(50),           -- odpovídá slot ID z editoru
  likes_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE photo_likes (
  id BIGSERIAL PRIMARY KEY,
  photo_id BIGINT REFERENCES photos(id) ON DELETE CASCADE,
  fingerprint VARCHAR(255) NOT NULL,  -- SHA-256(IP + User-Agent)
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(photo_id, fingerprint)
);
```

**Co chybí v backendu:**
- `POST /photos/{id}/like` — fingerprint check, inkrementace, vrátí nový počet
- `DELETE /photos/{id}/like` — unlike
- Načíst likes_count při `GET /weddings/{slug}`

**Co chybí ve frontendu:**
- Srdíčko na každé fotce v galerii (viditelné při hoveru nebo vždy na mobilu)
- Stav `isLiked` uložit do localStorage (aby srdíčko zůstalo červené po refreshi)

---

### P2 — Nice-to-have

#### 7. Hudební podkres
- `ALTER TABLE weddings ADD COLUMN music_url VARCHAR(550) NULL;`
- Upload MP3 přes editor (presigned URL)
- `<audio>` tag s autoplay navázaným na první interakci uživatele (nebo na odemknutí heslem)
- Tlačítko play/pause v navigaci

#### 8. Fyzická fotokniha — výběr fotek (Premium)
- Tlačítko „Označit pro tisk" v editoru u každé fotky
- `ALTER TABLE photos ADD COLUMN print_selected BOOLEAN DEFAULT FALSE;`
- PDF export nebo export seznamu S3 URL pro tiskárnu

#### 9. Archivace / Expirace
- Cron: 1 měsíc před `expires_at` pošle email klientovi s nabídkou prodloužení
- Po `expires_at`: `status = 'EXPIRED'`, galerie zobrazí stránku „Tato galerie již není dostupná"

---

## Doporučené pořadí implementace

```
[Týden 1-2]
  ✅ Základ (hotovo)
  🔲 P0.1 — Admin endpoint + slug workflow (backend)
  🔲 P0.1 — Admin stránka /admin (frontend, jednoduchý formulář)
  🔲 P0.1 — Pre-event landing page

[Týden 3-4]  
  🔲 P0.2 — Lock screen (DB + backend endpoint + frontend komponenta)
  🔲 P1.3 — Email potvrzení vzkazu (napojit SES, rozšířit POST /messages)

[Týden 5-6]
  🔲 P1.4 — Výroční vzkazy (DB tabulka + cron job + frontend sekce)
  🔲 P1.5 — Vzkazy s fotkami (S3 upload flow + komprese na FE)

[Týden 7-8]
  🔲 P1.6 — Lajky u fotek
  🔲 P2.7 — Hudební podkres
```

---

## Architektura — kde co leží

```
wedding-project/          ← TENTO REPOZITÁŘ (Next.js frontend)
  src/app/[slug]/         ← Veřejná galerie (server-side fetch)
  src/app/[slug]/edit/    ← Editor (PIN-chráněný)
  src/app/admin/          ← 🔲 CHYBÍ: Admin pro vytváření slugů
  src/components/
    GuestBook.tsx         ← Přidat foto přílohu, email, výroční tab
    LockScreen.tsx        ← 🔲 CHYBÍ: Komponenta pro zaheslování

backend/                  ← SEPARÁTNÍ REPOZITÁŘ (Spring Boot / localhost:8080)
  Chybí implementovat endpointy viz výše
  Email: napojit stávající AWS SES z antiknewsletterbe
```

---

## Otevřené otázky

1. **Admin přístup:** Jednoduchý hardcoded admin token, nebo plný admin účet s přihlášením?
2. **Balíčkové omezení fotek:** Řeší se na backendu (odmítnout upload nad limit), nebo na frontendu (disable upload)?
3. **Výroční vzkazy — viditelnost:** Jsou po výročím veřejné v galerii, nebo jen přes email?
4. **Heslo galerie vs. heslo editoru:** Klient má jedno heslo pro oboje, nebo dvě různá?
5. **Domény:** Budou klienti dostávat subdoménu (`janaaapetr.dneszitranavzdy.cz`) nebo path (`dneszitranavzdy.cz/jana-a-petr`)?
