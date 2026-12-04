const withBase = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`

export interface Day6Song {
  id: number
  trackNumber: string
  title: string
  artist: string
  dedication: string
  transitionAfter?: string
  /** Official cover uploaded by Daniel in /public/images/day6/ */
  coverImage: string
  /** Official Apple Music / iTunes 30s preview URL (when available) */
  previewUrl?: string
  /** Official Deezer JSONP search query fallback/resolver */
  deezerQuery: string
  /** Official full-song link (Spotify / YouTube) */
  externalUrl: string
  externalLabel: string
  vinylAccentHex: string
  labelBgHex: string
}

export const DAY_6_EXPERIENCE_TEXT = {
  introTitle: 'Una noche, seis canciones y tú\u00A0♡',
  introBody:
    'Hay canciones que nos recuerdan a personas, momentos y sentimiento, siempre he pensaod en estas canciones , estas seis para ti. Cada una tiene un pedacito de lo que pienso, siento o simplemente quiero compartir contigo. quizas no todas sean de tu gusto o sean las que mas escuchas pero tan solo escucha su letra y lo que tengo que decir de porque me hacen pensar en ti, y se que te gustaran de esa manera',
  introButton: 'Comenzar nuestra noche',
  betweenSongsPrompt: '¿Escuchamos la siguiente?',
  finalLetterBody: `Y esas fueron las seis canciones que quería compartir contigo.

Cada una tiene una razón para estar aquí. Algunas me recuerdan cuánto me gustas, otras lo mucho que disfruto hablar contigo, lo bonita que eres, lo importante que te has vuelto para mí y todo lo que me gustaría vivir a tu lado.

Quizás no todas sean de tu estilo musical JAJAJA, pero quería que las escucharas porque cada una tiene algo que me recuerda a ti o a lo que siento.

Ojalá alguna se convierta en una de tus favoritas y que, cuando vuelvas a escucharla, te acuerdes de esta pequeña noche que preparé para ti.

Y quién sabe... quizás algún día encontremos una canción que sea completamente nuestra.

Con cariño,

Daniel ♡`,
  finalReturnButton: 'Volver a nuestra sala',
}

export const DAY_6_SONGS: Day6Song[] = [
  {
    id: 0,
    trackNumber: '01',
    title: 'KOKO',
    artist: 'Omar Courtz',
    dedication: `Hay algo en tu mirada que siempre consigue llamar mi atención. No sé si son tus ojos, la forma en que me miras o simplemente que eres tú, pero a veces me descubro mirándote más de la cuenta.

Y sí, también tengo que admitir que me encantas. Me gusta tenerte cerquita, robarte besitos y buscar cualquier excusa para acercarme a ti. Porque, cuando alguien me gusta tanto como tú, creo que es bastante difícil disimularlo.

Y si me preguntaran con quién quisiera compartir esos momentos, creo que mi respuesta sería bastante sencilla: contigo. ♡`,
    transitionAfter:
      'Bueno, creo que ya sabes cuánto me gustas... pero todavía tengo mucho más que decirte',
    coverImage: withBase('images/day6/koko.jpg'),
    deezerQuery: 'Omar Courtz KOKO',
    externalUrl: 'https://open.spotify.com/track/1tz7RZirwiuaJw2p0jbdHb',
    externalLabel: 'Abrir en Spotify',
    vinylAccentHex: '#7A9BFF',
    labelBgHex: '#192256',
  },
  {
    id: 1,
    trackNumber: '02',
    title: 'CONTIGO',
    artist: 'Lucho RK',
    dedication: `Puede que no sea el mejor bailarín del mundo y que tenga dos pies izquierdos. Además, tú misma me has dicho que me vas a enseñar a bailar. Pero hay algo que sí tengo claro: siempre voy a querer bailar contigo.

Y no hablo solamente de bailar. Hablo de compartir planes, reírnos por cualquier tontería, escucharte contarme hasta las cosas más pequeñas y estar ahí para ti cuando necesites hablar.

Me encanta cuando hablamos y simplemente dejamos que la conversación fluya, cuando te sueltas y me cuentas cosas tan únicas y especiales de ti. Como aquella noche en la que terminamos hablando hasta la madrugada. Son esos momentos los que me hacen darme cuenta de lo mucho que disfruto escucharte y compartir tiempo contigo.

Quiero que sepas que puedes contarme tus alegrías, tus preocupaciones y hasta las ocurrencias más inesperadas. Me gusta escucharte, conocerte y seguir descubriendo esas pequeñas cosas que te hacen ser tú.

