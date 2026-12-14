import type { MuseumPhotoKey } from './museumPhotos'

export interface MuseumExhibit {
  id: number
  code: string
  title: string
  subtitle: string
  photoKeys: MuseumPhotoKey[]
  dedication: string
}

export const DAY_9_MUSEUM_TEXT = {
  title: 'Museo de nosotros',
  subtitle:
    'Siete recuerdos nuestros, siete pedacitos de mi corazón y la mujer que hace que todo valga la pena, mi amor.',
  introNarrative:
    'Armé este pequeño museo solo para ti, mi vida. Cada foto guarda un momento que amo recordar contigo y lo que sentí al vivirlo a tu lado. Recorre cada sala con calma, mi amor.',
  enterButton: 'Entrar a nuestro museo ❤️',
  finalTitle: 'Si pudiera guardar nuestros recuerdos en un lugar... ❤️',
  finalLetter: `Mi vida, si ya llegaste hasta acá es porque acabas de recorrer siete pedacitos muy reales de lo que somos tú y yo.

Y aunque aquí solo caben unos cuantos momentos, no te imaginas todo lo que cada una de esas fotos significa para mí. A veces siento que guardar fotos es la forma más linda de detener el tiempo, porque basta con mirarlas un segundo para volver a sentir tu risa, tus abrazos y lo feliz que me haces, mi amor.

Si yo intentara meter en un solo sitio cada momento bonito que he vivido contigo, en verdad necesitaría un museo gigante y ni así me alcanzaría.

Pero sabes qué es lo que más me emociona, mi Gabi? Que por más lindos que sean estos recuerdos, lo que más ilusión me da es todo lo que todavía nos falta por vivir juntos.

Quiero que sigamos llenando nuestra vida de fotos improvisadas, de risas que no paran, de detalles inesperados, de planes juntos y de mil momentos más que algún día podamos volver a mirar abrazados.

Gracias por llegar a mi vida y por regalarme recuerdos tan bonitos, mi amor. Y gracias por darme tantas ganas de seguir construyendo todo esto contigo.

Te quiero muchísimo, mi vida. ❤️`,
} as const

