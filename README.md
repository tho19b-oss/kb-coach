# KB Coach – Kettlebell Trainer (PWA)

Eine kleine, offline-fähige Web-App für deinen täglichen 10–15-Min-Kettlebell-Plan.
Sie zeigt dir, was heute dran ist, **leitet dich per Timer Schritt für Schritt**
durch das Workout (geführter Modus) und du **dokumentierst** Gewicht, Gefühl & Notiz.
Zu jeder Übung gibt es ein **eingebettetes Technik-Video** (YouTube), damit du die
Ausführung sauber und sicher lernst. Daten bleiben lokal auf deinem Gerät (kein Server,
kein Account).

> Die App selbst läuft offline – nur die **Technik-Videos** brauchen Internet. Jede
> Übung hat zusätzlich einen „auf YouTube öffnen"-Link, falls ein Video mal nicht lädt.

## Dateien

| Datei | Zweck |
|-------|-------|
| `index.html` | Einstiegspunkt |
| `app.js` | App-Logik (Ansichten, Doku, Timer, Verlauf) |
| `plan.js` | **Dein Trainingsplan als Daten** – hier anpassen |
| `style.css` | Design (dunkel, mobil) |
| `manifest.json`, `sw.js`, `icon.svg` | PWA (Installierbarkeit + Offline) |
| `TRAININGSPLAN.md` | Der Plan zum Lesen/Ausdrucken |

## Schnellstart (am PC testen)

Einfach `index.html` doppelklicken → öffnet im Browser. Funktioniert komplett,
inkl. Speichern. (Nur der Offline-Cache/Service-Worker ist hier inaktiv – egal,
die Dateien liegen ja lokal.)

## Aufs Handy bringen (als echte App)

Eine PWA braucht zum **Installieren** eine `https`- oder `localhost`-Adresse.
Drei einfache Wege:

1. **GitHub Pages (empfohlen, kostenlos):**
   - Repo anlegen, diese Dateien hochladen, in den Repo-Settings „Pages" aktivieren.
   - Die URL (`https://…github.io/…`) am Handy öffnen → Browser-Menü →
     **„Zum Startbildschirm hinzufügen"**. Fertig: Icon wie eine native App, offline nutzbar.

2. **Lokaler Mini-Server** (wenn du z.B. Node/Python installierst):
   - `npx serve` oder `python -m http.server` im Ordner starten, dann die
     `http://<PC-IP>:port`-Adresse am Handy im selben WLAN öffnen.

3. **Nur Dateien aufs Handy kopieren** und `index.html` im Browser öffnen:
   - Läuft & speichert, aber ohne Installations-Prompt/Offline-Cache.

## Plan anpassen

Öffne `plan.js`. Jeder Tag hat `blocks` (warmup / main / cooldown) mit `exercises`:
`name`, `dose`, `weight` (`"L"|"M"|"S"|"–"`), `cue` und optional `video`.

- **`video`** ist die YouTube-Video-ID der Technik-Demo. Sie steht in der YouTube-URL:
  `youtube.com/watch?v=`**`DIESE_ID`**. Gefällt dir ein Video nicht, ersetze einfach
  die ID – die App bettet es beim nächsten Laden ein.
- Ohne `video` (z.B. einfache Dehnungen) wird kein Video-Button gezeigt.

Felder ändern oder Tage ergänzen – die App übernimmt es automatisch beim nächsten Laden.
Bei Änderungen an den App-Dateien die Cache-Version in `sw.js` hochzählen (zuletzt `kb-coach-v3`).

## Daten / Reset

Alle Einträge liegen im `localStorage` des Browsers. „Alle Einträge löschen"
findest du im Tab **Verlauf**.
