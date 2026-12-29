# SmartMarket prototype

## Run
Unzip, then double-click `index.html`. No server or API key needed.
An internet connection is needed for charts, icons and QR codes (loaded from cdnjs).
For voice input use Chrome or Edge and allow the microphone. If it fails when opened as a file,
run `python -m http.server` in this folder and open http://localhost:8000.

## Files
- `js/store.js` shared data, sample history, localStorage
- `js/parser.js` simulated language parser (swap for a real LLM here; keep API keys on a server)
- `js/app.js` screens, forms, forecast
- `css/style.css` design

## Demo script
1. Overview, then Management: add, edit and delete a product (Delete asks for a second click).
2. Record a sale and a purchase; watch stock change.
3. AI Assistant: "We received 50 bottles of milk today from supplier Al Amal." Edit, then Confirm or Cancel.
4. AI Forecast: switch between 7 and 30 days. Refresh to show data persists.

To restore the sample data, run `localStorage.clear()` in the browser console and refresh.

## Limits
Forecasts and history are illustrative. QR scanning is simulated. The parser understands simple English.
The premium section is not access-controlled.
