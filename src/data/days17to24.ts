import { MUSEUM_PHOTOS } from './museumPhotos'

// ============================================================
// DÍA 17 — EL ESPEJO QUE VE LO QUE YO VEO
// ============================================================
export interface Day17StarItem {
  id: number
  title: string
  message: string
  angleRad: number
}

export const DAY_17_DATA = {
  title: 'El espejo que ve lo que yo veo',
  intro:
    'Hay algo que quisiera que pudieras ver por un instante... algo que yo tengo la fortuna de contemplar todos los días.',
  startButton: 'Acercarme al espejo ✨',
  photo: MUSEUM_PHOTOS.museo_04,
  stars: [
    {
      id: 1,
      title: 'Tus ojos',
      message:
        'Me encanta esa forma tan tuya de mirar el mundo. Hay algo en tus ojitos que siempre consigue captar mi atención.',
      angleRad: -2.4,
    },
    {
      id: 2,
      title: 'Tu sonrisa',
      message:
        'No tienes idea de lo bonito que se vuelve mi día cuando sonríes. Tu sonrisa tiene una manera muy especial de alegrarme el corazón.',
      angleRad: -1.57,
    },
    {
      id: 3,
      title: 'Tu inteligencia',
      message:
        'Admiro tu manera de pensar, aprender y ver las cosas. Me encanta descubrir lo inteligente que eres y escuchar todo lo que pasa por esa cabecita tuya.',
      angleRad: -0.74,
    },
    {
      id: 4,
      title: 'Tu corazón',
      message:
        'Tienes una forma de ser que hace que uno quiera cuidarte, valorarte y recordarte lo importante que eres.',
      angleRad: 2.4,
    },
    {
      id: 5,
      title: 'Tu personalidad',
      message:
        'No cambiaría esa esencia tan tuya por nada. Me encanta tu manera de ser, tus ocurrencias y esos pequeños detalles que te hacen única.',
      angleRad: 0.74,
    },
    {
      id: 6,
      title: 'Tu belleza',
      message:
        'Eres preciosa, mi amor, pero lo que más me enamora va muchísimo más allá de lo que mis ojos pueden ver.',
      angleRad: 1.57,
    },
  ] as Day17StarItem[],
  finalLetter: [
    'Mi amor, quisiera que por un instante pudieras verte como yo te veo. Que pudieras descubrir todo lo bonito que hay en ti, incluso esas pequeñas cosas de las que quizá ni siquiera te das cuenta.',
    'Me encantas por fuera, pero es tu esencia la que hace que me sienta tan enamorado.',
    'Nunca quiero que olvides lo maravillosa que eres. No necesitas parecerte a nadie ni cambiar absolutamente nada para merecer amor.',
    'A mis ojos, eres una mujer extraordinaria, y me siento muy afortunado de poder admirarte tan de cerca. ❤️',
  ],
} as const

// ============================================================
// DÍA 18 — EL JARDÍN DE TODAS LAS COSAS BONITAS QUE HAY EN TI
// ============================================================
export interface Day18SeedItem {
  id: number
  virtue: string
  flowerKind: 'tulipan' | 'dalia' | 'lavanda' | 'girasol' | 'rosa' | 'lirio'
  flowerLabel: string
  petalColor: string
  secondaryColor: string
  message: string
}

