// "Scan QR" choice inside the pop-up forms. QR text is "SKU|product name" (see showQR).
let scanner = null;
function stopScan() {
  const s = scanner; scanner = null;
  if (s?.isScanning) s.stop().catch(() => {});
}
function addScanner(form, onCode) {
  const box = document.createElement('div');
  box.innerHTML = `<div class="row"><button type="button" class="gold"><i class="fa-solid fa-qrcode"></i> Scan QR</button></div><div hidden>
    <div id="reader"></div><p class="mute" id="scanmsg"></p>
    <label>Or upload a QR image<input type="file" accept="image/*"></label>
    <label>Or simulate a scan (prototype)<select><option value="">Choose a product QR</option>${P().map(p => `<option value="${esc(p.sku + '|' + p.name)}">${esc(p.name)}</option>`).join('')}</select></label><br></div>`;
  form.before(box);
  const panel = box.lastElementChild, msg = box.querySelector('#scanmsg');
  const found = text => {
    stopScan(); panel.hidden = true;
    const [sku, ...rest] = text.split('|');
    onCode(sku, rest.join('|'));
  };
  box.querySelector('button').onclick = async () => {
    stopScan(); panel.hidden = !panel.hidden;
    if (panel.hidden) return;
    if (!window.Html5Qrcode) return msg.textContent = 'Camera scanning needs an internet connection. Use the simulated scan.';
    const s = scanner = new Html5Qrcode('reader');
    msg.textContent = 'Point the camera at a product QR code.';
    try {
      await s.start({ facingMode: 'environment' }, { fps: 10, qrbox: 180 }, text => { if (scanner === s) found(text); });
      if (scanner !== s) s.stop().catch(() => {});
    } catch { msg.textContent = 'Camera not available. Upload an image or use the simulated scan.'; }
  };
  box.querySelector('input').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    if (!window.Html5Qrcode) return toast('Reading images needs an internet connection.');
    const s = scanner; scanner = null;
    try {
      if (s?.isScanning) await s.stop();
      found(await new Html5Qrcode('reader').scanFile(file, false));
    } catch { toast('No QR code found in that image.'); }
  };
  box.querySelector('select').onchange = e => e.target.value && found(e.target.value);
}
document.querySelector('#modal').addEventListener('close', stopScan);
