import { api } from './api.js';
import { SERVICIOS } from './datos/servicios.js';

const AJUSTES_INICIALES = {
  modo: 'usuario',
  inicioTitulo: 'Te damos la bienvenida a la biblioteca',
  inicioTexto: 'Encuentra las áreas de la Biblioteca de la Alameda y aprende a usar sus servicios desde tu teléfono.',
  popup: { habilitado: false, titulo: '', texto: '', frecuencia: 'cada_visita' },
  servicioOverrides: {},
  actualizadoEn: '',
};

const dialogo = document.createElement('dialog');
dialogo.className = 'admin-dialog';
dialogo.setAttribute('aria-labelledby', 'admin-titulo');
document.body.append(dialogo);

function mensajeEn(form, texto) {
  const salida = form.querySelector('[data-admin-error]');
  salida.textContent = texto || '';
  salida.hidden = !texto;
}

function mostrarLogin() {
  dialogo.innerHTML = `
    <div class="admin-panel admin-panel--login">
      <button class="admin-cerrar" type="button" data-cerrar aria-label="Cerrar">×</button>
      <p class="admin-eyebrow">Acceso privado</p>
      <h2 id="admin-titulo">Administrar el sitio</h2>
      <p>Ingresa la contraseña configurada en el archivo .env.</p>
      <form data-login class="admin-form">
        <label class="admin-field">Contraseña de administración
          <input name="password" type="password" autocomplete="current-password" required>
        </label>
        <p class="admin-error" data-admin-error role="alert" hidden></p>
        <button class="boton boton--primario" type="submit">Entrar</button>
      </form>
    </div>`;
  dialogo.querySelector('[data-cerrar]').addEventListener('click', () => dialogo.close());
  dialogo.querySelector('[data-login]').addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const form = evento.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    mensajeEn(form, '');
    try {
      await api.adminLogin(new FormData(form).get('password'));
      const { configuracion } = await api.adminConfiguracion();
      mostrarPanel(configuracion);
    } catch (err) {
      mensajeEn(form, err.message || 'No se pudo iniciar sesión.');
      button.disabled = false;
    }
  });
}

let aplicarConfiguracion = () => {};
let modoFestivoActual = null;

export function aplicarDecoracionTemporada(modo) {
  if (modo === modoFestivoActual) return;
  document.querySelector('.papel-picado')?.remove();
  document.querySelector('.fiesta-confeti')?.remove();
  document.querySelector('.pendones-temporada')?.remove();
  document.querySelector('.efecto-temporada')?.remove();
  modoFestivoActual = modo;
  const temporadas = {
    navideno: { colores: ['#17613a', '#a82232', '#d2ad58', '#fff8e8'], iconos: ['❄', '★', '❄', '★'] },
    muertos: { colores: ['#e87524', '#6b3f82', '#e7bd48', '#312139'], iconos: ['🌼', '🕯️', '🌼', '✦'] },
    libro: { colores: ['#173c5a', '#a23e48', '#d6ad52', '#f7f0dd'], iconos: ['📖', '✦', '📚', '✦'] },
    ninos: { colores: ['#168aad', '#ef476f', '#ffd166', '#7b2cbf', '#06a77d'], iconos: ['⭐', '🎈', '🌈', '☀'] },
    halloween: { colores: ['#542b75', '#e96a1b', '#24192d', '#f0bd43'], iconos: ['🎃', '👻', '🦇', '🕸'] },
  };
  if (temporadas[modo]) {
    const pendones = document.createElement('div');
    pendones.className = 'pendones-temporada';
    pendones.setAttribute('aria-hidden', 'true');
    const temporada = temporadas[modo];
    for (let indice = 0; indice < 22; indice += 1) {
      const pieza = document.createElement('span');
      pieza.textContent = temporada.iconos[indice % temporada.iconos.length];
      pieza.style.setProperty('--pendon-color', temporada.colores[indice % temporada.colores.length]);
      pieza.style.setProperty('--pendon-delay', `${(indice % 7) * -0.29}s`);
      pendones.append(pieza);
    }
    document.body.append(pendones);
    reproducirEfectoTemporada(modo);
    return;
  }
  if (modo !== 'patrio') return;

  const guirnalda = document.createElement('div');
  guirnalda.className = 'papel-picado';
  guirnalda.setAttribute('aria-hidden', 'true');
  const colores = ['#006847', '#fffdf7', '#ce1126'];
  for (let indice = 0; indice < 22; indice += 1) {
    const pieza = document.createElement('span');
    pieza.style.setProperty('--papel-color', colores[indice % colores.length]);
    pieza.style.setProperty('--papel-delay', `${(indice % 7) * -0.31}s`);
    guirnalda.append(pieza);
  }
  document.body.append(guirnalda);

  const lluvia = document.createElement('div');
  lluvia.className = 'fiesta-confeti';
  lluvia.setAttribute('aria-hidden', 'true');
  const coloresConfeti = ['#006847', '#fffdf7', '#ce1126', '#d3a52c'];
  for (let indice = 0; indice < 28; indice += 1) {
    const pieza = document.createElement('span');
    pieza.style.setProperty('--confeti-x', `${(indice * 47) % 101}vw`);
    pieza.style.setProperty('--confeti-drift', `${((indice * 37) % 121) - 60}px`);
    pieza.style.setProperty('--confeti-delay', `${(indice % 8) * 0.11}s`);
    pieza.style.setProperty('--confeti-time', `${2.4 + (indice % 5) * 0.18}s`);
    pieza.style.setProperty('--confeti-color', coloresConfeti[indice % coloresConfeti.length]);
    lluvia.append(pieza);
  }
  document.body.append(lluvia);
  window.setTimeout(() => lluvia.remove(), 3800);
}