Así que, aunque me tropiece, se me olviden los pasos o termine pisándote, siempre voy a encontrar una razón para seguir bailando contigo. ♡`,
    transitionAfter: 'Y si algo tengo claro, es que me encanta compartir mis días contigo',
    coverImage: withBase('images/day6/contigo.jpg'),
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/c1/6d/82/c16d8274-40e5-9d9e-5ce9-8bd0ecdc710a/mzaf_7920900496053701373.plus.aac.p.m4a',
    deezerQuery: 'Lucho RK CONTIGO',
    externalUrl: 'https://open.spotify.com/track/4YfiXtaSvZsRKwHwdI0qcL',
    externalLabel: 'Abrir en Spotify',
    vinylAccentHex: '#E86C3B',
    labelBgHex: '#7C2919',
  },
  {
    id: 2,
    trackNumber: '03',
    title: 'AHORA LA REINA',
    artist: 'Maluma',
    dedication: `Esta canción tiene un lugar especial para mí porque recuerdo perfectamente que fue la primera que te dediqué, cuando comenzamos a hablar el año pasado. Y si pudieras ver cómo te miraba yo en ese momento, entenderías por qué escogí precisamente esta.

Quería que supieras lo bonita que me parecías, incluso en esos momentos en los que quizás tú no conseguías verlo de la misma manera. Quería que entendieras que no necesitas maquillaje, filtros ni cambiar absolutamente nada para ser hermosa. Que no tienes que compararte con nadie ni dejar que las palabras de otra persona te hagan dudar de lo que vales.

Y también quería que, poco a poco, pudieras dejar atrás esas inseguridades que alguien pudo haber dejado en ti. Ojalá pudiera prestarte mis ojos por un instante para que te vieras como te veo yo. Para que vieras esa sonrisa, esa mirada y todo eso que hace que seas tan bonita.

Para mí siempre has sido una reina, Gabi. Y espero que nunca vuelvas a permitir que alguien te haga sentir lo contrario. ♡`,
    transitionAfter: 'Aunque creo que todavía no te he contado todo lo bonita que te veo',
    coverImage: withBase('images/day6/reina.jpg'),
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b2/58/d1/b258d162-64fa-d0c7-4620-a6d3ddc51cd0/mzaf_6079298584776980028.plus.aac.p.m4a',
    deezerQuery: 'Maluma La Reina',
    externalUrl: 'https://open.spotify.com/track/5KrBFRj0Vfq0QQjlyKs5Hr',
    externalLabel: 'Abrir en Spotify',
    vinylAccentHex: '#EED5A8',
    labelBgHex: '#332C2A',
  },
  {
    id: 3,
    trackNumber: '04',
    title: 'MI VIDA ERES TÚ',
    artist: 'Sonik El Dragón',
    dedication: `Quizás esta canción no sea mucho de tu gusto, pero para mí tiene un significado especial. Desde pequeño, canciones como esta me transmitían algo muy bonito, y ahora que la escucho, inevitablemente termino pensando en ti.

Me hace pensar en todas esas veces en las que apareces en mis pensamientos sin que siquiera lo planee. En cómo, entre tantas cosas que tengo por hacer, siempre encuentro un momento para pensar en ti, preguntarme cómo estás o imaginar algún plan que podamos compartir.

Quiero que sepas que te has convertido en alguien muy importante para mí. Eres una persona con la que me nace compartir mis sueños, mis alegrías, mis días buenos y también esos días en los que las cosas no salen como esperaba.

Me gusta pensar en todos los lugares que todavía nos quedan por conocer, los planes que podemos hacer y los recuerdos que nos faltan por construir. Y creo que una de las cosas que más ilusión me hace de todo eso es poder vivirlo contigo.

También me encanta tenerte cerca, mirarte y sentir que, por un momento, todo lo demás pasa a segundo plano. No sé cómo explicarlo, pero tienes esa manera tan tuya de hacer que mis días sean un poquito más bonitos.

Y aunque quizás la canción no sea tu favorita, quería compartirla contigo porque, de alguna manera, me recuerda a lo que significas para mí. ♡`,
    transitionAfter:
      'Hay personas que terminan convirtiéndose en parte de nuestros pensamientos favoritos',
    coverImage: withBase('images/day6/mivida.jpg'),
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/a7/24/87/a7248786-013e-ff62-977a-595a32600fc8/mzaf_8283306597572497549.plus.aac.p.m4a',
    deezerQuery: 'Sonyk El Dragon Mi Vida Eres Tu',
    externalUrl: 'https://www.youtube.com/watch?v=7cr3dE74l1w',
    externalLabel: 'Abrir en YouTube',
    vinylAccentHex: '#4E8F6E',
    labelBgHex: '#133322',
  },
  {
    id: 4,
    trackNumber: '05',
    title: 'EL DOCTORADO',
    artist: 'Tony Dize',
    dedication: `Esta canción también es de esas que quizás no escucharías por tu cuenta JAJAJA, pero tiene un significado muy especial para mí. Y creo que hay algo de lo que habla que quiero que sepas.

Tengo muchos sueños, metas y cosas que quiero conseguir. Quiero crecer, aprender, construir una carrera de la que me sienta orgulloso y alcanzar todo aquello por lo que tanto me esfuerzo. Pero hay algo que me hace todavía más ilusión: poder compartir todo eso contigo.

