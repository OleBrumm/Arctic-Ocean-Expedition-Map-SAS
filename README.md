# Beskrivelse
Dette prosjektet er en nettside for visualisering av forsknings tokt med et interaktiv kart over det arktiske havet. Prosjektet er gjort i samarbeid med Synaptic Arctic Survey (SAS). De har data fra en rekke båter som har kjørt forskjellige tokt rundt nordpolen. Hensikten med denne forskningen er å undersøke klimaendringer i det arktiske havet. Prosjektet består av en frontend (index.html og main.js) og en backend (dataprep.ipynb og extract_cruise.ipynb) som kan kjøres med app.py.

# Oppsett
Krav: Python 3.x
Nødvendige pakker installeres ved å kjøre:

```bash
pip install -r requirements.txt
```

# API Token
I toppen av main.js må du legge inn en gyldig API-token for å kunne vise globusen. Sørg for å ha en API-nøkkel og erstatte 'API-Token' i main.js

Linje 1 i main.js:
```javascript
Cesium.Ion.defaultAccessToken = 'API-Token';
``` 

# Kjøring
For å kjøre prosjektet kjør app.py eller kjør følgende kommando i terminalen:

```bash
python app.py
```
Åpne en nettleser og gå til http://localhost:5000 for å bruke nettsiden eller ctrl + venstre klikk på linken som dukker opp i terminalen.
