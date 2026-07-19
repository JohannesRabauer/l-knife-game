# Insel-Abenteuer

Ein kleines Survival-Spiel für Kinder, direkt im Browser – für Handy und Desktop.

## Worum geht's?

Du landest als kleine Figur auf einer winzigen Insel. Jedes Mal, wenn du am
Lagerfeuer **schläfst**, bricht ein neuer Tag an: Die Insel wird größer, du
wächst ein Stück, und es warten neue Gefahren. Auf der Insel treiben sich
Geister und Skelette herum – und ab und zu der gefürchtete **Eis-Tyrann**,
ein mächtiger, eigens gestalteter Endgegner.

Am Anfang hast du nur eine Flasche als Waffe. Besiege Monster, um bessere
Waffen zu finden: Holzschwert → Eisenschwert → Silberschwert →
Kristallschwert.

Das Spiel läuft endlos weiter – die Insel und die Gefahren wachsen immer
weiter mit dir mit.

## Steuerung

- **Handy:** Joystick unten links zum Laufen, roter Knopf unten rechts zum
  Angreifen. In Lagerfeuer-Nähe erscheint ein "🔥 Schlafen"-Knopf.
- **Desktop:** Pfeiltasten oder WASD zum Laufen, Leertaste zum Angreifen.

Der Fortschritt wird automatisch im Browser gespeichert (`localStorage`).

## Lokal spielen

Da alles reines HTML/JavaScript ist (Phaser wird per CDN geladen), reicht
ein einfacher statischer Webserver, zum Beispiel:

```bash
python -m http.server 8080
```

und dann `http://localhost:8080` im Browser öffnen.

## Deployment

Bei jedem Push auf `main` baut eine GitHub Action (`.github/workflows/deploy.yml`)
die Seite automatisch neu und veröffentlicht sie über GitHub Pages.

**Einmalig einzurichten:** In den Repository-Settings unter **Pages** die
Quelle auf **"GitHub Actions"** stellen.