function reproducirEfectoTemporada(modo) {
  const efectos = {
    muertos: { clase: 'petalos', iconos: ['🌼', '🌻', '✿'], cantidad: 18 },
    libro: { clase: 'paginas', iconos: ['📖', '📚', '📄'], cantidad: 14 },
    ninos: { clase: 'globos', colores: ['#ef476f', '#ffd166', '#06a77d', '#168aad', '#9b5de5'], cantidad: 14 },
    halloween: { clase: 'murcielagos', iconos: ['🦇'], cantidad: 12 },
  };
  const efecto = efectos[modo];
  if (!efecto) return;

  const capa = document.createElement('div');
  capa.className = `efecto-temporada efecto-temporada--${efecto.clase}`;
  capa.setAttribute('aria-hidden', 'true');
  for (let indice = 0; indice < efecto.cantidad; indice += 1) {
    const pieza = document.createElement('span');
    pieza.style.setProperty('--efecto-x', `${(indice * 47) % 101}vw`);
    pieza.style.setProperty('--efecto-y', `${(indice * 31) % 76}vh`);
    pieza.style.setProperty('--efecto-deriva', `${((indice * 37) % 161) - 80}px`);
    pieza.style.setProperty('--efecto-demora', `${(indice % 7) * 0.12}s`);
    pieza.style.setProperty('--efecto-duracion', `${3.4 + (indice % 5) * 0.2}s`);
    if (efecto.colores) pieza.style.setProperty('--efecto-color', efecto.colores[indice % efecto.colores.length]);
    else pieza.textContent = efecto.iconos[indice % efecto.iconos.length];
    capa.append(pieza);
  }
  document.body.append(capa);
  window.setTimeout(() => capa.remove(), 5200);
}

