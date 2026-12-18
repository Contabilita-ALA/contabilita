# Sorgenti dell'app

- `src/index.html` è lo scheletro; ogni riga `<!--@include percorso-->` viene sostituita dal file in `src/`.
- `src/css/` stili, `src/js/` codice, in ordine di caricamento (il numero davanti al nome decide l'ordine).
- `python3 tools/build.py` ricompone `index.html` (quello pubblicato da GitHub Pages).
- Non modificare `index.html` a mano: modifica i sorgenti e rilancia la build.
- `tools/dividi.py` è servito una volta sola (18/12/2026) per dividere il vecchio file unico.
