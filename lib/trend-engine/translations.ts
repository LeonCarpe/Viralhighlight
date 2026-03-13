// Locale-aware display text for trend engine archetypes, formats, topics, and named trends.
// The underlying computation (matchers, scoring) stays in English; only display text is translated.

export type Locale = 'en' | 'es'

interface HookText { template: string; description: string; whyItWorks: string }
interface FormatText { name: string; description: string; whyItWorks: string }
interface TopicText { topic: string; description: string }
interface TrendText { name: string; description: string; whyEmerging: string; actionableInsight: string }

const HOOKS_ES: Record<string, HookText> = {
    'nobody-talks': {
        template: '"Nadie habla de [X]" / "Lo que nadie te contó"',
        description: 'Hooks de verdad oculta que posicionan al creador revelando conocimiento suprimido.',
        whyItWorks: 'La presuposición de información oculta crea un vacío que el espectador debe cerrar. Combinado con temas cotidianos, dispara la curiosidad y los guardados.',
    },
    'stop-doing': {
        template: '"Deja de hacer [X] si quieres [Y]"',
        description: 'Hooks de corrección que desafían un comportamiento que el espectador probablemente tiene ahora.',
        whyItWorks: 'Aversión a la pérdida + trato directo = uno de los hooks de mayor rendimiento. El espectador se siente aludido y debe ver el vídeo para autoevaluarse.',
    },
    'transformation-reveal': {
        template: '"[X kg / X ingredientes / X días] — [Resultado sorprendente]"',
        description: 'Hooks de transformación que adelantan el resultado para crear tensión antes/después.',
        whyItWorks: 'El cerebro está programado para narrativas de transformación. Números específicos añaden credibilidad y hacen el resultado alcanzable.',
    },
    'i-did-something': {
        template: '"Yo [dejé/ahorré/perdí/automaticé] [X] haciendo esto"',
        description: 'Hooks de confesión en primera persona que combinan prueba personal con un método transferible.',
        whyItWorks: 'El encuadre en primera persona crea confianza parasocial. El método implícito ("haciendo esto") crea un bucle abierto que evita el abandono.',
    },
    'popular-belief-lie': {
        template: '"[Creencia popular] es una mentira / no funciona"',
        description: 'Hooks contraintuitivos que desafían directamente una creencia comúnmente aceptada.',
        whyItWorks: 'Atacar creencias fundamentales provoca disonancia cognitiva. Los debates en comentarios amplifican el alcance algorítmico.',
    },
    'number-list': {
        template: '"[N] cosas/herramientas/pasos [que lo cambian todo]"',
        description: 'Hooks de lista que establecen una expectativa de finalización clara para el espectador.',
        whyItWorks: 'Los números indican estructura y un punto final definido, reduciendo el esfuerzo percibido.',
    },
    'days-challenge': {
        template: '"[N] días [haciendo/en/con] [X] — Esto fue lo que pasó"',
        description: 'Hooks de reto que usan un plazo específico para crear una narrativa episódica.',
        whyItWorks: 'El plazo crea un arco narrativo natural. Los espectadores esperan progresión y resolución, impulsando la finalización.',
    },
    'only-x-you-need': {
        template: '"El único [X] que necesitarás"',
        description: 'Hooks de solución definitiva que prometen acabar con la búsqueda del espectador.',
        whyItWorks: 'La promesa superlativa crea alto valor de guardado — los espectadores lo guardan porque resuelve un problema permanente.',
    },
}

