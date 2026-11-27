const raiz = document.body.dataset.raiz || '';
const pagina = document.body.dataset.pagina;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url = u => /^(https?:|mailto:|tel:)/.test(u || '') ? esc(u) : '';
const colores = ['#0E3A47', '#6E9C8B', '#B8651B', '#4A6FA5', '#7A4E7E', '#2F7D5B'];
const fmt = (f, o) => new Date(f + 'T12:00').toLocaleDateString('es-MX', o);

// Menú y pie de página compartidos
const enlaces = [['mercado/mercado.html', 'Mercado', 'mercado'], ['cineclub/cineclub.html', 'Cineclub', 'cineclub'], ['enlaces/enlaces.html', 'Enlaces', 'enlaces']];
document.body.insertAdjacentHTML('afterbegin', `<a class="salto" href="#contenido">Saltar al contenido</a><header class="nav"><div class="wrap"><a class="logo" href="${raiz}index.html"><img class="marca" src="${raiz}assets/logos/marca.svg" alt="" width="36" height="36">Conexión Garza</a><button class="menu" type="button" aria-expanded="false" aria-controls="menu">Menú</button><nav aria-label="Principal"><ul id="menu">${enlaces.map(([h, t, p]) => `<li><a href="${raiz}${h}"${p === pagina ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul></nav></div></header>`);
const mb = $('.menu'); mb.onclick = () => { const o = $('.nav').classList.toggle('abierto'); mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Cerrar' : 'Menú'; };
(document.querySelector('main') || document.querySelector('.hero .texto') || document.body).id = 'contenido';
document.body.insertAdjacentHTML('beforeend', `<footer><div class="wrap pie"><div><b class="logo">Conexión Garza</b><p>Un espacio de la comunidad estudiantil para emprender, ver cine y conectar con sus representantes.</p></div><nav aria-label="Secciones"><b>Secciones</b>${enlaces.map(([h, t]) => `<a href="${raiz}${h}">${t}</a>`).join('')}</nav><div><b>Privacidad</b><p>Los datos de contacto se publican con autorización de cada persona.</p></div></div></footer>`);

async function datos(ruta) {
  try { const r = await fetch(raiz + ruta); if (!r.ok) throw 0; return await r.json(); }
  catch { return (window.RESPALDO && window.RESPALDO[ruta]) || null; }
}
const fallo = el => el.innerHTML = '<p class="vacio">No se pudieron cargar los datos. Abre el sitio con un servidor local (por ejemplo, la extensión Live Server de VS Code).</p>';

const LIC = [
  {n: 'Derecho', c: '#1F4E79', e: '⚖️', d: 'Asesoría, contratos y orientación legal.'},
  {n: 'Diseño gráfico', c: '#B8651B', e: '🎨', d: 'Identidad visual, impresos y piezas gráficas.'},
  {n: 'Psicología', c: '#7A4E7E', e: '🧠', d: 'Talleres, orientación y bienestar emocional.'},
  {n: 'Creación de empresas', c: '#2F7D5B', e: '💼', d: 'Planes de negocio, finanzas y mercadotecnia.'}];
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function copiar(t) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(t);
  const x = document.createElement('textarea'); x.value = t; document.body.append(x); x.select(); document.execCommand('copy'); x.remove();
}
function contacto(p) {
  let d = $('#contacto');
  if (!d) {
    document.body.insertAdjacentHTML('beforeend', '<dialog id="contacto" aria-labelledby="ctit"><form method="dialog"><button class="cerrar" aria-label="Cerrar">×</button></form><h2 id="ctit"></h2><p class="meta" id="csub"></p><ul id="cvias"></ul><p class="meta" id="caviso" aria-live="polite"></p></dialog>');
    d = $('#contacto');
    d.addEventListener('click', e => {
      if (e.target === d) d.close();
      const b = e.target.closest('[data-copiar]');
      if (b) { copiar(b.dataset.copiar); $('#caviso').textContent = 'Copiado: ' + b.dataset.copiar; }
    });
  }
  const num = String(p.whatsapp || '').replace(/\D/g, ''), ig = String(p.instagram || '').replace(/[^A-Za-z0-9._]/g, '');
  const vias = [['WhatsApp', p.whatsapp, num && 'https://wa.me/' + (num.length === 10 ? '52' + num : num)], ['Instagram', p.instagram, ig && 'https://instagram.com/' + ig], ['Correo', p.correo, p.correo && 'mailto:' + p.correo], ['Sitio', p.contacto, url(p.contacto)]].filter(v => v[1]);
  $('#ctit').textContent = p.nombre; $('#csub').textContent = p.producto; $('#caviso').textContent = '';
  $('#cvias').innerHTML = vias.length ? vias.map(([t, v, h]) => `<li><div><b>${t}</b><span>${esc(v)}</span></div><button type="button" data-copiar="${esc(v)}">Copiar</button>${h ? `<a href="${esc(h)}" target="_blank" rel="noopener">Abrir</a>` : ''}</li>`).join('') : '<li>Este negocio aún no tiene datos de contacto.</li>';
  d.showModal();
}

async function mercado() {
  const el = $('#lista'), todos = await datos('mercado/emprendimientos.json');
  if (!todos) return fallo(el);
  const lista = todos.filter(p => p.activo !== false);
  const extra = [...new Set(lista.map(p => p.licenciatura))].filter(n => !LIC.some(l => l.n === n)).map(n => ({n, c: '#4B6469', e: '•', d: ''}));
  const grupos = [...LIC, ...extra];
  let sel = grupos.find(g => slug(g.n) === location.hash.slice(1))?.n || 'Todos', q = '', mas = {};
  const cuenta = n => lista.filter(p => n === 'Todos' || p.licenciatura === n).length;
  $('#filtros').innerHTML = `<input id="buscar" type="search" placeholder="Buscar negocio o servicio" aria-label="Buscar"><div class="chips">` + ['Todos', ...grupos.map(g => g.n)].map(n => `<button class="chip" data-lic="${esc(n)}">${esc(n)} (${cuenta(n)})</button>`).join('') + '</div>';
  const tarjeta = (p, g) => `<article class="prod"><div class="foto" style="background:${g.c}">${p.imagen ? `<img src="${raiz}${esc(p.imagen)}" alt="${esc(p.producto)}" loading="lazy" decoding="async">` : esc(p.nombre[0])}</div><div class="info"><small>${esc(p.categoria || '')}</small><h3>${esc(p.nombre)}</h3><p>${esc(p.producto)}</p>${p.descripcion ? `<p class="meta">${esc(p.descripcion)}</p>` : ''}${p.precio ? `<span class="precio">${esc(p.precio)}</span>` : ''}<button class="btn" type="button" data-id="${esc(p.id)}">Contactar</button></div></article>`;
  const pintar = () => {
    document.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.lic === sel));
    const resumen = sel === 'Todos' && !q;
    const html = grupos.filter(g => sel === 'Todos' || g.n === sel).map(g => {
      const f = lista.filter(p => p.licenciatura === g.n && (p.nombre + p.producto + (p.descripcion || '')).toLowerCase().includes(q));
      if (!f.length) return '';
      const n = resumen ? 6 : (mas[g.n] || 12), resto = f.length - n;
      const boton = resto <= 0 ? '' : resumen ? `<button class="btn claro mas" type="button" data-ver="${esc(g.n)}">Ver los ${f.length} de ${esc(g.n)}</button>` : `<button class="btn claro mas" type="button" data-mas="${esc(g.n)}">Mostrar más (${resto})</button>`;
      return `<section class="lic" style="--c:${g.c}"><h2>${g.e} ${esc(g.n)}</h2><p>${esc(g.d)} <span class="cuenta">${f.length} emprendimientos</span></p><div class="grid">${f.slice(0, n).map(p => tarjeta(p, g)).join('')}</div>${boton}</section>`;
    }).join('');
    el.innerHTML = html || '<p class="vacio">No hay emprendimientos que coincidan. Prueba con otra licenciatura o palabra.</p>';
  };
  const elegir = n => { sel = n; mas = {}; history.replaceState(null, '', sel === 'Todos' ? location.pathname : '#' + slug(sel)); pintar(); };
  $('#filtros').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) elegir(b.dataset.lic); });
  $('#buscar').addEventListener('input', e => { q = e.target.value.toLowerCase(); mas = {}; pintar(); });
  el.addEventListener('click', e => {
    const c = e.target.closest('[data-id]'); if (c) return contacto(lista.find(p => String(p.id) === c.dataset.id));
    const v = e.target.closest('[data-ver]'); if (v) { elegir(v.dataset.ver); scrollTo({top: $('#filtros').getBoundingClientRect().top + scrollY - 90}); return; }
    const m = e.target.closest('[data-mas]'); if (m) { const k = m.dataset.mas; mas[k] = (mas[k] || 12) + 12; pintar(); $(`[data-mas="${CSS.escape(k)}"]`)?.focus({preventScroll: true}); }
  });
  pintar();
}

const dia = (f, h) => new Date(f + 'T' + h);
function ics(p) {
  const ini = dia(p.fecha, p.hora), fin = new Date(ini.getTime() + (parseInt(p.duracion) || 120) * 6e4), c = t => String(t).replace(/[,;]/g, '\\$&');
  const z = d => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00';
  const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'DTSTART:' + z(ini), 'DTEND:' + z(fin), 'SUMMARY:' + c('Cineclub: ' + p.titulo), 'LOCATION:' + c(p.lugar), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([txt], {type: 'text/calendar'})); l.download = 'cineclub.ics'; l.click();
}

async function cineclub() {
  const el = $('#lista'), lista = await datos('cineclub/cartelera.json');
  if (!lista) return fallo(el);
  const ahora = Date.now(), ord = [...lista].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const prox = ord.filter(p => dia(p.fecha, p.hora) >= ahora), pas = ord.filter(p => dia(p.fecha, p.hora) < ahora).reverse();
  const falta = p => { const n = Math.ceil((dia(p.fecha, p.hora) - ahora) / 864e5); return n <= 0 ? 'Es hoy' : n === 1 ? 'Es mañana' : `Faltan ${n} días`; };
  const meta = p => [p.genero, p.duracion].filter(Boolean).map(esc).join(' · ') + (p.entrada ? ` · Entrada: ${esc(p.entrada)}` : '');
  const boleto = p => `<article class="boleto"><div class="talon"><b>${fmt(p.fecha, {day: 'numeric'})}</b>${fmt(p.fecha, {month: 'short'})}</div>${p.cartel ? `<img src="${raiz}${esc(p.cartel)}" alt="Cartel de ${esc(p.titulo)}" loading="lazy">` : '<span></span>'}<div><h3>${esc(p.titulo)}</h3><p class="meta">${esc(p.hora)} h · ${esc(p.lugar)}</p><p class="meta">${meta(p)}</p><p>${esc(p.sinopsis)}</p></div></article>`;
  const [d, ...resto] = prox;
  const dest = d ? `<section class="destacada">${d.cartel ? `<img class="cartel" src="${raiz}${esc(d.cartel)}" alt="Cartel de ${esc(d.titulo)}">` : ''}<div><span class="falta">${falta(d)}</span><h2>${esc(d.titulo)}</h2><p class="meta">${fmt(d.fecha, {weekday: 'long', day: 'numeric', month: 'long'})} · ${esc(d.hora)} h · ${esc(d.lugar)}</p><p class="meta">${meta(d)}</p><p>${esc(d.sinopsis)}</p><div class="acciones"><button class="btn" type="button" data-ics="${ord.indexOf(d)}">Agregar al calendario</button><a class="btn claro" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Cineclub: ${d.titulo}, ${fmt(d.fecha, {weekday: 'long', day: 'numeric', month: 'long'})} a las ${d.hora} h en ${d.lugar}.`)}">Compartir por WhatsApp</a></div></div></section>` : '<p class="vacio">No hay funciones próximas. Vuelve pronto.</p>';
  el.innerHTML = dest + (resto.length ? '<h2 class="sub">Más funciones</h2>' + resto.map(boleto).join('') : '') + (pas.length ? `<details class="pasadas"><summary>Funciones anteriores (${pas.length})</summary>${pas.map(boleto).join('')}</details>` : '');
  el.addEventListener('click', e => { const b = e.target.closest('[data-ics]'); if (b) ics(ord[b.dataset.ics]); });
}

const colArea = n => n === 'Bachillerato' ? '#C2493D' : (LIC.find(l => l.n === n)?.c || '#0E3A47');
const avatar = r => r.foto ? `<img src="${raiz}${esc(r.foto)}" alt="">` : `<i>${esc(r.nombre.split(' ').map(x => x[0]).slice(0, 2).join(''))}</i>`;

async function enlacesPag() {
  const el = $('#lista'), lista = await datos('enlaces/representantes.json');
  if (!lista) return fallo(el);
  el.innerHTML = lista.map((r, i) => `<article class="rep" id="rep-${i}" style="--c:${colArea(r.area)}"><div class="avatar">${avatar(r)}</div><div><small class="area">${esc(r.area || '')}</small><h3>${esc(r.nombre)}</h3><small>${esc(r.cargo || '')}</small>${r.telefono ? `<a href="tel:${esc(r.telefono)}">${esc(r.telefono)}</a>` : ''}${r.correo ? `<a href="mailto:${esc(r.correo)}">${esc(r.correo)}</a>` : ''}</div></article>`).join('');
  const st = $('#escenario'), lin = $('#lineas'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nodos = lista.map((r, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'nodo'; b.style.setProperty('--c', colArea(r.area));
    b.innerHTML = `${avatar(r)}<span>${esc(r.area || r.nombre)}</span>`; b.title = r.nombre;
    b.onclick = () => { const c = $('#rep-' + i); c.scrollIntoView({behavior: quieto ? 'auto' : 'smooth', block: 'center'}); c.classList.add('resalta'); setTimeout(() => c.classList.remove('resalta'), 1800); };
    st.append(b); return b;
  });
  const colocar = () => {
    const W = st.clientWidth, H = st.clientHeight, R = W < 500 ? Math.min(W * .355, H * .34) : Math.min(W, H) * .34;
    const pts = nodos.map((b, i) => { const t = 2 * Math.PI * i / nodos.length, x = W / 2 + R * Math.sin(t), y = H / 2 - R * Math.cos(t); b.style.transform = `translate(${x - b.offsetWidth / 2}px,${y - b.offsetHeight / 2}px)`; return [x, y]; });
    lin.setAttribute('viewBox', `0 0 ${W} ${H}`);
    lin.innerHTML = pts.map(([x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return `<line x1="${W / 2}" y1="${H / 2}" x2="${x}" y2="${y}"/><line x1="${x}" y1="${y}" x2="${u}" y2="${v}"/>`; }).join('');
  };
  colocar(); addEventListener('resize', colocar);
}

async function inicio() {
  const hero = $('#hero'), sv = hero.querySelector('.escena');
  const ajustar = () => { sv.setAttribute('viewBox', innerWidth < 760 ? '600 100 600 600' : '0 0 1200 700'); sv.setAttribute('preserveAspectRatio', 'xMaxYMax slice'); };
  ajustar(); addEventListener('resize', ajustar);
  const frases = {amanecer: 'Amanece en la laguna', dia: 'Es de día en la laguna', atardecer: 'Atardece en la laguna', noche: 'Es de noche en la laguna'};
  const poner = () => { const h = new Date().getHours(), m = h < 5 ? 'noche' : h < 8 ? 'amanecer' : h < 17 ? 'dia' : h < 20 ? 'atardecer' : 'noche'; if (hero.dataset.momento !== m) hero.dataset.momento = m; $('#pista').textContent = frases[m] + '. Toca a la garza para saludarla.'; };
  poner(); setInterval(poner, 6e4);
  const g = $('#garza'), saludo = () => {
    g.classList.remove('reverencia'); void g.offsetWidth; g.classList.add('reverencia');
    document.querySelectorAll('.onda').forEach(o => { o.style.animation = 'none'; void o.getBoundingClientRect(); o.style.animation = ''; });
  };
  g.addEventListener('click', saludo);
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); saludo(); } });
  const [l, m, c] = await Promise.all([datos('cineclub/cartelera.json'), datos('mercado/emprendimientos.json'), datos('enlaces/representantes.json')]);
  const act = m ? m.filter(x => x.activo !== false) : [];
  if (m && c) $('#cifras').innerHTML = [[act.length, 'emprendimientos'], [new Set(act.map(x => x.licenciatura)).size, 'licenciaturas'], [l ? l.length : 0, 'funciones de cine'], [c.length, 'representantes']].map(([v, t]) => `<div><b>${v}</b><span>${t}</span></div>`).join('');
  $('#licenciaturas').innerHTML = LIC.map(x => `<a class="tile" style="--c:${x.c}" href="mercado/mercado.html#${slug(x.n)}"><span class="ico">${x.e}</span><h3>${esc(x.n)}</h3><p>${esc(x.d)}</p><span class="n">${act.filter(p => p.licenciatura === x.n).length} emprendimientos</span></a>`).join('');
  const ahora = Date.now(), p = l && [...l].sort((a, b) => a.fecha.localeCompare(b.fecha)).find(x => new Date(x.fecha + 'T' + x.hora) >= ahora);
  if (p) {
    const d = Math.ceil((new Date(p.fecha + 'T' + p.hora) - ahora) / 864e5);
    $('#cine-prox').innerHTML = `<span class="falta">${d <= 0 ? 'Es hoy' : d === 1 ? 'Es mañana' : `Faltan ${d} días`}</span><br><b>${esc(p.titulo)}</b><br>${fmt(p.fecha, {weekday: 'long', day: 'numeric', month: 'long'})} · ${esc(p.hora)} h · ${esc(p.lugar)}`;
    if (p.cartel) $('#cine-cartel').innerHTML = `<img src="${raiz}${esc(p.cartel)}" alt="Cartel de ${esc(p.titulo)}">`;
  }
  if (c) $('#avatares').innerHTML = c.slice(0, 6).map(x => `<span title="${esc(x.nombre)}">${avatar(x)}</span>`).join('') + `<b class="cuantos">${c.length} representantes</b>`;
}

({ mercado, cineclub, enlaces: enlacesPag, inicio })[pagina]?.();
