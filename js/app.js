/**
 * Rifa a beneficio de Fernanda — Frontend (rifa finalizada)
 *
 * El sorteo ya se realizó: la reserva de números está cerrada y la página solo
 * muestra el agradecimiento, la recaudación final y los ganadores (estáticos en
 * index.html). Este script únicamente carga los totales para el contador.
 */
const API_URL = 'https://script.google.com/macros/s/AKfycbwzY-H78plll9nMB_Ny_LhCnH-CkkPPX9-8z67Ic-X8qxfJmkGLrodR2mWkGIpZDvj6/exec';

// Datos iniciales instantáneos mientras llega la respuesta (lenta) de Apps Script:
// snapshot del repo (lo refresca un GitHub Action) + cache del navegador.
const SNAPSHOT_URL = 'data/snapshot.json';
const CACHE_KEY = 'rifa-fer-data';

const clp = (n) => '$' + Number(n).toLocaleString('es-CL');

let data = null;

// ------------------------------------------------------------------ carga

async function cargarDatos() {
  // Pintado instantáneo: última visita (localStorage) o snapshot del repo.
  const previo = leerCache() || (await leerSnapshot());
  if (previo) {
    data = previo;
    renderProgreso();
    setUpdating(true);
  }

  try {
    const res = await fetch(API_URL);
    const json = await res.json();
    if (!json.ok) throw new Error(json.error || 'Respuesta inválida');
    data = json;
    guardarCache(json);
    renderProgreso();
  } catch (err) {
    if (!data) {
      document.getElementById('faltan').textContent =
        'No pudimos cargar el total recaudado. Recarga la página o inténtalo más tarde.';
    }
    console.error('Error cargando datos:', err);
  } finally {
    setUpdating(false);
  }
}

function leerCache() {
  try {
    const json = JSON.parse(localStorage.getItem(CACHE_KEY));
    return json && json.ok ? json : null;
  } catch {
    return null;
  }
}

function guardarCache(json) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(json));
  } catch {
    /* modo incógnito o storage lleno: seguimos sin cache */
  }
}

async function leerSnapshot() {
  try {
    const res = await fetch(SNAPSHOT_URL, { cache: 'no-cache' });
    if (!res.ok) return null;
    const json = await res.json();
    return json && json.ok ? json : null;
  } catch {
    return null;
  }
}

function setUpdating(visible) {
  document.getElementById('updating').hidden = !visible;
}

// ------------------------------------------------------------------ render

function renderProgreso() {
  const { meta, recaudado } = data;
  const pct = meta > 0 ? Math.round((recaudado / meta) * 100) : 0;

  document.getElementById('recaudado').textContent = clp(recaudado);
  document.getElementById('meta').textContent = clp(meta);
  document.getElementById('porcentaje').textContent = pct + '%';
  document.getElementById('barra-fill').style.width = Math.min(100, pct) + '%';
  document.getElementById('barra').setAttribute('aria-valuenow', pct);
  document.getElementById('faltan').textContent =
    `¡Juntos reunimos ${clp(recaudado)} para Fer! Gracias por tanto cariño 💗`;
}

cargarDatos();
