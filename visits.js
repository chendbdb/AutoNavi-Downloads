(() => {
  'use strict';
  const origin = 'https://0tttt.com';
  if (location.origin !== origin) return;
  const pages = [
    ['/', '首页'], ['/flash.html', '网页烧录'],
    ['/wiring.html', '硬件接线'], ['/broadcast.html', '广播报文'], ['/led.html', 'LED 屏幕']
  ];
  const path = location.pathname === '/index.html' ? '/' : location.pathname;
  if (!pages.some(([url]) => url === path)) return;

  const api = 'https://events.vercount.one/api/v2/log';
  const flag = 'vercount_uv_0tttt_com';
  const number = new Intl.NumberFormat('zh-CN');
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  async function query(page, record = false) {
    const url = origin + page;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    try {
      const options = {
        signal: controller.signal, credentials: 'omit', cache: 'no-store',
        referrerPolicy: 'no-referrer'
      };
      let endpoint = api;
      let fresh = false;
      if (record) {
        try { fresh = !document.cookie.split(/;\s*/).includes(flag + '=1'); } catch {}
        options.method = 'POST';
        options.headers = { 'Content-Type': 'application/json' };
        options.body = JSON.stringify({url, isNewUv: fresh});
      } else {
        endpoint += '?url=' + encodeURIComponent(url);
      }
      const response = await fetch(endpoint, options);
      if (!response.ok) return null;
      const {status, data} = await response.json();
      if (status !== 'success' || !data || ![data.site_pv, data.site_uv, data.page_pv].every(valid)) return null;
      if (fresh) {
        try { document.cookie = flag + '=1; Path=/; Max-Age=31536000; SameSite=Lax; Secure'; } catch {}
      }
      return data;
    } catch {
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }

  const el = id => document.getElementById('visit-' + id);
  const refresh = el('refresh');
  const initial = query(path, true);
  if (!refresh) return;
  const rows = pages.map(([, name]) => {
    const row = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = name;
    const track = document.createElement('span');
    track.className = 'visit-track';
    track.setAttribute('aria-hidden','true');
    const fill = document.createElement('i');
    track.append(fill);
    const total = document.createElement('strong');
    total.textContent = '—';
    row.append(label, track, total);
    el('bars').append(row);
    return {row, fill, total};
  });

  async function render(first) {
    refresh.disabled = true;
    el('status').textContent = '正在读取统计数据…';
    const values = await Promise.all(pages.map(([url]) => first && url === path
      ? initial.then(result => result || query(url)) : query(url)));
    const available = values.filter(Boolean);
    const site = available.sort((a,b) => b.site_pv - a.site_pv)[0];
    el('pv').textContent = site ? number.format(site.site_pv) : '—';
    el('uv').textContent = site ? number.format(site.site_uv) : '—';
    el('avg').textContent = site?.site_uv ? (site.site_pv / site.site_uv).toFixed(2) : '—';
    const peak = Math.max(1, ...available.map(v => v.page_pv));
    rows.forEach(({row, fill, total}, i) => {
      const result = values[i];
      row.toggleAttribute('data-missing', !result);
      total.textContent = result ? number.format(result.page_pv) : '—';
      fill.style.width = (result ? 100 * result.page_pv / peak : 0) + '%';
    });
    el('status').textContent = !site ? '统计服务暂时不可用，请稍后刷新。'
      : available.length < pages.length ? '部分页面数据暂不可用，以横线标记。'
      : '更新于 ' + new Date().toLocaleTimeString('zh-CN') + ' · 单位为次';
    refresh.disabled = false;
  }

  refresh.hidden = false;
  refresh.addEventListener('click', () => render(false));
  render(true);
})();