export const DAY_18_DATA = {
  title: 'El jardín de todas las cosas bonitas que hay en ti',
  intro:
    'Hay muchas cosas bonitas en este mundo, pero algunas de las más especiales florecen dentro de las personas. Hoy quiero enseñarte algunas de las que más admiro de ti.',
  startButton: 'Entrar a nuestro jardín 🌷',
  seeds: [
    {
      id: 1,
      virtue: 'Dulzura',
      flowerKind: 'tulipan',
      flowerLabel: 'Tulipán rosado',
      petalColor: '#E88AA5',
      secondaryColor: '#FAD1DD',
      message:
        'Me encanta esa ternura que tienes, mi amor. Hay algo en tu manera de tratar a las personas, en tus gestos y en esa forma tan bonita de expresar cariño que me hace admirarte muchísimo. Tienes una dulzura que no se encuentra fácilmente y que me hace enamorarme todavía más de ti.',
    },
    {
      id: 2,
      virtue: 'Generosidad',
      flowerKind: 'dalia',
      flowerLabel: 'Dalia crema',
      petalColor: '#F5DFC0',
      secondaryColor: '#D9A762',
      message:
        'Admiro ese corazón tan bonito que tienes y esa manera tuya de preocuparte por quienes quieres. Me encanta ver cómo das de ti, cómo te importan los demás y cómo, incluso en los pequeños detalles, demuestras la mujer tan especial que eres.',
    },
    {
      id: 3,
      virtue: 'Inteligencia',
      flowerKind: 'lavanda',
      flowerLabel: 'Lavanda luminosa',
      petalColor: '#B59DD4',
      secondaryColor: '#E2D4F2',
      message:
        'Me encanta tu mente, mi vida. Admiro tu manera de pensar, tus ideas y esa capacidad que tienes de comprender tantas cosas. Me gusta escucharte, aprender de ti y descubrir cada día algo nuevo que me haga sentir todavía más orgulloso de la mujer que tengo a mi lado.',
    },
    {
      id: 4,
      virtue: 'Determinación',
      flowerKind: 'girasol',
      flowerLabel: 'Girasol dorado',
      petalColor: '#F2C14E',
      secondaryColor: '#694127',
      message:
        'Admiro tus ganas de salir adelante, tus metas y esa fuerza que tienes para perseguir lo que deseas. Quiero verte conseguir cada uno de tus sueños, celebrar tus logros y recordarte siempre que eres capaz de muchísimo más de lo que imaginas.',
    },
    {
      id: 5,
      virtue: 'Sensibilidad',
      flowerKind: 'rosa',
      flowerLabel: 'Rosa empolvada',
      petalColor: '#DF7A96',
      secondaryColor: '#F7C8D5',
      message:
        'Me encanta la profundidad con la que sientes las cosas, mi amor. Nunca quiero que pienses que tienes que esconder esa parte tan bonita de ti. Quiero que conmigo puedas expresar lo que llevas dentro, hablar de tus emociones y sentirte escuchada, comprendida y querida.',
    },
    {
      id: 6,
      virtue: 'Espiritualidad',
      flowerKind: 'lirio',
      flowerLabel: 'Lirio marfil',
      petalColor: '#FFF9F2',
      secondaryColor: '#E7BF78',
      message:
        'Admiro esa parte de ti que encuentra significado en la fe y en las cosas que van más allá de lo material. Me parece precioso que exista esa conexión en tu vida y deseo que Dios siempre cuide de ti, ilumine tus pasos y acompañe cada uno de tus sueños.',
    },
  ] as Day18SeedItem[],
  finalLetter: [
    'Mi vida, si pudiera describirte de alguna manera, diría que eres como un jardín que nunca termina de sorprenderme.',
    'Cada día descubro algo nuevo que admirar de ti, una cualidad, un gesto, una manera de hablar o una forma de ver la vida, y en verdad me encanta cada parte de ti. Me encanta que puedas abrirte conmigo y te prometo que puedes estar tranquila, porque yo siempre cuidaré de tu corazón; es mi mayor tesoro.',
    'Me encanta la mujer que eres y todo lo que estás construyendo.',
    'Nunca dejes de florecer, mi amor. Yo quiero estar ahí para aplaudir cada uno de tus logros, acompañarte en cada proceso y recordarte lo orgulloso que estoy de ti. ❤️',
  ],
} as const

// ============================================================
// DÍA 19 — LA BOUTIQUE DE LOS REGALOS QUE NO SE COMPRAN
// ============================================================
export interface Day19GiftBox {
  id: number
  title: string
  presentation: string
  objectLabel: string
  objectKind: 'cloud' | 'globe' | 'clock' | 'plush_heart' | 'star'
  boxColor: string
  ribbonColor: string
  message: string
}

export const DAY_19_DATA = {
  title: 'La boutique de los regalos que no se compran',
  intro:
    'Hoy puedes llevarte todo lo que quieras. Pero hay una condición: estos regalos no se pueden comprar.',
  startButton: 'Explorar la boutique ✨',
  boxes: [
    {
      id: 1,
      title: 'Tranquilidad',
      presentation: 'Caja de terciopelo crema con lazo champagne',
      objectLabel: 'Pequeña nube decorativa de cristal',
      objectKind: 'cloud',
      boxColor: '#F5E9DC',
      ribbonColor: '#D6B06B',
      message:
        'Quiero que conmigo siempre encuentres un espacio seguro, donde puedas hablar de todo, ser tú misma y sentirte escuchada sin miedo a ser juzgada.',
    },
    {
      id: 2,
      title: 'Aventuras',
      presentation: 'Caja texturizada con cinta vino tinto',
      objectLabel: 'Globo terráqueo detallado',
      objectKind: 'globe',
      boxColor: '#E8D8DF',
      ribbonColor: '#792D47',
      message:
        'Quiero conocer contigo lugares nuevos, descubrir ciudades, probar cosas diferentes y llenar nuestra historia de aventuras que algún día recordemos con una sonrisa.',
    },
    {
      id: 3,
      title: 'Tiempo',
      presentation: 'Caja de madera fina con detalles dorados',
      objectLabel: 'Reloj clásico dorado',
      objectKind: 'clock',
      boxColor: '#6D4533',
      ribbonColor: '#E2BA70',
      message:
        'Quiero regalarte tiempo de calidad. Tardes sin afán, citas espontáneas, conversaciones interminables y momentos en los que lo único importante seamos nosotros.',
    },
    {
      id: 4,
      title: 'Abrazos',
      presentation: 'Caja tapizada en terciopelo rosa empolvado',
      objectLabel: 'Corazón de peluche suave',
      objectKind: 'plush_heart',
      boxColor: '#E2A6B6',
      ribbonColor: '#792D47',
      message:
        'Quiero que nunca te falten abrazos míos, especialmente cuando los necesites. Quiero cuidarte, consentirte y hacerte sentir lo importante que eres para mí.',
    },
    {
      id: 5,
      title: 'Sueños',
      presentation: 'Vitrina de cristal y metal dorado',
      objectLabel: 'Estrella luminosa dorada',
      objectKind: 'star',
      boxColor: '#FFF5EA',
      ribbonColor: '#D8B165',
      message:
        'Quiero acompañarte mientras persigues tus sueños. Celebrar cada logro, apoyarte en los momentos difíciles y verte convertirte en todo aquello que deseas ser.',
    },
  ] as Day19GiftBox[],
  finalLetter: [
    'Mi amor, podría llenarte de regalos y buscar mil maneras de sorprenderte, pero hay algo que quisiera darte por encima de cualquier cosa: una vida en la que nunca te falten razones para sentirte amada.',
    'Quiero regalarte tiempo, experiencias, tranquilidad, aventuras y todos esos pequeños detalles que hacen que la vida sea bonita.',
    'No prometo que todos los días sean perfectos, pero sí quiero que siempre tengas a alguien dispuesto a caminar contigo, escucharte y hacer equipo contigo.',
    'Y ese alguien quiero ser yo. ❤️',
  ],
} as const

