export type Day15FSMState =
  | 'INTRO'
  | 'HABITACION'
  | 'BUZON_ABIERTO'
  | 'CARTA_1'
  | 'CARTA_2'
  | 'CARTA_3'
  | 'CARTA_4'
  | 'CARTA_5'
  | 'CARTA_6'
  | 'SEIS_CARTAS_DESCUBIERTAS'
  | 'COMPLETADO'

export type Day15IllustrationId =
  | 'cloud-heart'
  | 'golden-sun'
  | 'star-mirror'
  | 'twin-stars'
  | 'crescent-moon'
  | 'golden-heart-bow'

export interface Day15LetterItem {
  id: number
  stateKey: Day15FSMState
  title: string
  exteriorLabel: string
  illustration: Day15IllustrationId
  illustrationLabel: string
  waxColor: string
  envelopeTint: string
  ribbonAccent: string
  paragraphs: string[]
}

export const DAY_15_TEXT = {
  introLead:
    'Hay días en los que daría lo que fuera por aparecerme de la nada, abrazarte fuerte y consentirte un rato. Como no siempre puedo estar ahí en ese momento, te dejé estas cartas guardadas para cuando me necesites cerca.',
  introTitle: 'Por si algún día necesitas un abrazo mío... 💌',
  introButton: 'DESCUBRIR MIS CARTITAS ❤️',
  roomHint:
    'Toca cualquiera de los seis sobres alrededor del buzón para romper su sello y leerlo cuando quieras.',
  backToLettersButton: 'VOLVER A MIS CARTITAS',
  allSixMessage:
    'Quería que siempre tuvieras algo mío esperándote aquí, para recordarte que en los días buenos, en los difíciles o en la madrugada siempre estoy pensando en ti.',
  saveButton: 'GUARDAR MIS CARTITAS ❤️',
  savedBannerMessage:
    'Tu buzón siempre va a estar aquí para ti, mi amor, cada vez que necesites leerme y sentir un abrazo mío.',
} as const