function mostrarPanel(configuracion) {
  const ajustes = { ...AJUSTES_INICIALES, ...configuracion };
  ajustes.popup = { ...AJUSTES_INICIALES.popup, ...configuracion.popup };
  ajustes.servicioOverrides = { ...configuracion.servicioOverrides };
  dialogo.innerHTML = `
    <div class="admin-panel">
      <div class="admin-panel__cabecera">
        <div><p class="admin-eyebrow">Administración privada</p><h2 id="admin-titulo">Control del sitio</h2><p class="admin-help">Ajusta lo que verán todas las personas que visiten la biblioteca.</p></div>
        <button class="admin-cerrar" type="button" data-cerrar aria-label="Cerrar">×</button>
      </div>
      <form data-settings class="admin-form">
        <div class="admin-tabs" role="tablist" aria-label="Secciones del panel">
          <button class="admin-tab" id="tab-apariencia" role="tab" type="button" data-tab="apariencia" aria-controls="panel-apariencia" aria-selected="true">Apariencia</button>
          <button class="admin-tab" id="tab-popup" role="tab" type="button" data-tab="popup" aria-controls="panel-popup" aria-selected="false">Popup</button>
          <button class="admin-tab" id="tab-inicio" role="tab" type="button" data-tab="inicio" aria-controls="panel-inicio" aria-selected="false">Inicio</button>
          <button class="admin-tab" id="tab-guias" role="tab" type="button" data-tab="guias" aria-controls="panel-guias" aria-selected="false">Guías</button>
        </div>
        <fieldset class="admin-section" id="panel-apariencia" role="tabpanel" aria-labelledby="tab-apariencia" data-tab-panel="apariencia">
          <legend>Modo visual</legend>
          <label class="admin-field">Modo para todos los visitantes
            <select name="modo">
              <option value="usuario">Preferencia de cada visitante</option>
              <option value="claro">Claro</option>
              <option value="oscuro">Oscuro</option>
              <option value="navideno">Navideño</option>
              <option value="patrio">Fiestas patrias</option>
              <option value="muertos">Día de Muertos</option>
              <option value="libro">Día del Libro</option>
              <option value="ninos">Día de las Niñas y los Niños</option>
              <option value="halloween">Halloween</option>
            </select>
          </label>
          <p class="admin-help" data-mode-help></p>
        </fieldset>
        <fieldset class="admin-section" id="panel-inicio" role="tabpanel" aria-labelledby="tab-inicio" data-tab-panel="inicio" hidden>
          <legend>Página de inicio</legend>
          <label class="admin-field">Título<input name="inicioTitulo" maxlength="120" required></label>
          <label class="admin-field">Texto de bienvenida<textarea name="inicioTexto" maxlength="500" rows="3" required></textarea></label>
        </fieldset>
        <fieldset class="admin-section" id="panel-popup" role="tabpanel" aria-labelledby="tab-popup" data-tab-panel="popup" hidden>
          <legend>Popup al abrir la página</legend>
          <label class="admin-check"><input name="popupHabilitado" type="checkbox"> Mostrar popup</label>
          <label class="admin-field">Título<input name="popupTitulo" maxlength="120"></label>
          <label class="admin-field">Mensaje<textarea name="popupTexto" maxlength="1200" rows="3"></textarea></label>
          <label class="admin-field">Frecuencia
            <select name="popupFrecuencia"><option value="cada_visita">En cada visita</option><option value="una_vez">Una sola vez por dispositivo</option></select>
          </label>
        </fieldset>
        <fieldset class="admin-section" id="panel-guias" role="tabpanel" aria-labelledby="tab-guias" data-tab-panel="guias" hidden>
          <legend>Guías de servicios</legend>
          <label class="admin-field">Servicio<select name="servicioId"></select></label>
          <label class="admin-field">Nombre<input name="servicioNombre" maxlength="100" required></label>
          <label class="admin-field">Detalle<input name="servicioDetalle" maxlength="300"></label>
          <label class="admin-field">Ubicación<input name="servicioUbicacion" maxlength="300"></label>
          <label class="admin-field">Resumen<textarea name="servicioResumen" maxlength="1200" rows="3" required></textarea></label>
          <label class="admin-field">Qué se puede hacer (una opción por línea)<textarea name="servicioQueHacer" maxlength="3000" rows="3"></textarea></label>
          <label class="admin-field">Pasos de la guía (uno por línea)<textarea name="servicioPasos" maxlength="5000" rows="5"></textarea></label>
          <label class="admin-field">Nota<input name="servicioNota" maxlength="600"></label>
          <button class="boton boton--secundario" type="button" data-restablecer-guia>Restaurar guía original</button>
        </fieldset>
        <p class="admin-error" data-admin-error role="alert" hidden></p>
        <div class="admin-actions">
          <p class="admin-status" data-admin-status role="status">Los cambios se aplican a todo el sitio.</p>
          <button class="boton boton--primario" type="submit">Guardar cambios</button>
          <button class="boton boton--secundario" type="button" data-salir>Cerrar sesión</button>
        </div>
      </form>
    </div>`;

  const form = dialogo.querySelector('[data-settings]');
  const set = (name, value) => { form.elements[name].value = value ?? ''; };
  set('modo', ajustes.modo);
  const descripcionesModo = {
    usuario: 'Cada visitante conserva su preferencia visual.',
    claro: 'Aplica la paleta clara a todas las páginas.',
    oscuro: 'Aplica la paleta oscura a todas las páginas.',
    navideno: 'Pendones navideños y nieve animada.',
    patrio: 'Papel picado tricolor y una breve lluvia de confeti.',
    muertos: 'Flores de cempasúchil que caen y pendones con velas.',
    libro: 'Libros y páginas que caen mientras giran.',
    ninos: 'Globos de colores que flotan hacia arriba.',
    halloween: 'Murciélagos que cruzan la pantalla entre pendones temáticos.',
  };
  const actualizarDescripcionModo = () => {
    form.querySelector('[data-mode-help]').textContent = `${descripcionesModo[form.elements.modo.value]} Las animaciones respetan la preferencia de movimiento reducido.`;
  };
  form.elements.modo.addEventListener('change', actualizarDescripcionModo);
  actualizarDescripcionModo();
  set('inicioTitulo', ajustes.inicioTitulo);
  set('inicioTexto', ajustes.inicioTexto);
  form.elements.popupHabilitado.checked = ajustes.popup.habilitado;
  set('popupTitulo', ajustes.popup.titulo);
  set('popupTexto', ajustes.popup.texto);
  set('popupFrecuencia', ajustes.popup.frecuencia);

  const tabs = [...dialogo.querySelectorAll('[data-tab]')];
  const paneles = [...dialogo.querySelectorAll('[data-tab-panel]')];
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      for (const item of tabs) item.setAttribute('aria-selected', String(item === tab));
      for (const panel of paneles) panel.hidden = panel.dataset.tabPanel !== tab.dataset.tab;
    });
  }

  const selector = form.elements.servicioId;
  for (const servicio of SERVICIOS) {
    const option = document.createElement('option');
    option.value = servicio.id;
    option.textContent = `${servicio.nombre} (${servicio.id})`;
    selector.append(option);
  }
  const llenarGuia = () => {
    const original = SERVICIOS.find((item) => item.id === selector.value);
    const guia = ajustes.servicioOverrides[selector.value] || original;
    set('servicioNombre', guia.nombre);
    set('servicioDetalle', guia.detalle);
    set('servicioUbicacion', guia.ubicacion);
    set('servicioResumen', guia.resumen);
    set('servicioQueHacer', (guia.queHacer || []).join('\n'));
    set('servicioPasos', (guia.pasos || []).join('\n'));
    set('servicioNota', guia.nota);
  };
  selector.addEventListener('change', llenarGuia);
  llenarGuia();

  dialogo.querySelector('[data-cerrar]').addEventListener('click', () => dialogo.close());
  dialogo.querySelector('[data-restablecer-guia]').addEventListener('click', async () => {
    try {
      const { configuracion: nueva } = await api.borrarAjustesServicio(selector.value);
      ajustes.servicioOverrides = nueva.servicioOverrides;
      llenarGuia();
      aplicarConfiguracion(nueva);
      location.reload();
    } catch (err) { mensajeEn(form, err.message); }
  });
  dialogo.querySelector('[data-salir]').addEventListener('click', async () => {
    await api.adminLogout().catch(() => {});
    dialogo.close();
  });
  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    mensajeEn(form, '');
    const data = new FormData(form);
    const id = data.get('servicioId');
    const servicioActual = SERVICIOS.find((item) => item.id === id);
    const servicio = {
      id,
      nombre: String(data.get('servicioNombre')).trim(),
      detalle: String(data.get('servicioDetalle')).trim(),
      ubicacion: String(data.get('servicioUbicacion')).trim(),
      resumen: String(data.get('servicioResumen')).trim(),
      queHacer: String(data.get('servicioQueHacer')).split('\n').map((item) => item.trim()).filter(Boolean),
      pasos: String(data.get('servicioPasos')).split('\n').map((item) => item.trim()).filter(Boolean),
      nota: String(data.get('servicioNota')).trim(),
    };
    if (!servicio.pasos.length) servicio.pasos = [...(servicioActual.pasos || [])];
    if (!servicio.queHacer.length) servicio.queHacer = [...(servicioActual.queHacer || [])];
    const payload = {
      modo: data.get('modo'),
      inicioTitulo: String(data.get('inicioTitulo')).trim(),
      inicioTexto: String(data.get('inicioTexto')).trim(),
      popup: {
        habilitado: form.elements.popupHabilitado.checked,
        titulo: String(data.get('popupTitulo')).trim(),
        texto: String(data.get('popupTexto')).trim(),
        frecuencia: data.get('popupFrecuencia'),
      },
      servicio,
    };
    try {
      const { configuracion: nueva } = await api.guardarAdminConfiguracion(payload);
      const modoAnterior = ajustes.modo;
      Object.assign(ajustes, nueva);
      aplicarConfiguracion(nueva);
      if (nueva.modo !== modoAnterior) aplicarDecoracionTemporada(nueva.modo);
      const modificado = SERVICIOS.find((item) => item.id === id);
      Object.assign(modificado, servicio);
      mensajeEn(form, '');
      button.textContent = 'Cambios guardados';
      form.querySelector('[data-admin-status]').textContent = 'Guardado. El cambio ya está activo para todos los visitantes.';
      setTimeout(() => { button.textContent = 'Guardar cambios'; }, 1800);
    } catch (err) {
      mensajeEn(form, err.message || 'No se pudieron guardar los cambios.');
    } finally { button.disabled = false; }
  });
}