export const MUSEUM_EXHIBITS: MuseumExhibit[] = [
  {
    id: 1,
    code: 'museo_01',
    title: 'La primavera que llegó a tu vida 🌷',
    subtitle: 'Exposición I · Tus tulipanes de cumpleaños',
    photoKeys: ['museo_01'],
    dedication: `Desde que me enteré de que los tulipanes eran tus flores favoritas, mi amor, me quedó la idea metida en la cabeza de que algún día tenía que regalarte unos así. No solo porque sean preciosos, sino porque quería darte algo que te recordara lo mucho que me importas y lo especial que eres para mí.

Y es que eso es lo que siempre quiero ser para ti, mi vida: ese rayito de sol que te acompañe incluso cuando tengas días grises o pesados, esa pequeña primavera que te abrace y te recuerde que contigo todo siempre puede volver a florecer bonito. ❤️`,
  },
  {
    id: 2,
    code: 'museo_02',
    title: 'Tulipanes que no se marchitan',
    subtitle: 'Exposición II · Hechos con limpiapipas y pensando en ti',
    photoKeys: ['museo_02'],
    dedication: `Yo no quería que tus tulipanes se tuvieran que ir cuando se marchitaran, mi vida, así que me puse a buscar cómo hacerte unos que pudieras guardar por muchísimo tiempo. Y ahí fue donde me tocó sacar mi lado creativo jajaja.

¿Te acuerdas del perrito que pinté contigo mientras tú hacías tu tote bag? Bueno, esta vez quise intentar algo distinto y me senté a armarte estos tulipanes con limpiapipas, doblando cada pedacito uno por uno.

Sé que no soy el más experto haciendo manualidades jajaja, pero en verdad me llenaba de ilusión hacerlos con mis propias manos para que tuvieras algo mío que no se dañara y que cada vez que lo vieras pensaras en mí.

Porque contigo es así, mi amor: puede que no sea perfecto ni tenga siempre las palabras exactas, pero cuando se trata de hacerte feliz a ti, siempre voy a querer intentarlo todo. Y por ti, mi amor es gigante. ❤️`,
  },
  {
    id: 3,
    code: 'museo_03',
    title: 'Una aventura debajo de la cama',
    subtitle: 'Exposición III · Más de tres horas escondido por consentirte',
    photoKeys: ['museo_03'],
    dedication: `Jajaja mi amor, te juro que nunca me imaginé que ir a visitarte para cuidarte y consentirte en tus días iba a terminar convertido en toda una misión de supervivencia debajo de tu cama.

Yo solo quería estar ahí contigo, mimarte un ratico y hacerte sentir mejor, y de un momento a otro llegó tu papá y me tocó volverme la persona más silenciosa de este mundo.

Más de tres horas ahí metido sin hacer ni un ruido, tú toda nerviosa pendiente de que no nos pillaran y yo pensando cómo había terminado metido debajo de la cama de mis futuros suegros jajaja.

Pero sabes qué es lo más lindo de todo, mi vida? Que hasta los sustos y los momentos más locos contigo se terminan volviendo de mis recuerdos favoritos, porque lo único que importa es vivirlos a tu lado.`,
  },
  {
    id: 4,
    code: 'museo_04',
    title: 'La música que ahora me recuerda a ti',
    subtitle: 'Exposición IV · El concierto de Omar Courtz',
    photoKeys: ['museo_04'],
    dedication: `Hay canciones que uno escucha mil veces en la vida sin saber que un día van a tener nombre y cara, mi amor.

Cuando volvimos a hablar me invitaste al concierto de Omar Courtz, y aunque ya sabía que te encantaba su música, lo que de verdad hizo mágica esa noche fue poder cantarla, reírme y vivirla cerquita de ti.

Desde esa noche esas canciones suenan distinto para mí, mi vida. Porque ahora cada vez que sale alguna mientras voy manejando o en cualquier momento del día, es inevitable que se me escape una sonrisa acordándome de ti.`,
  },
  {
    id: 5,
    code: 'museo_05',
    title: 'Nuestro pequeño mundo',
    subtitle: 'Exposición V · Ese fin de semana tan nuestro',
    photoKeys: ['museo_05', 'museo_05_extra'],
    dedication: `¿Sabes qué fue lo que más amé de ese fin de semana, mi vida? Darme cuenta de que contigo no necesito planes gigantes ni nada complicado para ser completamente feliz.

Desde madrugar a hacer fila por aquel calendario de Blushbar que al final ni conseguimos, hasta quedarnos hablando hasta la madrugada sin querer soltarnos. Me acuerdo de cuando fuimos a crear a nuestro pequeño hijito Copito, de nuestros postrecitos en la cocina, de dormir abrazaditos y de lo difícil que era levantarnos porque contigo el mundo entero podía esperar.

Y después hacerte el desayuno fue una de esas cositas tan simples que disfruté con el alma, mi amor. Hasta risa me da acordarme de que no conseguimos ese calendario ese día, porque mira dónde terminamos: yo haciéndote uno entero lleno de pedacitos de amor para ti.

Si pudiera pedir algo muchas veces, sería repetir esa paz de estar abrazado contigo y sentir que mi hogar está exactamente donde estás tú, mi vida. ❤️`,
  },
  {
    id: 6,
    code: 'museo_06',
    title: 'Lirios para mis delirios',
    subtitle: 'Exposición VI · Un detalle bonito sin esperar fecha especial',
    photoKeys: ['museo_06'],
    dedication: `Ese día simplemente me dieron ganas de sorprenderte, mi amor. No hacía falta que fuera tu cumpleaños ni una fecha especial para quererte consentir.

Me levanté temprano, incluso antes de mis exámenes médicos, y me fui a recorrer Bogotá buscando las flores más bonitas para ti, escogiendo cada lirio con calma para que apenas los vieras supieras todo lo que estaba pensando en ti.

Para alguien más tal vez solo era un ramo, pero para mí era mi forma de decirte sin tantas vueltas que mereces sentirte consentida y especial cualquier día del año, mi vida.

Un lirio para mi delirio... porque de verdad hasta mis delirios más bonitos llevan tu nombre, mi amor. ❤️`,
  },
  {
    id: 7,
    code: 'museo_07',
    title: 'La suerte también nos sonríe 🎲',
    subtitle: 'Exposición VII · Nuestro juego del dado y el almuerzo ganado',
    photoKeys: ['museo_07'],
    dedication: `¿Cómo olvidarme de esa cena en la que terminamos apostando con un dado para ganarnos el almuerzo, mi amor? Jajaja. Tú escribiendo tu número en el papelito y mirándome súper segura antes de lanzarlo, diciéndome que tenías muchísima suerte en esas cosas.

Y claro, terminaste teniendo toda la razón mi vida: salió exactamente tu número y nos ganamos el almuerzo de esa tarde entre risas y esa carita tuya tan feliz que todavía me derrite.

Es que contigo todo es así, mi amor. Hasta una comida normal o un juego inesperado se convierte en una historia preciosa que quiero guardar para siempre. Y si te soy sincero, el que de verdad tiene toda la suerte del mundo soy yo por tenerte a mi lado, mi vida. ❤️`,
  },
]