// ============================================================
// DÍA 20 — EL CIELO DE TODOS TUS SUEÑOS (MIRADOR + TELESCOPIO)
// ============================================================
export interface Day20WishStar {
  id: number
  title: string
  wish: string
  x: number
  y: number
  z: number
}

export const DAY_20_DATA = {
  title: 'El cielo de todos tus sueños',
  intro:
    'Esta noche quiero regalarte algo que no tiene límites: un cielo lleno de deseos para ti.',
  startButton: 'Subir al mirador ✨',
  stars: [
    {
      id: 1,
      title: 'Tu felicidad',
      wish: 'Mi amor, uno de los deseos más grandes que tengo para ti es que seas inmensamente feliz. Que cada mañana encuentres una razón para sonreír, que tu corazón esté tranquilo y que nunca te falten momentos que te recuerden lo bonita que es la vida. Quiero ser parte de esa felicidad, hacerte reír, consentirte y encontrar cada día nuevas maneras de demostrarte cuánto te amo.',
      x: 1.05,
      y: 2.48,
      z: -3.2,
    },
    {
      id: 2,
      title: 'Tus sueños',
      wish: 'Deseo verte conseguir absolutamente todo aquello que llevas en tu corazón. Quiero estar ahí cuando alcances tus metas, abrazarte cuando recibas una buena noticia y recordarte lo orgulloso que estoy de ti. Nunca quiero que dejes de soñar, mi vida, porque admiro muchísimo a la mujer que eres y sé que tienes todo para llegar tan lejos como te lo propongas.',
      x: 0.15,
      y: 2.88,
      z: -3.4,
    },
    {
      id: 3,
      title: 'Tu tranquilidad',
      wish: 'Deseo que nunca te falte paz, mi amor. Que puedas descansar tranquila, que no tengas que cargar sola con aquello que te preocupa y que siempre encuentres un lugar donde puedas ser tú misma. Quiero que nuestra relación sea ese espacio donde puedas hablar con libertad, sentirte escuchada y saber que tienes a un hombre que te ama, te respeta y te cuida.',
      x: -0.95,
      y: 2.55,
      z: -3.3,
    },
    {
      id: 4,
      title: 'Tus aventuras',
      wish: 'Deseo que conozcas lugares maravillosos, que descubras culturas, que pruebes cosas nuevas y que tengas miles de historias bonitas que contar. Y si me lo permites, quiero ser tu compañero en muchas de esas aventuras. Quiero tomar tu mano en lugares desconocidos, verte emocionarte con cada paisaje y descubrir el mundo contigo.',
      x: -1.35,
      y: 1.65,
      z: -3.1,
    },
    {
      id: 5,
      title: 'Tu amor propio',
      wish: 'Deseo que nunca olvides lo valiosa que eres. Que te mires con cariño, que reconozcas tus virtudes y que jamás permitas que un mal día te haga dudar de la mujer tan maravillosa que eres. Quiero recordártelo todas las veces que sea necesario, porque para mí eres una mujer extraordinaria y mereces sentirte amada, respetada y admirada.',
      x: -0.88,
      y: 0.85,
      z: -3.2,
    },
    {
      id: 6,
      title: 'Tus alegrías',
      wish: 'Deseo que la vida te sorprenda con momentos preciosos, que recibas noticias que te llenen de ilusión y que tengas muchísimas razones para celebrar. Quiero estar a tu lado en esos momentos, verte sonreír, abrazarte fuerte y sentir esa felicidad tan bonita que me da verte bien.',
      x: 0.25,
      y: 0.72,
      z: -3.3,
    },
    {
      id: 7,
      title: 'Nuestro futuro',
      wish: 'Deseo que tengamos la oportunidad de construir muchísimas cosas juntos. Que sigamos creciendo, aprendiendo a conocernos, cumpliendo nuestros proyectos y convirtiendo poco a poco nuestros sueños en recuerdos reales. No quiero correr antes de tiempo; quiero disfrutar cada etapa contigo y construir una relación de la que ambos nos sintamos orgullosos.',
      x: 1.08,
      y: 1.18,
      z: -3.1,
    },
    {
      id: 8,
      title: 'Nosotros',
      wish: 'Y si pudiera pedir un deseo para nosotros, sería que la vida nos regale muchísimos momentos para compartir: viajes, aventuras, tardes de risas, abrazos interminables y sueños cumplidos. Que sigamos creciendo juntos, descubriendo nuevas formas de amarnos y construyendo una historia llena de recuerdos que algún día podamos mirar con una sonrisa. Porque me hace muy feliz tenerte como mi novia y saber que todavía nos quedan tantas cosas bonitas por vivir, mi amor.',
      x: 0.42,
      y: 1.62,
      z: -3.0,
    },
  ] as Day20WishStar[],
  finalLetter: [
    'Mi amor, si pudiera pedirle algo al universo, no sería una vida sin dificultades ni un camino donde todo fuera perfecto. Le pediría que nunca te falten fuerzas para perseguir tus sueños, motivos para sonreír y personas que sepan cuidar ese corazón tan bonito que tienes.',
    'Y también le pediría que me permita seguir a tu lado, tomándote de la mano mientras descubrimos todo lo que la vida tiene preparado para nosotros.',
    'Porque de todos los lugares que quiero conocer, mis favoritos serán siempre aquellos en los que pueda estar contigo. ❤️',
  ],
} as const