export const DAY_15_LETTERS: Day15LetterItem[] = [
  {
    id: 1,
    stateKey: 'CARTA_1',
    title: 'Ábreme cuando tengas un día difícil',
    exteriorLabel: 'Para esos días que pesan un poquito más',
    illustration: 'cloud-heart',
    illustrationLabel: 'Nube con lluvia y un corazón iluminado',
    waxColor: '#7D354C',
    envelopeTint: '#F4E5DF',
    ribbonAccent: '#C99E67',
    paragraphs: [
      'Mi amor, si abriste esta carta es porque hoy fue uno de esos días pesados en los que provoca apagar el mundo un rato. Primero que todo, respira hondo y suelta lo que traes encima, que conmigo no tienes que hacerte la fuerte ni decir que estás bien si no lo estás.',
      'Me duele no poder aparecerme ahorita mismo para recogerte, darte un abrazo largo de esos que no dan ganas de soltar, consentirte y escuchar todo lo que pasó, o simplemente quedarnos callados abrazados hasta que te sientas mejor.',
      'Tal vez no tenga la solución para lo que te tiene así, pero nunca se te olvide que no tienes que cargar nada tú sola. Aquí estoy contigo, para escucharte y cuidarte siempre. Te amo muchísimo, mi vida. ❤️',
    ],
  },
  {
    id: 2,
    stateKey: 'CARTA_2',
    title: 'Ábreme cuando estés feliz',
    exteriorLabel: 'Para celebrar tus días bonitos',
    illustration: 'golden-sun',
    illustrationLabel: 'Sol pequeño con destellos dorados',
    waxColor: '#B88940',
    envelopeTint: '#FBF1DF',
    ribbonAccent: '#D9B166',
    paragraphs: [
      'Mi vida, si estás leyendo esto sonriendo porque hoy te pasó algo lindo, no sabes cuánto me alegra. En serio no te imaginas cómo me cambia el día verte emocionada contándome tus cosas y con los ojos brillándote así.',
      'Quiero que nunca te falten motivos para sentirte así de feliz, y ojalá la vida me siga dejando estar cerca para celebrar cada logro tuyo, llenarte de besos de orgullo y consentirte cada vez que cumplas algo que soñaste.',
      'Guárdame siempre un lugar en tus días bonitos, porque verte feliz a ti es de las cosas que más me llenan el corazón. ❤️',
    ],
  },
  {
    id: 3,
    stateKey: 'CARTA_3',
    title: 'Ábreme cuando dudes de ti misma',
    exteriorLabel: 'Para cuando olvides lo increíble que eres',
    illustration: 'star-mirror',
    illustrationLabel: 'Espejo pequeño con estrellas alrededor',
    waxColor: '#985A6E',
    envelopeTint: '#F6E6EA',
    ribbonAccent: '#D8B17E',
    paragraphs: [
      'Mi amor, te juro que si pudieras verte un solo segundo como yo te veo cuando te quedas distraída, entenderías por qué me traes tan enamorado. A veces eres demasiado dura contigo y se te olvida lo inteligente, hermosa, capaz y especial que eres.',
      'Me encantas completa, con tu forma de pensar, tus ocurrencias, lo enfocada que eres con lo que quieres y hasta en esos días en los que andas bajita de ánimo y dudas de ti. No tienes que parecerte a nadie para ser increíble ante mis ojos.',
      'Así que cuando te sientas insegura o empieces a dudar, vuelve a leer esto y acuérdate de que hay alguien aquí que te admira muchísimo y se siente el más afortunado de tenerte. ❤️',
    ],
  },
  {
    id: 4,
    stateKey: 'CARTA_4',
    title: 'Ábreme cuando me extrañes',
    exteriorLabel: 'Un pedacito de mí, para cuando no esté cerquita',
    illustration: 'twin-stars',
    illustrationLabel: 'Dos estrellas conectadas por una línea luminosa',
    waxColor: '#694C6E',
    envelopeTint: '#F1E8EC',
    ribbonAccent: '#D4AF72',
    paragraphs: [
      'Mi amor, si hoy me estás extrañando, déjame decirte un secreto: lo más seguro es que yo también te esté haciendo falta desde hace rato jajaja. Hay momentos del día en los que de la nada me acuerdo de tu risa y me dan unas ganas enormes de ir a buscarte.',
      'Cierra los ojos un segundo e imagina que llego por detrás, te abrazo, te doy un beso y te molesto un poco para hacerte reír. Ojalá pudiera aparecerme así cada vez que me pienses.',
      'Mientras llega el momento de volver a vernos y darte besos de verdad, te mando el abrazo más largo del mundo, mi vida. ❤️',
    ],
  },
  {
    id: 5,
    stateKey: 'CARTA_5',
    title: 'Ábreme cuando no puedas dormir',
    exteriorLabel: 'Para acompañarte en una noche larguita',
    illustration: 'crescent-moon',
    illustrationLabel: 'Luna creciente con pequeñas estrellas',
    waxColor: '#4B5878',
    envelopeTint: '#EFEAE8',
    ribbonAccent: '#D4B47A',
    paragraphs: [
      'Mi vida, si ya es tarde y sigues dando vueltas sin poder dormir, me encantaría estar ahí acostado contigo haciéndote cariños, dándote besos en la frente y hablando contigo de cualquier cosa hasta que te quedes dormida en mi pecho.',
      'Es curioso porque contigo no hace falta hacer gran cosa para pasarla bien; hasta imaginar una noche tranquila contigo, abrazados y sin afán, me da una paz enorme.',
      'Suelta el celular en un rato, acurrúcate bien y descansa tranquila sabiendo que aquí te quiero más de lo que te imaginas. Buenas noches, mi amor. ❤️',
    ],
  },
  {
    id: 6,
    stateKey: 'CARTA_6',
    title: 'Ábreme cuando necesites recordar cuánto te quiero',
    exteriorLabel: 'Esta es la más especial de todas',
    illustration: 'golden-heart-bow',
    illustrationLabel: 'Corazón dorado con un pequeño lazo',
    waxColor: '#9C2E4A',
    envelopeTint: '#FAF0EA',
    ribbonAccent: '#C99749',
    paragraphs: [
      'Mi amor, lee esta con calma. Si alguna vez te preguntas qué siento por ti, no lo midas solo por los detalles, las flores o las páginas que te hago. Todo eso me nace porque me encanta verte sonreír y hacerte sentir querida y feliz.',
      'Desde que llegaste, todo en mí cambió para bien. Me emociona saber cómo te fue en el día, contarte mis cosas, quedarme mirándote cuando hablas, robarte besos y pensar en todo lo que todavía nos falta por vivir juntos.',
      'No quiero dar nunca por sentado tenerte en mi vida. Quiero seguir cuidándote, haciéndote feliz y eligiéndote todos los días, en las cosas grandes y en las más sencillas. Gracias por estar conmigo, mi vida. Te amo muchísimo. ❤️',
    ],
  },
]
