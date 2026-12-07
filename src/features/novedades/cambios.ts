// Apartado "Novedades": qué trae cada versión de Kaibu, en palabras simples. La primera es la actual.

export interface Version {
  version: string
  fecha: string
  titulo: string
  /** true solo en versiones grandes: el bot de Discord la anuncia una vez en #novedades. Los cambios chicos no se anuncian. */
  anunciar?: boolean
  cambios: string[]
}

export const CAMBIOS: Version[] = [
  {
    version: '0.5.5-beta',
    fecha: '2026-12-07',
    titulo: 'Alcohol por volumen',
    cambios: [
      'Nuevo botón Alcohol en Agregar: elige cerveza, vino, piscola, pisco sour, terremoto y más, y cuántas; o escribe los ml y los grados de tu bebida.',
      'Kaibu calcula las kcal del alcohol (7 por gramo) y el azúcar de la bebida, y te muestra cuántas vienen del alcohol.',
    ],
  },
  {
    version: '0.5.4-beta',
    fecha: '2026-12-07',
    titulo: 'Corrige productos',
    cambios: [
      '¿Un producto escaneado tiene datos que no coinciden con tu etiqueta? Toca "Corrígelo" en su ficha: tu corrección se usa para ti al tiro y para todos cuando 2 personas la confirmen.',
      'Ahora puedes editar los productos que aportaste a la comunidad.',
      'Arreglado: los códigos de barras de 12 dígitos (envases de EE. UU.) encuentran el mismo producto que los de 13.',
    ],
  },
  {
    version: '0.5.3-beta',
    fecha: '2026-12-07',
    titulo: 'Actualizaciones sin errores',
    cambios: [
      'Arreglado: si Kaibu se actualizaba con la página abierta, al cambiar de pantalla podía aparecer un error en inglés. Ahora se recarga sola y sigue donde estabas.',
      'Si algo falla, Kaibu lo explica en simple y te ofrece recargar o volver a Hoy; tus datos siempre quedan a salvo.',
    ],
  },
  {
    version: '0.5.2-beta',
    fecha: '2026-12-06',
    titulo: 'Plan más sostenible',
    cambios: [
      'Tu déficit nunca pasa del 25 % de lo que gastas: si elegiste bajar rápido y gastas poco, Kaibu lo limita y te explica por qué en Mi plan.',
      'Después de 12 semanas bajando de peso, Kaibu te sugiere 1 a 2 semanas comiendo a tu mantenimiento para recuperar energía.',
    ],
  },
  {
    version: '0.5.1-beta',
    fecha: '2026-11-21',
    titulo: 'Arreglo de recordatorios',
    cambios: ['Arreglado: en la app de Android los recordatorios no se podían activar.'],
  },
  {
    version: '0.5.0-beta',
    fecha: '2026-11-21',
    titulo: 'Recordatorios y seguimiento',
    anunciar: true,
    cambios: [
      'Recordatorios en la app de Android: anota tus comidas, se te acaba el día, llevas días sin anotar, agua y suplementos. Solo avisa lo que falta y respeta tu horario de silencio.',
      'Suplementos: whey, creatina y otros con dosis y hora; márcalos como tomados y sus kcal se suman solas.',
      'Medidas: cintura, pecho, brazo y muslo, con el cambio desde la primera.',
      'Fotos de progreso privadas, con fecha y peso, y comparación antes y ahora.',
      'Botón "Apoya el proyecto" en Ko-fi (donar no desbloquea nada: todo sigue gratis).',
      'Arreglado: en Android la parte de arriba ya no queda tapada por la cámara y la barra de batería.',
      'Arreglado: el botón de descargar la app baja el APK directo, sin quedarse en la web.',
    ],
  },
  {
    version: '0.4.0-beta',
    fecha: '2026-11-20',
    titulo: 'Planifica tu semana',
    anunciar: true,
    cambios: [
      'Meal prep: crea una preparación con sus ingredientes, divídela en porciones y Kaibu calcula cada una.',
      'Reparte una preparación en tu semana (por ejemplo, el almuerzo de lunes a viernes) en un solo paso.',
      'Planifica días futuros: lo que anotes se suma solo cuando llegue el día.',
      'Repite una semana planificada hasta 4 semanas más, para armar tu mes.',
      'Lista de compras armada sola con lo que planificaste; márcala y cópiala para WhatsApp.',
      'Historial completo: cambia de semana con las flechas o salta a cualquier día con el calendario.',
      'Botón "¿Cómo se usa?" en cada sección, para entender cada pantalla en el momento.',
    ],
  },
  {
    version: '0.3.1-beta',
    fecha: '2026-11-12',
    titulo: 'Arreglo de sincronización',
    cambios: [
      'Arreglado: algunos alimentos con porciones de nombre largo no se guardaban en tu cuenta y frenaban la sincronización de los demás.',
      'Si un dato no se puede guardar en la nube, ya no detiene al resto: lo demás se sincroniza igual.',
      'Al actualizar la app, Kaibu revisa todo lo que tienes en la nube y recupera lo que falte en tu celular, sin que hagas nada.',
      'En la bienvenida aparece "Ya tengo cuenta" para entrar directo con tu cuenta al instalar la app.',
      'En la web de un Android aparece un aviso para descargar la app (lo puedes cerrar).',
    ],
  },
  {
    version: '0.3.0-beta',
    fecha: '2026-11-12',
    titulo: 'Catálogo colaborativo',
    anunciar: true,
    cambios: [
      'Escanea el código de barras de un producto: si está en Kaibu o en Open Food Facts (millones de productos del mundo), aparece al tiro.',
      'Si un producto no está, agrégalo con su tabla nutricional y queda disponible para todas las personas que usan Kaibu.',
      'Confirma o avisa errores en los productos que aportan otras personas: con 2 confirmaciones quedan verificados.',
      'El buscador entiende errores de tipeo (luchetti, marraketa) y más sinónimos (espagueti = spaghetti, chancho = cerdo).',
    ],
  },
  {
    version: '0.2.2-beta',
    fecha: '2026-11-08',
    titulo: 'Kaibu para Android',
    anunciar: true,
    cambios: [
      'Kaibu ya es app para Android: abre al tiro, sin Chrome, y funciona sin internet.',
      'Descárgala gratis en kaibu-nine.vercel.app/descargar/android (Android 7 o superior).',
      'Se instala encima de la versión anterior sin perder nada, y la app te avisa cuando hay una nueva.',
      'Entrar con Google abre la pestaña segura de Google y vuelve directo a la app.',
      'Para crear tu cuenta sigues necesitando tu código de la beta.',
      'Arreglado: entrar desde un celular nuevo ya no puede borrar los datos de tu perfil.',
    ],
  },
  {
    version: '0.2.1-beta',
    fecha: '2026-11-07',
    titulo: 'Catálogo ampliado',
    cambios: [
      'Platos fit listos para anotar: arroz con pollo, avena con whey, bowls y más, con la receta a la vista.',
      'Lácteos con proteína, leches, jugos, proteínas en polvo y barras del súper y del gym.',
      'Comida de otros países: arepas, harina de maíz precocida, tacos, sushi, ramen y mucho más.',
      'Cadenas de comida rápida (McDonald’s, Burger King, KFC, Subway y pizzerías), con su receta de EE. UU.',
      'Búsqueda más inteligente: entiende yogur o yogurt, proteína o protein, porotos o frijoles, y busca por marca.',
    ],
  },
  {
    version: '0.2.0-beta',
    fecha: '2026-11-03',
    titulo: 'Beta privada',
    cambios: [
      'Agua del día con un toque por vaso, y el tamaño del vaso en Ajustes.',
      'Nota del día para anotar cómo te sentiste o qué entrenaste.',
      'Tu semana y tu mes en Progreso: días que cumpliste tus kcal y tu proteína, y tus promedios.',
      'Compartir tu semana como imagen para historias (tu peso solo aparece si lo activas).',
      'Tutorial guiado la primera vez; lo puedes volver a ver desde Más o Ajustes.',
      'Catálogo mucho más grande: cientos de comidas chilenas y miles de productos con marca.',
      'Mis datos: descarga todo en JSON o Excel, o borra tu cuenta cuando quieras.',
      'Documentos legales con fecha de versión y aviso cuando cambian.',
      'Kaibu para Android (APK) y nueva página de inicio.',
      'Comunidad: únete al Discord de Kaibu, vincula tu cuenta para tener roles por racha y envía reportes o sugerencias desde la app.',
      'Comunidad conectada: publica tu semana en el Discord, recordatorio opcional a las 21:00 y aviso cuando el equipo responde tus ideas.',
    ],
  },
  {
    version: '0.1.0',
    fecha: '2026-10-29',
    titulo: 'Primera versión',
    cambios: [
      'Tu plan por fases: kcal, proteína, carbos y grasas calculados para ti.',
      'Registro de comidas con búsqueda, recientes, favoritos y agregar rápido.',
      'Peso con promedio de 7 días, gráfico y ritmo real.',
      'Ajuste semanal de tu meta, avisos de seguridad y cambio de fase.',
      'Funciona sin internet y se sincroniza cuando vuelve la conexión.',
    ],
  },
]

/** Lo que viene, para que la beta sepa qué está en camino. */
export const EN_CAMINO: string[] = [
  'Micronutrientes: fibra, azúcar y sodio primero.',
  'Ver los sellos ALTO EN de cada producto con marca.',
  'Anotar con la voz, gratis: di "dos huevos y una marraqueta con palta" y revisa antes de guardar.',
]

export const CLAVE_VERSION_VISTA = 'kaibu:version-vista'

/** "0.2.0-beta" → "0.2.0 · beta". */
export function versionLegible(version: string): string {
  const [base, etiqueta] = version.split('-')
  return etiqueta ? `${base} · ${etiqueta}` : version
}

/** Se avisa una vez por versión, y nunca la primera vez que se abre la app (ahí está el tutorial). */
export function debeAvisarNovedades(vista: string | null, actual: string): boolean {
  return vista !== null && vista !== actual
}
