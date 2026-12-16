'use strict';
(async () => {
  const ipv = document.getElementById('ipv');
  const proto = document.getElementById('proto');
  const action = document.getElementById('action');
  const allInfo = document.getElementById('all-info');
  const runbtn = document.getElementById('run-btn');
  const output = document.getElementById('output');
  const target = document.getElementById('target');
  const instance = document.getElementById('instance');
  const instanceList = await (await fetch('/instances.json')).json()
  if (Array.isArray(instanceList) &&  instanceList.length > 0) instance.innerHTML = '';
  for (const e of instanceList) {
    const el = document.createElement('option');
    el.value = e.href;
    el.textContent = `${e.name} (${e.href})`;
    instance.appendChild(el);
  }
  const urlparams = new URLSearchParams(window.location.search);
  const setSelectValue = (select, value) => { if (value && [...select.options].some(option => option.value === value)) select.value = value; };
  setSelectValue(instance, urlparams.get('instance'));
  setSelectValue(action, urlparams.get('action'));
  setSelectValue(ipv, urlparams.get('ipv'));
  setSelectValue(proto, urlparams.get('proto'));
  target.value = urlparams.get('target');
  const paramall = urlparams.get('all');
  if (paramall === 'true' || Number(paramall) > 0) allInfo.checked = true;
  const onactionchang = () => {
    const v = action.value;
    ipv.style.display = (v === 'broute' || v === 'proto' || v === 'topology' || v === 'dig') ? 'none' : '';
    proto.style.display = v === 'trace' ? '' : 'none';
    allInfo.parentElement.style.display = (v === 'broute' || v === 'proto') ? '' : 'none'
  };
  onactionchang();
  action.addEventListener('change', onactionchang);
  const onbtnclk = async () => {
    const params = {
      action: action.value,
      ipv: ipv.value,
      target: target.value,
      all: allInfo.checked
    };
    runbtn.disabled = true;
    output.innerHTML = '<span class="loading">Running...</span>';
    try {
      const response = await fetch(`${instance.value}/cgi-bin/lgmain?${Object.entries(params).map(([b,c])=>encodeURIComponent(b)+'='+encodeURIComponent(c)).join('&')}`);
      const text = await response.text();
      if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
      output.textContent = text;
    } catch (err) {
      output.innerHTML = `<span style="color: #ef4444;">Error: ${err.message}</span>`;
    } finally {
      runbtn.disabled = false;
    }
  };
  runbtn.addEventListener('click', onbtnclk);
  target.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') onbtnclk();
  });
})();