Porque, ¿de qué me serviría conseguir tantas cosas si después no pudiera girarme para contártelo, abrazarte y celebrar contigo? ¿De qué valdrían tantos esfuerzos si no pudiera compartir con alguien especial esa felicidad de haberlo logrado?

No quiero que seas solamente alguien con quien compartir mis buenas noticias. También quiero acompañarte en tus propios sueños, celebrar cada uno de tus logros, aplaudir tus avances y recordarte lo capaz que eres cuando tú misma llegues a dudarlo.

Quiero verte cumplir tus metas, escucharte contarme emocionada que conseguiste algo por lo que llevabas tanto tiempo trabajando y poder decirte lo orgulloso que estoy de ti. Quiero estar ahí en esos momentos, así como me gustaría que tú también pudieras acompañarme en los míos.

Porque para mí el éxito no se trata solamente de tener títulos, reconocimientos o conseguir todo aquello que alguna vez imaginé. También se trata de tener con quién disfrutarlo, a quién abrazar cuando las cosas salen bien y con quién seguir soñando después de alcanzar una meta.

Y si algún día consigo muchas de esas cosas por las que hoy trabajo tanto, espero poder mirarte y sentir que lo más bonito no fue solamente haberlas conseguido, sino tenerte a mi lado para disfrutarlas contigo.

No quiero que mis sueños sean solamente míos ni que los tuyos los tengas que recorrer sola. Me gustaría que pudiéramos acompañarnos, apoyarnos y celebrar cada paso que demos.

Porque, al final, hay logros que se sienten mucho más bonitos cuando tienes a alguien especial con quien compartirlos. Y yo quiero que tú seas esa persona en mi vida. ♡`,
    transitionAfter:
      'Y entre todos mis sueños, hay uno que me hace especial ilusión: compartirlos contigo',
    coverImage: withBase('images/day6/doctorado.jpg'),
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/70/5e/d6/705ed615-256e-7dc4-e4d3-d7c87c32aba0/mzaf_15960557255201074009.plus.aac.p.m4a',
    deezerQuery: 'Tony Dize El Doctorado',
    externalUrl: 'https://open.spotify.com/track/5pyfiFijwQvgjefPuzNLuo',
    externalLabel: 'Abrir en Spotify',
    vinylAccentHex: '#D9B77E',
    labelBgHex: '#4E311E',
  },
  {
    id: 5,
    trackNumber: '06',
    title: 'PROMETO',
    artist: 'Fonseca',
    dedication: `Esta última canción quería dedicártela porque habla de muchas de esas cosas que me gustaría vivir contigo. De los detalles, de acompañarte, de consentirte y de todas esas pequeñas promesas que nacen cuando alguien realmente te importa.

No quiero prometerte que todos los días serán perfectos, que nunca tendremos diferencias o que la vida siempre será sencilla. Pero sí quiero prometerte que voy a procurar hacerte sonreír, que voy a buscar maneras de sorprenderte y que siempre voy a tener ganas de consentirte.

Quiero acompañarte en cada paso de tu vida, en tus sueños, en tus decisiones y en cada una de esas metas que te propongas. Quiero estar cuando tengas buenas noticias para contarme, pero también cuando simplemente necesites compañía. Quiero conocer esos lugares que sueñas visitar, hacer planes contigo, regalarte mañanas bonitas y guardar recuerdos que algún día podamos mirar con una sonrisa.

También quiero que sigamos descubriéndonos sin afanes. Que podamos querernos a nuestro ritmo, disfrutar lo que estamos construyendo y dejar que las cosas bonitas vayan creciendo con el tiempo. No quiero apresurar nada, simplemente quiero disfrutar cada paso que demos juntos.

Te prometo muchas risas, pequeños detalles, abrazos inesperados, canciones, planes que quizás no salgan como los imaginamos y muchas ganas de seguir compartiendo contigo.

Y si algún día miramos hacia atrás, espero que tengamos muchísimas historias que recordar, lugares que nos hagan sonreír y momentos de esos que uno quisiera volver a vivir.

Me gustaría seguir tomándote de la mano mientras descubrimos todo lo que la vida tiene preparado para nosotros. No sé qué nos espera más adelante, Gabi, pero sí sé que me hace mucha ilusión que tú estés ahí.

Y si hay algo que quisiera que nunca olvidaras, es que me encanta la idea de seguir eligiendo compartir mi vida contigo, un día a la vez. ♡

Con mucho cariño,

Daniel ♡`,
    transitionAfter:
      'Me encanta la idea de seguir eligiendo compartir mi vida contigo, un día a la vez ♡',
    coverImage: withBase('images/day6/prometo.png'),
    previewUrl:
      'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/04/f5/25/04f52549-ce63-c018-72b4-61ef6913059c/mzaf_17615666217646992715.plus.aac.p.m4a',
    deezerQuery: 'Fonseca Prometo',
    externalUrl: 'https://open.spotify.com/search/Fonseca%20Prometo',
    externalLabel: 'Abrir en Spotify',
    vinylAccentHex: '#C9C0B5',
    labelBgHex: '#5B1E33',
  },
]