const FORMATS_ES: Record<string, FormatText> = {
    'talking-head': {
        name: 'Cara a Cámara + Texto en Pantalla',
        description: 'El creador mira a cámara con texto en pantalla que refuerza los puntos clave. El formato más versátil y utilizado.',
        whyItWorks: 'Combina conexión personal (cara a cámara) con refuerzo cognitivo (texto). Funciona en todos los nichos con producción mínima.',
    },
    'before-after': {
        name: 'Transformación Antes / Después',
        description: 'Revelación secuencial o en paralelo de una transformación — cuerpo, diseño, negocio, receta.',
        whyItWorks: 'La transformación es la estructura narrativa más antigua. El formato antes/después es visualmente gratificante y crea identificación aspiracional.',
    },
    'tutorial-demo': {
        name: 'Tutorial / Demostración Paso a Paso',
        description: 'Formato instructivo que muestra un proceso en tiempo real — cocina, programación, ejercicio, diseño.',
        whyItWorks: 'Alta tasa de guardados porque los usuarios vuelven a consultar los pasos. El formato "cómo se hace" es el tipo de contenido más guardado.',
    },
    'challenge-experiment': {
        name: 'Reto / Vlog de Experimento',
        description: 'El creador documenta cómo completa un reto o experimento a lo largo del tiempo.',
        whyItWorks: 'La estructura episódica crea espectadores recurrentes. El reto es intrínsecamente emocionante — ¿lo conseguirá? Fuerza la finalización.',
    },
    'screen-recording': {
        name: 'Grabación de Pantalla + Voz en Off',
        description: 'El creador graba su pantalla con narración — herramientas, paneles, tutoriales.',
        whyItWorks: 'Muestra herramientas reales funcionando en directo — el formato de mayor credibilidad para tech/negocio. Las demos en pantalla eliminan el escepticismo.',
    },
    'data-infographic': {
        name: 'Visualización de Datos + Animación',
        description: 'Gráficos animados o infografías que hacen los datos complejos inmediatamente comprensibles.',
        whyItWorks: 'Los datos visuales son 3× más compartibles que el texto. Audiencias de finanzas y tech responden a afirmaciones respaldadas por datos.',
    },
}

const TOPICS_ES: Record<string, TopicText> = {
    'ai-automation': {
        topic: 'Herramientas IA & Automatización',
        description: 'Contenido sobre herramientas de IA que reemplazan tareas humanas, automatizan negocios y multiplican la productividad.',
    },
    'personal-finance': {
        topic: 'Finanzas Personales & Libertad Financiera',
        description: 'Contenido sobre ahorro, inversión, ingresos pasivos, jubilación anticipada e independencia financiera.',
    },
    'fitness-transform': {
        topic: 'Fitness & Transformación Corporal',
        description: 'Rutinas de entrenamiento, consejos de nutrición y viajes de transformación física.',
    },
    'entrepreneurship': {
        topic: 'Emprendimiento & Fuentes de Ingresos',
        description: 'Montar negocios, dejar el empleo, construir fuentes de ingresos y cultura startup.',
    },
    'mental-health': {
        topic: 'Salud Mental & Burnout',
        description: 'Contenido sobre agotamiento, ansiedad, terapia, autocuidado y bienestar emocional.',
    },
    'food-cooking': {
        topic: 'Trucos de Cocina Rápida & Impresionante',
        description: 'Recetas con pocos ingredientes y mínimo esfuerzo que producen resultados impresionantes.',
    },
    'relationships': {
        topic: 'Relaciones & Crecimiento Personal',
        description: 'Citas, señales de alarma, límites, rupturas y contenido de desarrollo personal.',
    },
    'travel-nomad': {
        topic: 'Viajes Low-Cost & Vida Nómada',
        description: 'Vivir en el extranjero con presupuesto, trucos de viaje y cultura nómada digital.',
    },
}

