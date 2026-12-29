export type Day22DestId =
  | 'jamaica'
  | 'dolomitas'
  | 'tailandia'
  | 'bali'
  | 'capadocia'
  | 'namibia'
  | 'vietnam'
  | 'uyuni'
  | 'seychelles'
  | 'islandia'

export interface Day22Activity {
  title: string
  momentTitle: string
  momentText: string
}

export interface Day22DestinationSpec {
  id: Day22DestId
  order: number
  city: string
  country: string
  lat: number
  lon: number
  introQuote: string
  paragraphs: string[]
  activities: [Day22Activity, Day22Activity, Day22Activity]
  finalPhrase: string
  stampCode: string
  stampColor: string
}

export const DAY_22_ATLAS_DATA = {
  title: 'Los lugares del mundo que sueño descubrir contigo',
  subtitle: 'Diez destinos, miles de momentos y una sola persona con quien quiero vivirlos',
  introTitle:
    'Tengo muchos lugares por conocer, pero hay algo que tengo muy claro: quiero conocerlos contigo',
  startButton: 'Descubrir nuestros destinos',
  destinations: [
    {
      id: 'jamaica',
      order: 1,
      city: 'Jamaica',
      country: 'Caribe',
      lat: 18.1,
      lon: -77.3,
      introQuote:
        'Quiero que el Caribe sea uno de los primeros lugares donde escribamos una historia juntos.',
      paragraphs: [
        'Mi amor, imagino que llegamos a Jamaica y que lo primero que hacemos es dejar nuestras cosas para salir a conocer ese paraíso. Quiero que caminemos juntos por la playa, sin afán, sintiendo la arena bajo nuestros pies y escuchando el sonido del mar. Me imagino mirándote mientras contemplas el paisaje, porque seguramente voy a terminar más pendiente de tu sonrisa que de todo lo bonito que tengamos alrededor.',
        'Quiero despertarme contigo en una habitación rodeada de naturaleza, abrir las cortinas y descubrir el mar frente a nosotros. Imagino que desayunamos tranquilamente, compartimos frutas tropicales y planeamos el día entre besos, abrazos y esas pequeñas conversaciones que hacen que cualquier momento contigo sea especial.',
        'También quiero que tengamos una aventura de esas que recordaremos durante mucho tiempo. Me encantaría llevarte a las cascadas de Dunn\'s River, caminar contigo entre el agua y ayudarte a avanzar por las rocas mientras nos reímos cuando alguna corriente nos sorprenda. Quiero tomarte de la mano, cuidarte y disfrutar de esa sensación de estar descubriendo algo nuevo juntos.',
        'Y cuando llegue la tarde, quiero que subamos a un pequeño barco para alejarnos de la costa y encontrar una playa tranquila. Imagino que nadamos, descansamos bajo el sol y dejamos que el tiempo pase sin preocuparnos por nada. Al final del día, me encantaría sorprenderte con una cena frente al mar, iluminada por pequeñas velas, mientras el cielo se pinta de naranja y rosa. Quiero brindar contigo, abrazarte y pensar que no necesito estar en ningún otro lugar.',
      ],
      activities: [
        {
          title: 'Despertar frente al Caribe y desayunar juntos mientras contemplamos el mar.',
          momentTitle: 'Mañana frente al mar turquesa',
          momentText:
            'Imagino abrir las cortinas contigo, sentir la brisa tibia entrando por la ventana y desayunar sin prisas frutas frescas mientras escuchamos el vaivén tranquilo del Caribe.',
        },
        {
          title: 'Recorrer las cascadas de Dunn\'s River tomados de la mano, disfrutando de nuestra pequeña aventura.',
          momentTitle: 'Aventura en Dunn\'s River',
          momentText:
            'Subiendo paso a paso entre el agua fresca de las cascadas, tomándote fuerte de la mano cada vez que una corriente nos haga reír y celebrando cada tramo juntos.',
        },
        {
          title: 'Navegar hasta una playa escondida y terminar el día con una cena romántica frente al océano.',
          momentTitle: 'Cena con velas frente al océano',
          momentText:
            'Un cielo naranja y rosa cayendo despacio sobre el agua, velitas encendidas en la arena y nosotros brindando abrazados frente al mar en calma.',
        },
      ],
      finalPhrase:
        'Jamaica sería preciosa, pero estoy seguro de que lo más bonito sería tenerte a mi lado.',
      stampCode: 'JAM · CARIBE',
      stampColor: '#1E7A74',
    },
    {
      id: 'dolomitas',
      order: 2,
      city: 'Dolomitas',
      country: 'Italia',
      lat: 46.5,
      lon: 11.8,
      introQuote: 'Un refugio entre montañas, donde quisiera que el tiempo fuera solamente nuestro.',
      paragraphs: [
        'Mi amor, quiero llevarte a un lugar donde las montañas parezcan tocar el cielo y donde cada paisaje nos haga detenernos para contemplarlo. Imagino que llegamos a las Dolomitas en una mañana fresca, con el aire limpio y ese silencio tan especial que solamente se encuentra lejos del ruido de las ciudades.',
        'Me encantaría que nos alojáramos en una cabaña de madera con ventanas enormes, rodeada de montañas. Quiero despertar antes que tú, preparar algo rico para desayunar y acercarme a la cama para darte un beso. Después, abriríamos las cortinas y tendríamos frente a nosotros un paisaje que parecería una pintura.',
        'Uno de mis sueños sería llevarte al Lago di Braies. Quiero que alquilemos una pequeña barca de madera y recorramos juntos sus aguas de color esmeralda. Imagino que tú vas mirando las montañas mientras yo intento remar, que nos tomamos fotografías y que, en algún momento, dejamos de hablar simplemente para disfrutar de estar ahí. Quiero que ese recuerdo se quede contigo para siempre.',
        'También quiero preparar un picnic en medio de las praderas alpinas. Una manta, algo delicioso para comer, bebidas calientes y nosotros dos contemplando las montañas. Me imagino recostado contigo, abrazándote mientras te cuento lo feliz que me hace poder compartir esos momentos.',
        'Y al regresar a nuestra cabaña, quiero que encendamos la chimenea, nos pongamos cómodos y pasemos la noche conversando. Afuera hará frío, pero dentro tendremos ese pequeño refugio que construiremos con nuestros abrazos. Me encantaría quedarme dormido contigo, sintiendo que por un instante el mundo entero se detuvo para nosotros.',
      ],
      activities: [
        {
          title: 'Navegar juntos por el Lago di Braies en una barca de madera.',
          momentTitle: 'Lago di Braies en barca de madera',
          momentText:
            'El reflejo perfecto de los picos alpinos sobre el agua esmeralda mientras remo despacio y tú miras el horizonte con esa carita feliz que tanto me enamora.',
        },
        {
          title: 'Compartir un picnic romántico frente a las montañas alpinas.',
          momentTitle: 'Picnic en la pradera alpina',
          momentText:
            'Una manta extendida sobre el verde de la montaña, bebidas calientitas entre las manos y nosotros abrazados dejando pasar la tarde frente a los Alpes.',
        },
        {
          title: 'Pasar una noche en una cabaña con chimenea, ventanas panorámicas y una vista inolvidable.',
          momentTitle: 'Cabaña cálida entre la nieve y las montañas',
          momentText:
            'El fuego de la chimenea iluminando la madera, ventanales inmensos mirando la noche alpina y ese abrazo tibio donde se olvida el frío de afuera.',
        },
      ],
      finalPhrase:
        'Si el mundo tuviera un lugar para detener el tiempo, quisiera encontrarlo contigo entre esas montañas.',
      stampCode: 'ITA · DOLOMITAS',
      stampColor: '#3A5E4B',
    },
    {
      id: 'tailandia',
      order: 3,
      city: 'Tailandia',
      country: 'Sudeste Asiático',
      lat: 13.7,
      lon: 100.5,
      introQuote: 'Quiero descubrir contigo un mundo lleno de colores, sabores y aventuras.',
      paragraphs: [
        'Mi vida, Tailandia sería una aventura completamente diferente. Quiero que descubramos juntos un lugar lleno de colores, aromas, culturas y paisajes que seguramente nos dejarán sorprendidos a cada paso.',
        'Imagino que comenzamos el día temprano, caminando por las calles de una ciudad que apenas despierta. Quiero llevarte a conocer templos preciosos, contemplar su arquitectura y compartir contigo ese silencio especial que se siente en algunos de esos lugares. Me encantaría que camináramos despacio, que te tomara fotografías y que después nos sentáramos a desayunar algo típico mientras planeamos nuestra siguiente aventura.',
        'Pero también quiero llevarte hasta las islas de Krabi. Imagino que subimos juntos a un barco tradicional de cola larga y navegamos entre enormes formaciones rocosas que salen del mar. Quiero que descubras conmigo pequeñas playas escondidas, que nos metamos al agua y que hagamos snorkel para observar la vida marina. Me encantaría verte emocionada al descubrir cada rincón.',
        'Al terminar la tarde, quiero que tengamos una cena frente al mar. Una mesa para los dos, luces cálidas, el sonido de las olas y una brisa suave. Imagino que hablamos de todo lo que hemos conocido, de lo mucho que nos falta por descubrir y de lo bonito que es compartir la vida con alguien que convierte cualquier aventura en un recuerdo especial.',
      ],
      activities: [
        {
          title: 'Visitar templos tailandeses al amanecer y descubrir juntos su arquitectura y cultura.',
          momentTitle: 'Templos dorados al amanecer',
          momentText:
            'Las primeras luces doradas iluminando las agujas y detalles de los templos mientras caminamos tranquilos de la mano descubriendo un mundo distinto.',
        },
        {
          title: 'Navegar por las islas de Krabi, explorar playas escondidas y hacer snorkel.',
          momentTitle: 'Islas de Krabi y aguas turquesa',
          momentText:
            'Subidos en un bote tradicional rodeados de acantilados verdes que nacen del mar cristalino, listos para sumergirnos y sorprendernos con cada rincón.',
        },
        {
          title: 'Compartir una cena romántica frente al mar después de un día de aventuras.',
          momentTitle: 'Faroles cálidos junto al mar',
          momentText:
            'Una mesa para dos sobre la arena suave, farolitos cálidos columpiándose con la brisa y nuestra risa mezclándose con las olas.',
        },
      ],
      finalPhrase: 'Quiero que cada lugar nuevo que descubramos tenga una historia nuestra.',
      stampCode: 'THA · KRABI',
      stampColor: '#B57B2E',
    },
    {
      id: 'bali',
      order: 4,
      city: 'Bali',
      country: 'Indonesia',
      lat: -8.4,
      lon: 115.2,
      introQuote:
        'Un pequeño paraíso donde quiero consentirte y hacerte sentir que no existe ninguna prisa.',
      paragraphs: [
        'Mi amor, Bali es uno de esos lugares que imagino como un sueño. Quiero que tengamos unos días para desconectarnos de todo, olvidarnos de los horarios y dedicarnos a disfrutar de nuestra compañía.',
        'Imagino que llegamos a una villa rodeada de vegetación, con una piscina privada y una vista increíble hacia la selva. Quiero que abras la puerta y te sorprendas con ese lugar que escogí pensando en nosotros. Me encantaría prepararte un desayuno especial y compartirlo contigo junto a la piscina, mientras el sol ilumina poco a poco las hojas y el paisaje.',
        'Quiero que exploremos juntos sus cascadas. Imagino que caminamos entre senderos tropicales, escuchamos el sonido del agua y llegamos a una caída natural rodeada de vegetación. Quiero que nos acerquemos, que disfrutemos del agua y que tengamos fotografías preciosas de ese día. Pero, sobre todo, quiero que tengamos ese recuerdo de haber llegado hasta allí juntos.',
        'También quiero recorrer los arrozales de Bali contigo. Caminar por sus senderos, descubrir pequeños rincones, probar comida local y detenernos cada vez que encontremos un paisaje que merezca una fotografía. Me encantaría sorprenderte al final del viaje con una cena privada en un jardín iluminado con pequeñas luces, flores y velas. Una noche tranquila, solamente para nosotros, en la que pueda mirarte y recordarte lo mucho que te amo.',
      ],
      activities: [
        {
          title: 'Desayunar juntos en una villa tropical con piscina privada.',
          momentTitle: 'Desayuno en nuestra villa en la selva',
          momentText:
            'El sol asomándose entre palmeras y neblina suave mientras compartimos desayuno frente a la piscina infinita sin tener que mirar el reloj.',
        },
        {
          title: 'Explorar cascadas y arrozales, descubriendo los paisajes más hermosos de Bali.',
          momentTitle: 'Senderos de arrozales y cascadas',
          momentText:
            'Caminando por senderos verdes rodeados de terrazas y escuchando caer el agua fresca entre helechos tropicales mientras guardamos fotos preciosas.',
        },
        {
          title: 'Compartir una cena privada en un jardín iluminado bajo el cielo tropical.',
          momentTitle: 'Jardín de flores y velas bajo la noche',
          momentText:
            'Pétalos sobre la mesa, luces tibias colgando de los árboles y una noche hecha únicamente para mirarte y recordarte cuánto te amo.',
        },
      ],
      finalPhrase:
        'Bali sería nuestro pequeño paraíso, pero mi lugar favorito seguiría siendo a tu lado.',
      stampCode: 'IDN · BALI',
      stampColor: '#2E6D5B',
    },
    {
      id: 'capadocia',
      order: 5,
      city: 'Capadocia',
      country: 'Turquía',
      lat: 38.6,
      lon: 34.8,
      introQuote: 'Quiero que algún día veamos juntos un amanecer que nunca olvidemos.',
      paragraphs: [
        'Mi niña bonita, hay lugares que parecen sacados de un cuento, y Capadocia es uno de ellos. Quiero que algún día podamos despertar muy temprano, todavía con sueño, arreglarnos juntos y salir a contemplar uno de los amaneceres más especiales del mundo.',
        'Imagino que llegamos a un mirador mientras el cielo comienza a iluminarse. Poco a poco aparecen decenas de globos aerostáticos flotando sobre los valles. Quiero que estés a mi lado, que te abrace por la cintura y que contemplemos ese espectáculo sin necesidad de decir demasiado. Después, me encantaría que viviéramos la experiencia de subir juntos a uno de esos globos y observar desde las alturas las formaciones rocosas y los paisajes de Capadocia.',
        'Quiero que recorramos sus valles, que descubramos pequeñas tiendas, que probemos dulces turcos y que nos perdamos por sus calles. Me encantaría llevarte a un hotel construido dentro de la roca, con una terraza desde la que podamos contemplar el paisaje. Imagino que nos sentamos juntos al atardecer, compartimos algo de tomar y nos quedamos viendo cómo cambia el color de las montañas.',
        'Y por la noche quiero sorprenderte con una cena en un restaurante excavado en piedra. Un lugar cálido, con iluminación tenue, comida deliciosa y una atmósfera íntima. Quiero que sea una de esas noches en las que nos miramos y sabemos que estamos viviendo algo que alguna vez soñamos.',
      ],
      activities: [
        {
          title: 'Ver el amanecer entre globos aerostáticos y, si las condiciones lo permiten, volar juntos sobre Capadocia.',
          momentTitle: 'Amanecer entre cientos de globos',
          momentText:
            'El cielo tiñéndose de rosa y oro mientras decenas de globos flotan despacio sobre los valles y yo te abrazo fuerte viendo tu cara de asombro.',
        },
        {
          title: 'Recorrer los valles y descubrir sus paisajes, tiendas y rincones escondidos.',
          momentTitle: 'Valles color miel al atardecer',
          momentText:
            'Caminando por callejuelas de piedra antigua, probando dulces turcos y viendo caer la tarde desde la terraza de nuestro hotel en la roca.',
        },
        {
          title: 'Cenar en un restaurante dentro de la roca y contemplar las luces de la ciudad.',
          momentTitle: 'Noche íntima entre muros de piedra',
          momentText:
            'Lámparas turcas de colores proyectando sombras cálidas sobre la roca mientras celebramos estar viviendo un sueño cumplido.',
        },
      ],
      finalPhrase:
        'Quiero que algún día miremos el mismo amanecer desde el cielo y pensemos: lo logramos, estamos aquí juntos.',
      stampCode: 'TUR · CAPADOCIA',
      stampColor: '#B86442',
    },
    {
      id: 'namibia',
      order: 6,
      city: 'Namibia',
      country: 'África del Sur',
      lat: -24.7,
      lon: 15.3,
      introQuote:
        'Quiero perderme contigo en un paisaje infinito y encontrar que nuestro mundo está justo donde estamos los dos.',
      paragraphs: [
        'Mi amor, quiero que conozcamos un lugar completamente distinto a todo lo que hemos visto. Namibia tiene esos paisajes inmensos que hacen que uno se sienta pequeño frente a la naturaleza. Imagino que llegamos al desierto y nos encontramos rodeados de dunas rojizas que parecen no terminar nunca.',
        'Quiero que hagamos una excursión juntos por las dunas de Sossusvlei. Imagino que caminamos sobre la arena, que nos reímos intentando subir las pendientes y que nos detenemos de vez en cuando para contemplar el paisaje. Quiero tomarte de la mano mientras caminamos y ayudarte cuando el camino se vuelva difícil. Después, quiero que encontremos un lugar bonito para sentarnos, descansar y contemplar ese horizonte inmenso.',
        'También quiero llevarte a Deadvlei, ese paisaje tan particular de árboles antiguos rodeados de arena clara y enormes dunas. Me encantaría que camináramos juntos por allí y tomáramos fotografías que parezcan irreales. Quiero que tengamos un recuerdo diferente, uno de esos que no se parecen a ningún otro viaje.',
        'Pero creo que mi momento favorito sería la noche. Imagino que nos alojamos en un lodge apartado, lejos de las luces de la ciudad. Cenamos juntos y después salimos a contemplar el cielo. Quiero que veamos miles de estrellas, que intentemos reconocer constelaciones y que nos quedemos abrazados bajo la Vía Láctea. Me encantaría decirte que, aunque estemos en medio de un desierto enorme, no hay ningún lugar en el que prefiera estar.',
      ],
      activities: [
        {
          title: 'Subir juntos las dunas de Sossusvlei y contemplar el desierto desde lo alto.',
          momentTitle: 'Crestas doradas y rojas de Sossusvlei',
          momentText:
            'Subiendo paso a paso de la mano por la arena tibia hasta la cima para sentarnos a mirar ese mar infinito de dunas iluminado por el sol.',
        },
        {
          title: 'Fotografiar y recorrer el paisaje extraordinario de Deadvlei.',
          momentTitle: 'Árboles antiguos en Deadvlei',
          momentText:
            'Un contraste irreal de arcilla blanca, árboles oscuros y dunas anaranjadas gigantes detrás mientras nos tomamos fotos únicas.',
        },
        {
          title: 'Pasar una noche en un lodge bajo un cielo lleno de estrellas y contemplar juntos la Vía Láctea.',
          momentTitle: 'Abrazados bajo la Vía Láctea',
          momentText:
            'Lejos de cualquier luz artificial, con la Vía Láctea cruzando todo el cielo sobre nosotros y tú refugiada en mi abrazo.',
        },
      ],
      finalPhrase:
        'Incluso en medio del desierto más inmenso, mi lugar seguro seguiría siendo tu abrazo.',
      stampCode: 'NAM · SOSSUSVLEI',
      stampColor: '#A84B2F',
    },
    {
      id: 'vietnam',
      order: 7,
      city: 'Vietnam',
      country: 'Bahía de Ha Long',
      lat: 20.9,
      lon: 107.1,
      introQuote:
        'Quiero navegar contigo hacia lugares que parezcan existir solamente en nuestros sueños.',
      paragraphs: [
        'Mi vida, Vietnam sería una de esas aventuras que quiero recordar durante toda la vida. Quiero que descubramos juntos sus paisajes, su cultura, su gastronomía y esos lugares que parecen sacados de una película.',
        'Imagino que llegamos a la bahía de Ha Long y vemos enormes formaciones rocosas elevándose sobre el agua. Quiero que subamos a un barco tradicional para recorrer la bahía, que encontremos pequeños rincones entre las montañas y que nos sentemos en la cubierta a contemplar el paisaje. Me encantaría que tuviéramos una habitación con vista al mar, para que podamos despertar juntos y descubrir el amanecer desde allí.',
        'Quiero que hagamos kayak por sus aguas tranquilas, que exploremos cuevas y que descubramos pequeñas lagunas escondidas entre las formaciones rocosas. Imagino que remamos juntos, que nos equivocamos de dirección alguna vez y terminamos riéndonos de nuestra propia aventura. Quiero que sintamos esa libertad de estar lejos de casa, pero juntos.',
        'Y cuando caiga la noche, quiero que cenemos a bordo del barco. Una cena tranquila, con las luces reflejadas en el agua y el sonido suave del mar. Me encantaría salir después a la cubierta, abrazarte y quedarnos contemplando el cielo. Al amanecer, quiero despertar contigo, compartir un desayuno y ver cómo la luz aparece lentamente sobre la bahía.',
      ],
      activities: [
        {
          title: 'Navegar y pasar una noche en un barco tradicional por la bahía de Ha Long.',
          momentTitle: 'Velero tradicional entre montañas de piedra',
          momentText:
            'Deslizándonos en silencio entre gigantes verdes cubiertos de niebla suave mientras contemplamos el agua tranquila desde la cubierta.',
        },
        {
          title: 'Explorar cuevas y lagunas escondidas en kayak.',
          momentTitle: 'Remando por lagunas escondidas',
          momentText:
            'Cruzando pequeños túneles naturales de roca en nuestro kayak, riéndonos si nos torcemos al remar y descubriendo lagunas secretas.',
        },
        {
          title: 'Cenar juntos sobre el agua y despertar contemplando el amanecer desde el barco.',
          momentTitle: 'Amanecer sereno desde la cubierta',
          momentText:
            'Farolitos reflejados sobre la bahía tranquila en la noche y el primer rayo dorado asomando al despertar abrazados frente al mar.',
        },
      ],
      finalPhrase:
        'Quiero navegar por muchos lugares, pero siempre saber que mi destino favorito es volver a ti.',
      stampCode: 'VNM · HA LONG',
      stampColor: '#2B616E',
    },
    {
      id: 'uyuni',
      order: 8,
      city: 'Salar de Uyuni',
      country: 'Bolivia',
      lat: -20.1,
      lon: -67.5,
      introQuote:
        'Quiero que el cielo y la tierra se reflejen, y que nosotros seamos parte de ese paisaje.',
      paragraphs: [
        'Mi amor, este lugar me parece simplemente extraordinario. Quiero llevarte a un paisaje en el que sea difícil distinguir dónde termina la tierra y dónde comienza el cielo. Imagino que llegamos durante la temporada adecuada para encontrar el famoso efecto espejo y que, al mirar alrededor, vemos las nubes reflejadas bajo nuestros pies.',
        'Quiero que recorramos el salar juntos, que nos tomemos fotografías jugando con las perspectivas y que nos riamos intentando crear imágenes divertidas. Pero también quiero fotografías bonitas, de esas en las que estamos abrazados y parece que el cielo nos rodea por completo.',
        'Me encantaría que encontremos un lugar tranquilo para detenernos y contemplar el paisaje. Quiero que caminemos tomados de la mano sobre esa superficie inmensa, que nos detengamos para mirarnos y que disfrutemos de la sensación de estar en un lugar que parece de otro planeta.',
        'Y quiero que vivamos un atardecer allí. Imagino que el horizonte se llena de tonos rosados, violetas y naranjas, mientras el reflejo del cielo crea una imagen impresionante alrededor de nosotros. Me encantaría preparar un pequeño picnic, sentarnos juntos y compartir ese momento. Quiero abrazarte y decirte que hay paisajes que son difíciles de explicar con palabras, pero que contigo hasta el silencio se vuelve especial.',
      ],
      activities: [
        {
          title: 'Recorrer el salar durante la temporada del efecto espejo y fotografiar nuestros reflejos.',
          momentTitle: 'Caminando sobre las nubes reflejadas',
          momentText:
            'El cielo entero reflejado exactamente bajo nuestros pies, haciéndonos sentir que caminamos juntos en medio de las nubes.',
        },
        {
          title: 'Crear fotografías divertidas y románticas jugando con la perspectiva del horizonte.',
          momentTitle: 'Fotos infinitas en el horizonte blanco',
          momentText:
            'Riéndonos mientras acomodamos la cámara para sacar fotos creativas, seguidas de un abrazo que parece suspendido entre dos cielos.',
        },
        {
          title: 'Compartir un picnic al atardecer mientras el cielo se refleja sobre el agua.',
          momentTitle: 'Atardecer violeta y rosa sobre el espejo',
          momentText:
            'El cielo encendiéndose en tonos pastel reflejados alrededor nuestro mientras compartimos algo rico en medio de tanta inmensidad.',
        },
      ],
      finalPhrase: 'Si el cielo pudiera convertirse en un lugar, quisiera caminarlo contigo.',
      stampCode: 'BOL · UYUNI',
      stampColor: '#6C5A8F',
    },
    {
      id: 'seychelles',
      order: 9,
      city: 'Seychelles',
      country: 'Océano Índico',
      lat: -4.6,
      lon: 55.5,
      introQuote:
        'Quiero regalarte días de tranquilidad, mar y momentos en los que solamente importe estar juntos.',
      paragraphs: [
        'Mi amor, Seychelles es uno de esos destinos que parecen hechos para descansar y disfrutar de la vida. Quiero que tengamos unos días sin prisas, sin pendientes y sin preocupaciones. Solamente nosotros dos, descubriendo playas preciosas y disfrutando de cada instante.',
        'Imagino que alquilamos bicicletas y recorremos juntos los caminos de una isla tropical. Quiero que paremos cada vez que encontremos una playa bonita, que caminemos por la arena y que descubramos pequeñas cafeterías o restaurantes junto al mar. Me encantaría verte disfrutando de cada paisaje y guardar fotografías de todos esos momentos.',
        'También quiero que conozcamos las playas rodeadas de enormes rocas de granito. Imagino que nadamos en aguas cristalinas, hacemos snorkel y descubrimos la vida marina. Quiero que tengamos tiempo para jugar, reírnos y descansar bajo la sombra de las palmeras. Y si encontramos una playa tranquila, me encantaría quedarme contigo contemplando el mar durante horas.',
        'Para cerrar uno de esos días, quiero organizar un picnic frente al océano. Una manta, frutas frescas, algo rico para comer y una vista increíble. Imagino que el sol comienza a bajar, que nos abrazamos y que te digo lo feliz que me hace poder compartir esos días contigo. Quiero que sea uno de esos viajes en los que no necesitamos hacer demasiado para sentir que estamos viviendo algo extraordinario.',
      ],
      activities: [
        {
          title: 'Recorrer juntos una isla tropical en bicicleta y descubrir playas escondidas.',
          momentTitle: 'Paseo en bicicleta entre palmeras',
          momentText:
            'Pedaleando sin afán por senderos sombreados y deteniéndonos en cada calita solitaria que nos llame la atención.',
        },
        {
          title: 'Nadar y hacer snorkel en aguas cristalinas rodeadas de formaciones de granito.',
          momentTitle: 'Rocas de granito y mar transparente',
          momentText:
            'Entre enormes esculturas de piedra rosa y agua tan clara que invita a nadar tomados de la mano toda la mañana.',
        },
        {
          title: 'Compartir un picnic privado frente al mar mientras contemplamos el atardecer.',
          momentTitle: 'Picnic frente al océano dorado',
          momentText:
            'Una manta sobre la arena blanca, frutas frescas y el sol ocultándose despacio mientras te abrazo con calma.',
        },
      ],
      finalPhrase:
        'No necesito que todos los días sean extraordinarios; me basta con que sean contigo.',
      stampCode: 'SYC · ÍNDICO',
      stampColor: '#257B92',
    },
    {
      id: 'islandia',
      order: 10,
      city: 'Islandia',
      country: 'Atlántico Norte',
      lat: 64.9,
      lon: -19.0,
      introQuote: 'Quiero conocer contigo un lugar donde la naturaleza parezca contar historias.',
      paragraphs: [
        'Mi amor, Islandia sería una aventura completamente diferente. Quiero que conozcamos juntos un lugar en el que la naturaleza parezca tener su propia magia. Imagino que viajamos por carreteras rodeadas de montañas, campos volcánicos y paisajes que cambian a cada kilómetro.',
        'Quiero que hagamos un recorrido para conocer sus cascadas. Imagino que llegamos a una de ellas y sentimos cómo el agua cae con una fuerza impresionante. Quiero que nos acerquemos, que tomemos fotografías y que disfrutemos de esa sensación de estar frente a algo tan inmenso. También quiero llevarte a una playa de arena negra, caminar contigo por la orilla y contemplar las olas del Atlántico golpeando las formaciones rocosas.',
        'Me encantaría que conozcamos una laguna glaciar y observemos los enormes bloques de hielo flotando lentamente sobre el agua. Quiero que compartamos ese asombro, que nos abracemos para protegernos del frío y que tengamos fotografías que nos recuerden lo increíble que fue conocer ese lugar juntos.',
        'Pero hay algo que me emociona especialmente: imaginar que nos alojamos en una cabaña acogedora, lejos de las luces de la ciudad. Por la noche, salimos a mirar el cielo con la esperanza de encontrar una aurora boreal. Si tenemos suerte y las condiciones nos acompañan, veremos cómo las luces verdes comienzan a bailar sobre nosotros. Quiero abrazarte, contemplar ese espectáculo contigo y guardar ese instante como uno de los recuerdos más bonitos de nuestra vida.',
      ],
      activities: [
        {
          title: 'Explorar cascadas, glaciares y playas de arena negra.',
          momentTitle: 'Cascadas inmensas y arena volcánica',
          momentText:
            'Sintiendo la brisa helada de una cascada gigante caer entre rocas oscuras y caminando pegaditos junto a las olas del Atlántico.',
        },
        {
          title: 'Contemplar juntos una laguna glaciar y descubrir sus paisajes.',
          momentTitle: 'Bloques de hielo en la laguna glaciar',
          momentText:
            'Gigantes de hielo azul flotando con calma absoluta mientras nos damos calor tomados de la mano frente al silencio del norte.',
        },
        {
          title: 'Alojarse en una cabaña acogedora y buscar auroras boreales bajo el cielo islandés.',
          momentTitle: 'Bailando bajo las auroras boreales',
          momentText:
            'Luces verdes y violetas ondulando sobre nuestra cabaña de madera mientras nos abrazamos mirando al cielo sin decir palabra.',
        },
      ],
      finalPhrase:
        'Quiero conocer todas las maravillas del mundo, pero ninguna tendría sentido si no puedo compartirlas contigo.',
      stampCode: 'ISL · AURORA',
      stampColor: '#3C4D7A',
    },
  ] as Day22DestinationSpec[],
  finalLetter: [
    'Mi amor,',
    'Quiero que algún día tengamos tantas historias de viajes que nos cueste elegir cuál contar primero.',
    'Quiero conocer contigo playas escondidas, montañas que nos dejen sin palabras, ciudades que nunca hayamos visitado y lugares que parezcan sacados de nuestros sueños.',
    'Quiero verte emocionarte al descubrir un lugar nuevo, tomarte fotografías sin que te des cuenta, probar contigo comidas que nunca hayamos imaginado y sorprenderte con planes que no estén escritos en ninguna guía.',
    'Quiero que tengamos aventuras grandes y pequeñas: desde navegar por aguas cristalinas hasta perdernos por las calles de un pueblito; desde dormir bajo un cielo lleno de estrellas hasta despertar juntos en una ciudad desconocida.',
    'Y también quiero que, cuando volvamos a casa, tengamos fotografías, boletos, recuerdos y miles de anécdotas que nos hagan sonreír.',
    'Tengo diez destinos en esta lista, pero muchísimas más aventuras en mi imaginación. Y todas tienen algo en común: me hace muchísima ilusión vivirlas contigo.',
    'El mundo es enorme, mi amor, y qué bonito sería recorrer una parte de él tomados de la mano.',
    'No sé cuál será nuestro próximo destino, ni cuándo podremos conocer todos estos lugares, pero sí sé con quién quiero hacerlo.',
    'Te amo, mi compañera de aventuras. ❤️',
  ],
  closingQuote: 'Nuestro próximo destino todavía no tiene fecha, pero ya tiene compañía',
  closingButton: 'Volver a soñar contigo',
} as const