// ============================================================
// DÍA 21 — LAS PÁGINAS DE LAS MIL RAZONES POR LAS QUE TE ELIJO
// ============================================================
export interface Day21BookPage {
  id: number
  title: string
  text: string
  popupKind:
    | 'corazones'
    | 'flores'
    | 'estrella_laurel'
    | 'abrazo'
    | 'sonrisa_sol'
    | 'casa'
    | 'farol'
    | 'mariposa'
    | 'brujula'
    | 'corona_corazon'
}

export const DAY_21_DATA = {
  title: 'Las páginas de las mil razones por las que te elijo',
  intro:
    'Hay cosas que podría decirte todos los días, pero hoy quiero dejarlas escritas para que puedas volver a ellas cuando quieras.',
  startButton: 'Abrir nuestro libro 📖',
  coverTitle: 'Las razones por las que te elijo',
  pages: [
    {
      id: 1,
      title: 'Porque eres mi elección',
      text: 'Porque entre tantas personas, mi corazón encontró en ti a esa mujer con la que quiero compartir mis días. No eres una elección por casualidad; eres la persona a la que quiero seguir eligiendo con intención, con amor y con todas las ganas del mundo.',
      popupKind: 'corazones',
    },
    {
      id: 2,
      title: 'Porque me enamora tu esencia',
      text: 'Porque me encanta cómo eres cuando simplemente eres tú. Tus ocurrencias, tus gestos, tu manera de hablar y esos pequeños detalles que quizá para ti pasan desapercibidos, pero que para mí hacen que seas absolutamente especial.',
      popupKind: 'flores',
    },
    {
      id: 3,
      title: 'Porque admiro a la mujer que eres',
      text: 'Porque no solamente estoy enamorado de ti; también te admiro profundamente. Admiro tu mente, tu corazón, tus sueños, tus valores y la manera en que vas construyendo tu camino. Me siento orgulloso de tener a una mujer como tú a mi lado.',
      popupKind: 'estrella_laurel',
    },
    {
      id: 4,
      title: 'Porque me encanta cuidarte',
      text: 'Porque me nace estar pendiente de ti, consentirte, preguntarte cómo estás y encontrar maneras de hacerte sentir querida. No lo hago por obligación, mi amor; lo hago porque tu bienestar también se ha convertido en algo muy importante para mí.',
      popupKind: 'abrazo',
    },
    {
      id: 5,
      title: 'Porque tu sonrisa me conquista',
      text: 'Porque podría tener un día lleno de cosas buenas y aun así encontraría una de mis mayores alegrías en verte sonreír. Me encanta hacerte reír, molestarte un poquito, sorprenderte y descubrir nuevas maneras de alegrarte el corazón.',
      popupKind: 'sonrisa_sol',
    },
    {
      id: 6,
      title: 'Porque contigo quiero compartirlo todo',
      text: 'Porque no quiero reservarte solamente los momentos extraordinarios. También quiero compartir contigo los días normales, las conversaciones sin sentido, las tardes tranquilas, las comidas improvisadas y esas pequeñas cosas que terminan convirtiéndose en los recuerdos más bonitos.',
      popupKind: 'casa',
    },
    {
      id: 7,
      title: 'Porque me inspiras a ser mejor',
      text: 'Porque amarte también me hace querer crecer. Quiero ser un hombre que te dé tranquilidad, que te respete, que te escuche y que te demuestre con hechos lo importante que eres. Quiero que te sientas orgullosa del hombre que camina a tu lado.',
      popupKind: 'farol',
    },
    {
      id: 8,
      title: 'Porque quiero conocer cada versión de ti',
      text: 'Porque no quiero enamorarme solamente de la mujer que eres hoy. Quiero conocer todas las versiones que la vida vaya formando en ti, acompañarte en tus cambios, descubrir tus nuevos sueños y seguir encontrando razones para admirarte.',
      popupKind: 'mariposa',
    },
    {
      id: 9,
      title: 'Porque me ilusiona nuestro futuro',
      text: 'Porque cuando imagino las cosas bonitas que todavía quiero vivir, inevitablemente apareces tú. Me ilusiona pensar en nuestros viajes, nuestros proyectos, nuestras celebraciones y todas esas experiencias que todavía nos esperan. Me encanta imaginar todo lo que podemos construir juntos.',
      popupKind: 'brujula',
    },
    {
      id: 10,
      title: 'Porque te amo',
      text: 'Porque eres tú, mi amor. Porque no necesito encontrar una razón nueva todos los días para saber que quiero estar contigo. Porque te amo por lo que eres, por lo que despiertas en mí y por todo lo que significa tenerte en mi vida. Y porque quiero seguir conquistándote incluso cuando ya hayan pasado muchísimos años.',
      popupKind: 'corona_corazon',
    },
  ] as Day21BookPage[],
  finalBookQuote:
    'Podría llenar muchos libros de razones, pero ninguna página alcanzaría para explicar lo mucho que te amo.',
  finalLetter: [
    'Mi amor, no quiero elegirte solamente por lo bonito que es estar enamorado.',
    'Quiero elegirte por la mujer que eres, por tus virtudes, por tus sueños, por tus ocurrencias y hasta por esos pequeños detalles que te hacen tan tú.',
    'Quiero conocerte en todas tus etapas, celebrar tus cambios y seguir descubriendo cosas de ti incluso cuando hayan pasado muchísimos años.',
    'No quiero que seas solamente una parte bonita de mi historia; quiero que seamos dos personas que construyen una historia de la que ambos se sientan orgullosos.',
    'Te elijo a ti, mi vida. ❤️',
  ],
} as const

