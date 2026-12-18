# TCG Beta: Trigun gegen TMNT

Eigenes Sammelkartenspiel im Browser. Läuft auf Handy, iPad und PC.

- **Online gegen Freunde:** Raum erstellen, Code oder Link schicken, Freund tritt bei. Der Server verwaltet die Partie, die gegnerische Hand und verdeckte Karten bleiben verdeckt.
- **Gegen KI**, **KI gegen KI** und **Simulation** zum Testen der Balance
- **Decks:** alle Karten der beiden Starterdecks ansehen

## Lokal starten

```bash
npm install
npm start
```

Dann im Browser `http://localhost:3000` öffnen. Für ein Online-Spiel im eigenen WLAN können Freunde `http://<IP-deines-Rechners>:3000` öffnen.

## Auf Render veröffentlichen (kostenlos)

1. Diesen Ordner in ein GitHub-Repository hochladen.
2. Auf [render.com](https://render.com) mit GitHub anmelden.
3. **New → Blueprint** wählen und das Repository auswählen. Render liest die Datei `render.yaml` und richtet alles ein. Alternativ **New → Web Service** mit Build-Befehl `npm install` und Start-Befehl `node server.js`.
4. Nach dem Deploy bekommst du eine Adresse wie `https://tcg-beta.onrender.com`. Die schickst du deinen Freunden.

Hinweis zum kostenlosen Plan: Nach 15 Minuten ohne Aktivität schläft der Server ein. Der erste Aufruf danach dauert etwa eine Minute. Laufende Räume gehen dabei verloren.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `server.js` | Server mit Räumen (WebSocket) |
| `public/engine.js` | Spielregeln und alle Karten |
| `public/ai.js` | Computer-Gegner |
| `public/host.js` | Führt eine Partie und erzeugt die Ansicht je Spieler (läuft auf Server und im Browser) |
| `public/client.js` | Oberfläche |
| `public/cards/` | Kartenbilder (groß und klein in `s/`) |
| `test_host.js` | Stresstest: 40 Zufallspartien, prüft auch, dass keine verdeckten Infos durchsickern |

Neue Karten oder Regeln werden in `public/engine.js` geändert. Online und offline nutzen dieselbe Engine.
