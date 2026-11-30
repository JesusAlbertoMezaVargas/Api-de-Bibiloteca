// Estado del cliente: preferencias de accesibilidad y usuario en sesión.
// Las preferencias se guardan también en el navegador para aplicarse antes de
// hablar con la API (y funcionar aunque la persona no tenga cuenta).

const CLAVE_PREFS = 'biblioteca:preferencias';

export const PREFERENCIAS_INICIALES = Object.freeze({
  tamanoLetra: 'normal', //   normal | grande | muy_grande
  tema: 'claro', //          claro | oscuro
  audioAutomatico: false,
  velocidadVoz: 1, //         0.8 | 1 | 1.25
});

export const CONFIGURACION_SITIO_INICIAL = Object.freeze({
  modo: 'usuario',
  nieveHabilitada: false,
  inicioTitulo: 'Te damos la bienvenida a la biblioteca',
  inicioTexto: 'Encuentra las áreas de la Biblioteca de la Alameda y aprende a usar sus servicios desde tu teléfono.',
  popup: { habilitado: false, titulo: '', texto: '', frecuencia: 'cada_visita' },
  servicioOverrides: {},
  actualizadoEn: '',
});

const estado = {
  preferencias: { ...PREFERENCIAS_INICIALES },
  configuracionSitio: { ...CONFIGURACION_SITIO_INICIAL },
  usuario: null,
};

function leerGuardadas() {
  try {
    const crudo = localStorage.getItem(CLAVE_PREFS);
    return crudo ? JSON.parse(crudo) : {};
  } catch {
    return {}; // navegación privada o almacenamiento bloqueado
  }
}

export function obtenerPreferencias() {
  return { ...estado.preferencias };
}

/** Refleja las preferencias en <html> para que el CSS las aplique. */
export function aplicarPreferencias(prefs = estado.preferencias) {
  const raiz = document.documentElement;
  raiz.dataset.letra = prefs.tamanoLetra;
  const modo = estado.configuracionSitio.modo;
  raiz.dataset.tema = modo === 'oscuro' ? 'oscuro'
    : modo === 'claro' ? 'claro' : prefs.tema;
  raiz.dataset.modoSitio = modo;
  raiz.dataset.nevada = estado.configuracionSitio.nieveHabilitada === true ? 'activa' : 'inactiva';
}

export function establecerConfiguracionSitio(configuracion) {
  if (configuracion && typeof configuracion === 'object') {
    estado.configuracionSitio = { ...CONFIGURACION_SITIO_INICIAL, ...configuracion };
    if (!['usuario', 'claro', 'oscuro', 'patrio'].includes(estado.configuracionSitio.modo)) {
      estado.configuracionSitio.modo = 'usuario';
    }
  }
  aplicarPreferencias();
  return obtenerConfiguracionSitio();
}

export function obtenerConfiguracionSitio() {
  return {
    ...estado.configuracionSitio,
    popup: { ...estado.configuracionSitio.popup },
    servicioOverrides: { ...estado.configuracionSitio.servicioOverrides },
  };
}

export function guardarPreferencias(cambios) {
  estado.preferencias = { ...estado.preferencias, ...cambios };
  try {
    localStorage.setItem(CLAVE_PREFS, JSON.stringify(estado.preferencias));
  } catch {
    /* sin almacenamiento: se conservan solo durante esta visita */
  }
  aplicarPreferencias();
  return obtenerPreferencias();
}

export function cargarPreferencias() {
  const { altoContraste, ...guardadas } = leerGuardadas();
  // Antes había "alto contraste" (fondo negro); quien lo tenía activado pasa al modo oscuro.
  if (altoContraste && !guardadas.tema) guardadas.tema = 'oscuro';
  if (!['claro', 'oscuro'].includes(guardadas.tema)) delete guardadas.tema; // p. ej. la opción "automatico" que ya no existe
  estado.preferencias = { ...PREFERENCIAS_INICIALES, ...guardadas };
  aplicarPreferencias();
}

export const obtenerUsuario = () => estado.usuario;
export function establecerUsuario(usuario) {
  estado.usuario = usuario || null;
}