// ============================================================
// DÍA 22 — LOS LUGARES DEL MUNDO QUE QUIERO DESCUBRIR CONTIGO
// ============================================================
export interface Day22Destination {
  id: 'paris' | 'santorini' | 'japon' | 'nuevayork' | 'sorpresa'
  city: string
  country: string
  sceneDesc: string
  postcardBg: string
  postcardAccent: string
  mapX: number
  mapZ: number
  message: string
}

export interface Day22SuitcaseItem {
  id: 'pasaporte' | 'postal' | 'fotos' | 'etiqueta' | 'carta_viaje'
  label: string
  phrase: string
}

export const DAY_22_DATA = {
  title: 'Los lugares del mundo que quiero descubrir contigo',
  intro:
    'Tengo muchísimos lugares en mi lista de destinos, pero hay algo que tengo todavía más claro: quiero descubrir el mundo contigo.',
  startButton: 'Explorar nuestro mapa ✈️',
  destinations: [
    {
      id: 'paris',
      city: 'París',
      country: 'Francia',
      sceneDesc: 'Calles parisinas al atardecer, cafetería romántica y la Torre Eiffel al fondo.',
      postcardBg: 'from-[#F9DFDC] via-[#F4C4C9] to-[#792D47]',
      postcardAccent: '#E7BF75',
      mapX: -0.15,
      mapZ: -0.25,
      message:
        'Mi amor, quiero caminar contigo por las calles de París, tomarte de la mano mientras descubrimos cada rincón y detenernos en alguna cafetería para compartir algo delicioso. Quiero verte emocionarte con cada lugar, tomar fotografías contigo y regalarte una de esas tardes que parecen sacadas de una película romántica. Y cuando llegue la noche, quiero abrazarte y recordarte que, aunque estemos en una ciudad tan bonita, mi lugar favorito seguirá siendo a tu lado.',
    },
    {
      id: 'santorini',
      city: 'Santorini',
      country: 'Grecia',
      sceneDesc: 'Casitas blancas, cúpulas azules, mar tranquilo y atardecer dorado.',
      postcardBg: 'from-[#DCECF7] via-[#F6DFCF] to-[#3B6A9C]',
      postcardAccent: '#F3D192',
      mapX: 0.12,
      mapZ: -0.12,
      message:
        'Quiero llevarte a un lugar donde podamos contemplar juntos uno de esos atardeceres que parecen imposibles de olvidar. Imagino caminar contigo entre esas casitas blancas, buscar una terraza con vista al mar y quedarnos un buen rato simplemente disfrutando de estar juntos. Quiero que tengamos recuerdos tan bonitos que, años después, con solo mirar una fotografía, podamos volver a sentir lo felices que fuimos ese día.',
    },
    {
      id: 'japon',
      city: 'Japón',
      country: 'Cerezos y tradición',
      sceneDesc: 'Calle tradicional, cerezos en flor rosados, faroles cálidos y arquitectura japonesa.',
      postcardBg: 'from-[#FCE4EC] via-[#F7CFD9] to-[#5E3A4D]',
      postcardAccent: '#F5CAD6',
      mapX: 0.72,
      mapZ: -0.2,
      message:
        'Quiero descubrir contigo un mundo completamente diferente. Caminar entre cerezos, conocer lugares nuevos, probar comidas que nunca hayamos probado y perdernos un poquito mientras encontramos nuestro siguiente destino. Me encantaría ver tu emoción con cada descubrimiento y guardar cada pequeña aventura como uno de esos recuerdos que nos acompañarán toda la vida.',
    },
    {
      id: 'nuevayork',
      city: 'Nueva York',
      country: 'Estados Unidos',
      sceneDesc: 'Ciudad iluminada al anochecer, rascacielos y escaparates llenos de vida.',
      postcardBg: 'from-[#2A2640] via-[#594462] to-[#E5B87B]',
      postcardAccent: '#FFD98E',
      mapX: -0.78,
      mapZ: -0.22,
      message:
        'Quiero recorrer contigo una ciudad que nunca parece quedarse quieta. Caminar por sus calles, entrar a tiendas, compartir algo rico, visitar lugares increíbles y terminar el día abrazándote mientras contemplamos todas esas luces. Quiero vivir contigo esos planes espontáneos que comienzan sin saber exactamente cómo terminarán, pero que se convierten en nuestros favoritos.',
    },
    {
      id: 'sorpresa',
      city: 'Un destino sorpresa',
      country: 'El lugar que todavía no conocemos',
      sceneDesc: 'Un punto por revelar, una maleta lista y una brújula dorada hacia nuevas aventuras.',
      postcardBg: 'from-[#F7E8D8] via-[#E8C5C9] to-[#683044]',
      postcardAccent: '#DFB66D',
      mapX: 0.42,
      mapZ: 0.3,
      message:
        'Y quiero dejar un espacio para ese lugar que todavía no conocemos, ese destino que algún día descubriremos juntos sin saber exactamente qué nos espera. Porque quiero que nuestra historia siempre tenga nuevas aventuras, nuevos paisajes y nuevas razones para emocionarnos. No necesito conocer todos los destinos ahora; me basta saber que quiero seguir descubriéndolos contigo.',
    },
  ] as Day22Destination[],
  suitcaseItems: [
    {
      id: 'pasaporte',
      label: 'Nuestro pasaporte',
      phrase: 'Sellos pendientes por coleccionar en cada aventura que hagamos de la mano.',
    },
    {
      id: 'postal',
      label: 'Postal por escribir',
      phrase: 'Para enviarnos notas bonitas desde cada ciudad que visitemos juntos.',
    },
    {
      id: 'fotos',
      label: 'Fotografías de paisajes',
      phrase: 'Miles de fotos nuestras sonriendo con vistas increíbles detrás.',
    },
    {
      id: 'etiqueta',
      label: 'Etiqueta de equipaje',
      phrase: 'Destinatarios: tú y yo, rumbo a cualquier lugar mientras sea juntos.',
    },
    {
      id: 'carta_viaje',
      label: 'Carta de viaje',
      phrase: 'La promesa de que nunca nos faltarán ganas de conocer el mundo juntos.',
    },
  ] as Day22SuitcaseItem[],
  finalLetter: [
    'Mi amor, hay muchísimos lugares que quiero conocer y experiencias que todavía sueño con vivir, pero hay algo que me hace todavía más ilusión que cualquier destino: compartirlos contigo.',
    'Quiero caminar de tu mano por calles desconocidas, descubrir ciudades, probar comidas nuevas, tomarte fotografías, reírnos cuando nos perdamos y abrazarte frente a paisajes que nos dejen sin palabras.',
    'Quiero que tengamos una colección de pasaportes, fotografías, boletos y recuerdos que algún día podamos mirar juntos.',
    'Pero también quiero que nunca olvidemos que viajar no es solamente conocer lugares. Es compartir tiempo, crear historias y descubrir nuevas versiones de nosotros mismos.',
    'Y si algún día me preguntan cuál es mi destino favorito, mi respuesta siempre tendrá algo que ver contigo, porque no importa dónde estemos: mi parte favorita de cualquier viaje será tenerte a mi lado.',
    'Te amo, mi compañera de aventuras. ❤️',
  ],
} as const

