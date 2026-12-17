# Virtuelle Zahnmedizin – Version 0.5

Eigenständiger modularer WebXR-Forschungsprototyp.

Start:
https://oelerico.github.io/OralSimVR/version05/

Logiktest:
https://oelerico.github.io/OralSimVR/version05/tests/logic.html

## Struktur

- cases: Patienteninformationen und Fallbibliothek
- clinical: Anamnese, Befunde, Planung und Nachsorge
- engine: Simulationszustand, Zeit und Auswertung
- environment: Raum, Avatar, Tablet und Monitore
- audio: Browser-Sprachausgabe
- interaction: Maus und Quest-Controller
- ui: Navigation
- app.js: Start und Verbindung der Module

## Voraussetzungen

HTTPS-Hosting und WebGL-fähiger Browser.
Three.js r160 wird über jsDelivr geladen.
Keine kommerziellen Bibliotheken erforderlich.

## Bedienung

WASD: Bewegung
Maus ziehen: Umsehen
Shift + Ziehen: Tablet verschieben
R: Ausgangsposition
T: Tablet zurücksetzen
Linker Controller Griff: Tablet aufnehmen oder ablegen
Linker Trigger: Tablet zurücksetzen
Rechter Trigger: Auswahl

## Validierungsstatus

Nicht medizinisch freigegeben.
Keine Leitlinienkonformität behauptet.
Alle Patienteninformationen sind fiktiv.
Die Fallauswertung bewertet zunächst dokumentierte Prozesse.
Therapieereignisse und Nachsorge sind vereinfachte Simulationen.
Keine validierte Prognose von Heilung oder Komplikationen.