const NAMED_TRENDS_ES: Record<string, TrendText> = {
    'ot_debunk': {
        name: 'Desmontando Creencias Populares',
        description: 'El contenido que desafía creencias en fitness, finanzas y negocios domina las métricas de engagement. La controversia genera comentarios que el algoritmo interpreta como engagement de alta calidad.',
        whyEmerging: 'Los espectadores comparten contenido "de desmentir" como señal de identidad intelectual. Los debates en comentarios crean bucles algorítmicos autosuficientes.',
        actionableInsight: 'Elige el "error" más común en tu nicho y crea un hook audaz que lo desafíe. Termina con un CTA en comentarios preguntando si están de acuerdo.',
    },
    'ot_transform': {
        name: 'Fórmula de Transformación con Mínimo Esfuerzo',
        description: 'Posts que combinan un resultado de transformación específico con un método de baja barrera (sin gimnasio, 3 ingredientes, 10 minutos) logran tasas medias de engagement >35%.',
        whyEmerging: 'Eliminar la barrera de entrada amplía la audiencia potencial 10×. Los guardados son muy altos porque los usuarios marcan para "cuando esté listo".',
        actionableInsight: 'Identifica la barrera más intimidante de tu nicho y elimínala en tu hook. "No necesitas X para conseguir Y" funciona en cualquier nicho.',
    },
    'ot_ai_tools': {
        name: 'Narrativa "La IA lo Reemplaza Todo"',
        description: 'El contenido sobre IA produce los mayores recuentos de vistas. Los posts que encuadran la IA como reemplazo (empleos, departamentos) superan al contenido de "IA asistente" en 3×.',
        whyEmerging: 'Las apuestas existenciales (seguridad laboral) generan engagement inmediato. Lo comparten tanto creyentes como escépticos, creando distribución entre audiencias.',
        actionableInsight: 'Encuadra el contenido de IA en torno a la disrupción y el reemplazo. "X herramientas de IA que reemplazan [roles] enteros" supera a "X herramientas de IA que te ayudan".',
    },
    'ot_confession': {
        name: 'Confesiones de Carrera & Historias de "Lo Dejé Todo"',
        description: 'Las narrativas de confesión en primera persona — dejar trabajos bien pagados, pivotar a caminos inesperados — generan los mayores recuentos de comentarios.',
        whyEmerging: 'Estos posts validan de forma vicaria los deseos suprimidos del espectador. Comentarios de admiradores y escépticos crean bucles virales.',
        actionableInsight: 'Encuadra tu viaje como una confesión, no una fanfarronada. "Dejé mi trabajo de [X€] para hacer [cosa inesperada]" funciona porque el contraste exige resolución.',
    },
    'ot_budget_challenge': {
        name: 'Retos con Límite de Presupuesto y Tiempo',
        description: 'Contenido de reto con restricciones específicas (30 días / 1500€, 3 ingredientes, 90 días) crece un 67% semana a semana con tasas de engagement >28%.',
        whyEmerging: 'Las restricciones crean credibilidad automática. Los números específicos hacen los resultados replicables.',
        actionableInsight: 'Añade una restricción específica a tu próximo reto: importe exacto, calorías o tiempo. Las restricciones transforman contenido genérico en un experimento verificable.',
    },
    'ot_nobody_knows': {
        name: 'Serie "Nadie Habla de Esto"',
        description: 'El patrón de hook de "verdad oculta" surge simultáneamente en todos los nichos. Los posts con este arquetipo promedian un 40,3% de tasa de engagement.',
        whyEmerging: 'El público es cada vez más escéptico del contenido pulido. El posicionamiento de "verdad oculta" se percibe como auténtico y de alto valor.',
        actionableInsight: 'Piensa en 3 verdades incómodas de tu nicho que los grandes creadores evitan decir. Cuanto más incómoda, mejor el hook. Añade experiencia personal para máxima credibilidad.',
    },
}

export const TRANSLATIONS = {
    es: {
        hooks: HOOKS_ES,
        formats: FORMATS_ES,
        topics: TOPICS_ES,
        namedTrends: NAMED_TRENDS_ES,
    },
}

export function getHookText(id: string, locale: Locale): HookText | null {
    if (locale === 'es') return TRANSLATIONS.es.hooks[id] ?? null
    return null
}

export function getFormatText(id: string, locale: Locale): FormatText | null {
    if (locale === 'es') return TRANSLATIONS.es.formats[id] ?? null
    return null
}

export function getTopicText(id: string, locale: Locale): TopicText | null {
    if (locale === 'es') return TRANSLATIONS.es.topics[id] ?? null
    return null
}

export function getNamedTrendText(id: string, locale: Locale): TrendText | null {
    if (locale === 'es') return TRANSLATIONS.es.namedTrends[id] ?? null
    return null
}