// ============================================================
// DÍA 23 — TODO LO QUE DESPIERTAS EN MI CORAZÓN
// ============================================================
export interface Day23HeartLight {
  id: number
  emotion: string
  color: string
  symbolKind: 'dove_halo' | 'spark_gem' | 'crown_star' | 'sunburst' | 'blossom_heart' | 'infinity_ring'
  beatPhrase: string
  message: string
}

export const DAY_23_DATA = {
  title: 'Todo lo que despiertas en mi corazón',
  intro:
    'A veces siento que decirte que te amo se queda pequeño para todo lo que despiertas en mí. Hoy quiero enseñarte un poquito de eso.',
  startButton: 'Acercarme a mi corazón ❤️',
  lights: [
    {
      id: 1,
      emotion: 'Paz',
      color: '#F5DEC2',
      symbolKind: 'dove_halo',
      beatPhrase: 'Mi corazón late por ti',
      message:
        'Mi amor, tú tienes una manera muy especial de hacer que mi corazón encuentre tranquilidad. Me encanta saber que puedo compartir contigo mis pensamientos, mis días y hasta esos silencios en los que no hace falta decir demasiado. Quiero que siempre sientas que conmigo puedes ser tú misma, que puedes abrir tu corazón sin miedo y que tienes a un hombre dispuesto a escucharte, comprenderte y cuidarte. Para mí, amarte también significa darte paz.',
    },
    {
      id: 2,
      emotion: 'Ilusión',
      color: '#EFA8BE',
      symbolKind: 'spark_gem',
      beatPhrase: 'Cada latido tiene tu nombre',
      message:
        'Desde que estás en mi vida hay tantas cosas que espero con una sonrisa. Me ilusionan nuestros planes, nuestras conversaciones, las próximas veces que podamos vernos y todas esas experiencias que todavía nos faltan por vivir. Me encanta imaginarte en mis próximos recuerdos y pensar en todas las maneras en las que todavía puedo sorprenderte. Eres una de las ilusiones más bonitas de mi vida, mi amor.',
    },
    {
      id: 3,
      emotion: 'Admiración',
      color: '#DEC2F2',
      symbolKind: 'crown_star',
      beatPhrase: 'Eres tú quien hace latir mi corazón',
      message:
        'Quiero que sepas que no solamente estoy enamorado de ti; también te admiro profundamente. Admiro la mujer que eres, tu inteligencia, tu corazón, tu manera de pensar y todo lo que llevas dentro. Me encanta descubrir cada una de tus cualidades y sentir que tengo a mi lado a una mujer tan maravillosa. Nunca quiero que dudes de lo valiosa que eres, porque yo encuentro razones para admirarte incluso en los detalles más pequeños.',
    },
    {
      id: 4,
      emotion: 'Alegría',
      color: '#F6D17E',
      symbolKind: 'sunburst',
      beatPhrase: 'Mi corazón te elige una y otra vez',
      message:
        'Tienes una manera de alegrarme que no sabría explicar del todo. Me encanta escucharte reír, verte emocionada por algo que te gusta y compartir contigo hasta las conversaciones más bobas. Quiero seguir siendo ese novio que te hace sonreír, que te consiente y que busca cualquier excusa para sacarte una risita. Verte feliz es una de las cosas que más bonito le hacen a mi corazón.',
    },
    {
      id: 5,
      emotion: 'Ternura',
      color: '#F39CB7',
      symbolKind: 'blossom_heart',
      beatPhrase: 'Cada latido es un poquito de todo lo que te amo',
      message:
        'Hay momentos en los que simplemente me nace abrazarte, llenarte de besitos, acariciarte el cabello y recordarte lo mucho que te amo. Me encanta consentirte y cuidar esos pequeños detalles que te hacen sentir querida. Quiero que siempre encuentres en mí cariño, paciencia, comprensión y un amor que no tengas que poner en duda. Me encanta ser tu novio y tener la oportunidad de quererte de tantas maneras.',
    },
    {
      id: 6,
      emotion: 'Amor',
      color: '#D6456C',
      symbolKind: 'infinity_ring',
      beatPhrase: 'Mi corazón solo late por ti, mi amor',
      message:
        'Mi amor, lo que siento por ti va mucho más allá de una palabra bonita o de un mensaje antes de dormir. Te amo en mis decisiones, en mis ganas de compartir mi tiempo contigo, en cada detalle que preparo pensando en ti y en la ilusión que me hace imaginar un futuro a tu lado. Quiero seguir conquistándote, respetándote, cuidándote y demostrando con mis acciones que mi amor por ti es algo que elijo construir todos los días.',
    },
  ] as Day23HeartLight[],
  finalBeatsPhrase: 'Mi corazón solo late por ti',
  finalLetter: [
    'Mi amor, si pudieras escuchar mi corazón cada vez que pienso en ti, entenderías que hay muchísimas cosas que quisiera decirte y que a veces las palabras se quedan pequeñas.',
    'Quiero que sepas que cada latido de mi corazón lleva algo de ti. En mis días, en mis pensamientos, en mis planes y hasta en las cosas más sencillas siempre encuentro una manera de recordarte cuánto te amo.',
    'Cada segundo de mi vida quiero dedicarlo a construir algo bonito contigo, a cuidarte, consentirte, escucharte, hacerte sonreír y recordarte que tienes a un hombre que te ama profundamente.',
    'Quiero ser quien te abrace cuando lo necesites, quien celebre tus alegrías como si fueran propias, quien te anime a perseguir tus sueños y quien nunca deje de encontrar maneras de conquistarte.',
    'No quiero que mi amor por ti se quede solamente en palabras bonitas. Quiero que puedas sentirlo en mis acciones, en mi paciencia, en mis detalles y en la manera en la que te elijo todos los días.',
    'Y si pudiera pedir algo, sería que nunca nos falten las ganas de seguir construyendo esta historia, de aprender el uno del otro y de hacer que cada día juntos valga la pena.',
    'Porque entre tantas cosas que puede hacer mi corazón, hay una que tengo clarísima: amarte a ti es una de las decisiones más bonitas de mi vida.',
    'Te amo con toda mi alma, mi vida. ❤️',
  ],
} as const