function mostrarPopup(popup, version) {
  if (!popup?.habilitado || !popup.texto) return;
  const clave = `biblioteca:popup:${version || 'inicial'}`;
  if (popup.frecuencia === 'una_vez') {
    try {
      if (localStorage.getItem(clave)) return;
      localStorage.setItem(clave, 'mostrado');
    } catch { /* si el almacenamiento está bloqueado, se muestra en esta visita */ }
  }
  const dialogoPopup = document.createElement('dialog');
  dialogoPopup.className = 'sitio-popup';
  dialogoPopup.innerHTML = '<form method="dialog"><button class="admin-cerrar" aria-label="Cerrar">×</button></form><p class="admin-eyebrow">Aviso de la biblioteca</p><h2></h2><p class="sitio-popup__texto"></p>';
  dialogoPopup.querySelector('h2').textContent = popup.titulo || 'Aviso';
  dialogoPopup.querySelector('.sitio-popup__texto').textContent = popup.texto;
  document.body.append(dialogoPopup);
  dialogoPopup.showModal();
  dialogoPopup.addEventListener('close', () => dialogoPopup.remove(), { once: true });
}

export function inicializarAdmin(configuracionInicial, onConfig) {
  aplicarConfiguracion = onConfig;
  aplicarDecoracionTemporada(configuracionInicial.modo);
  const abrir = async () => {
    dialogo.showModal();
    dialogo.innerHTML = '<div class="admin-panel admin-loading" role="status"><p class="admin-eyebrow">Panel privado</p><h2 id="admin-titulo">Cargando configuración…</h2><p>Conectando con el sitio.</p></div>';
    try {
      const { configuracion } = await api.adminConfiguracion();
      mostrarPanel(configuracion);
    } catch {
      mostrarLogin();
    }
  };
  document.addEventListener('keydown', (evento) => {
    if ((evento.ctrlKey || evento.metaKey) && evento.altKey && evento.shiftKey && evento.key.toLowerCase() === 'a') {
      evento.preventDefault();
      abrir();
    }
  });
  mostrarPopup(configuracionInicial.popup, configuracionInicial.actualizadoEn);
  dialogo.addEventListener('click', (evento) => {
    if (evento.target === dialogo) dialogo.close();
  });
  dialogo.addEventListener('submit', (evento) => evento.stopPropagation());
}