// ============================================================
// DÍA 24 — MI REGALO MÁS BONITO ERES TÚ (GRAN FINAL)
// ============================================================
export interface Day24OrnamentItem {
  dayRef: number
  phrase: string
  color: string
}

export const DAY_24_DATA = {
  title: 'Mi regalo más bonito eres tú',
  intro:
    'Mi amor, llegamos al último día de este pequeño calendario. Pero antes de abrir tu último regalo, quiero que recordemos algo...',
  startButton: 'Entrar a nuestra sala de Navidad ✨',
  ornaments: [
    {
      dayRef: 17,
      phrase:
        'Mi amor, ojalá pudieras verte por un instante con mis ojos. Entenderías lo preciosa que eres y todas esas pequeñas cosas que me hacen admirarte tanto. No dejes nunca de reconocer lo maravillosa que eres.',
      color: '#E8B8C6',
    },
    {
      dayRef: 18,
      phrase:
        'Me encanta la mujer en la que te estás convirtiendo. Quiero verte florecer, alcanzar tus sueños y celebrar cada uno de tus logros. Siempre voy a estar orgulloso de ti.',
      color: '#E2BA70',
    },
    {
      dayRef: 19,
      phrase:
        'Quiero consentirte de mil maneras, regalarte momentos bonitos y demostrarte que mi amor también vive en esos pequeños detalles que preparo pensando en ti.',
      color: '#D6A6B8',
    },
    {
      dayRef: 20,
      phrase:
        'Deseo que la vida te regale todo aquello que tu corazón anhela. Y mientras persigues tus sueños, quiero ser ese hombre que te acompaña, te anima y te recuerda lo capaz que eres.',
      color: '#EED5A8',
    },
    {
      dayRef: 21,
      phrase:
        'Te elijo por tu esencia, por tu corazón, por tu manera de ser y por todo lo que eres. Y quiero que nunca dejes de sentirte conquistada por mí.',
      color: '#E298AF',
    },
    {
      dayRef: 22,
      phrase:
        'Me ilusiona imaginar todos los lugares que todavía nos esperan, las aventuras que viviremos y las fotografías que algún día guardaremos para recordar lo bonito que fue descubrir el mundo juntos.',
      color: '#D9B77E',
    },
    {
      dayRef: 23,
      phrase:
        'Cada latido de mi corazón lleva un poquito de ti. Me encanta amarte, cuidarte y encontrar nuevas maneras de demostrarte que eres una de las personas más importantes de mi vida.',
      color: '#9C3B56',
    },
    {
      dayRef: 24,
      phrase:
        'Si tuviera que elegir un solo regalo entre todos los que podría recibir, volvería a elegirte a ti. Porque tenerte en mi vida es uno de los regalos más hermosos que Dios me ha permitido recibir.',
      color: '#F7E0B2',
    },
  ] as Day24OrnamentItem[],
  finalLetter: [
    'Mi amor, llegamos al final de este pequeño calendario, pero hay algo que quiero que tengas muy presente: detrás de cada sorpresa, de cada actividad y de cada palabra hay un hombre que te ama profundamente y que disfruta encontrar nuevas maneras de hacerte feliz.',
    'Preparé todo pensando en ti, en tus gustos, en tu sonrisa, en las cosas que te hacen ilusión y en esa mujer maravillosa que tengo la dicha de llamar mi novia.',
    'Quiero que sepas que no admiro solamente lo bonita que eres; admiro tu corazón, tu inteligencia, tu esencia, tus sueños y esa manera tan tuya de hacer que mi vida sea mucho más especial.',
    'Quiero seguir conociéndote, conquistándote, consintiéndote y aprendiendo a amarte cada día mejor. Quiero estar presente en tus alegrías, acompañarte cuando tengas días difíciles y celebrar cada una de las metas que vayas alcanzando.',
    'Me ilusiona pensar en todas las Navidades que todavía podríamos compartir, en los viajes que nos esperan, en los planes que todavía no hemos imaginado y en todos esos momentos sencillos que algún día se convertirán en nuestros recuerdos favoritos.',
    'No quiero que este calendario sea solamente un regalo bonito que recibiste en diciembre. Quiero que sea una pequeña muestra de todas las ganas que tengo de hacerte sentir amada, admirada y especial.',
    'Y si algún día me preguntan cuál ha sido uno de los regalos más bonitos que me ha dado la vida, voy a pensar en ti. Porque eres esa mujer que tantas veces imaginé, que tantas veces le pedí a Dios y que hoy tengo la fortuna de amar.',
    'Feliz Navidad, mi vida. Si pudiera volver a pedir un deseo, volvería a pedir la oportunidad de encontrarte y enamorarme de ti una y otra vez. Te amo con todo mi corazón. ❤️',
  ],
  finaleHeadline: 'Mi regalo más bonito siempre serás tú',
  finaleSubtext: 'Y mi deseo más grande es seguir construyendo una vida bonita a tu lado. ❤️',
} as const
