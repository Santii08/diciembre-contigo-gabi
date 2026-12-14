export interface DestinationInfo {
  id: number
  title: string
  subtitle: string
  imageUrl?: string
  imageCaption?: string
  dedication: string
  dedicationPart2?: string
}

const DEST_BASE = `${import.meta.env.BASE_URL}destinations/`

export const DAY_10_TEXT = {
  title: 'Los lugares donde quiero perderme contigo ♡',
  subtitle: 'No son solo lugares que quiero conocer. Son lugares donde me imagino viviendo mil momentos contigo.',
  introNarrative:
    'Hice este pequeño universo con nuestro cofre de sueños en el centro y cinco lugares en los que muero por perderme contigo, mi cielo. En cada uno dejé un detalle pensado para nosotros y algo de todo lo que me encantaría vivir a tu lado.',
  enterButton: 'Explorar nuestro universo ♡',
  finalTag: 'Siguiente destino: adonde sea, pero siempre contigo.',
  finalLetter: `Mi amor hermoso, hoy quise abrirte un pedacito de todo eso que me imagino cuando pienso en nosotros.

Una escapadita a Medellín, una noche viendo las estrellas en medio de la montaña, una tarde sin afanes en un jacuzzi, caminar descalzos en una playa y, por encima de todo, ese sueño tan bonito de construir una vida juntos siempre agarraditos de la mano de Dios.

No sé exactamente cuándo iremos tachando cada uno de estos lugares de nuestra lista ni cómo nos sorprenderá la vida en el camino, pero me emociona demasiado saber que todo eso todavía nos espera por delante, mi cielo.

Quiero que coleccionemos viajes, fotos, anécdotas chistosas, madrugadas conversando y recuerdos de esos que dentro de muchos años nos hagan sonreír con solo acordarnos.

Gracias por hacer que hasta soñar con el futuro se sienta tan real y tan bonito, mi amor. Adonde nos lleve la vida, quiero seguir perdiéndome ahí contigo. ♡`,
} as const

export const MEDELLIN_PACK_ITEMS = [
  { id: 'camara', label: 'Cámara' },
  { id: 'ropa', label: 'Ropa cómoda' },
  { id: 'gafas', label: 'Gafas' },
  { id: 'perfume', label: 'Perfume' },
  { id: 'accesorio', label: 'Accesorio de viaje' },
] as const

export const GLAMPING_CONSTELLATIONS = [
  { id: 'norte', label: 'Estrella del Norte' },
  { id: 'corazon', label: 'Corazón de Orión' },
  { id: 'corona', label: 'Corona de Diciembre' },
] as const

export const DESTINATIONS_DATA: DestinationInfo[] = [
  {
    id: 1,
    title: 'Medellín: nuestra primera escapadita',
    subtitle: 'Destino I · Empaca tres cositas en nuestra maleta',
    dedication: `Me encanta imaginar un viaje los dos solos por Medellín, mi amor, caminando sin afán por la ciudad, probando comida rica, riéndonos en cualquier esquina, tomándonos fotos lindas y conociendo sitios nuevos de la mano.

No me importa si el plan nos sale súper organizado o si terminamos improvisando todo sobre la marcha. Lo que de verdad me emociona es saber que contigo cualquier salida se vuelve especial y que aún nos faltan muchísimas primeras veces por vivir juntos. ♡`,
  },
  {
    id: 2,
    title: 'Una noche de glamping: tú, yo y las estrellas',
    subtitle: 'Destino II · Prende las luces del domo y elige una constelación',
    imageUrl: `${DEST_BASE}glamping_dome.jpg`,
    imageCaption: 'Un rinconcito cálido entre pinos, la estufa encendida y toda la noche para los dos',
    dedication: `A veces sueño con una noche así, bien lejos del ruido de todo y sin nada de afán, solo tú y yo acurrucados bajo un cielo llenito de estrellas, mi cielo.

Ojalá muy pronto estemos mirando ese mismo cielo así, cerquita, abrazados y sin una pantalla de por medio, disfrutando simplemente de tenernos. ♡`,
  },
  {
    id: 3,
    title: 'Una tarde y una noche de jacuzzi',
    subtitle: 'Destino III · Cambia el ambiente entre atardecer, noche y cielo estrellado',
    imageUrl: `${DEST_BASE}jacuzzi_night.jpg`,
    imageCaption: 'Agua calientica, copas listas y la montaña entera frente a nosotros',
    dedication: `Me encantaría regalarnos una tarde entera sin tener que estar mirando el reloj, mi amor. Solo estar ahí contigo, hablar de mil cosas, reírnos por cualquier bobada, llenarte de besitos y sentir lo bonito que se siente tenerte tan cerca.

Me imagino viendo cómo se va escondiendo el sol frente a nosotros, mientras empieza a hacer friíto afuera y poco a poco van saliendo las estrellas sobre los dos. ♡`,
  },
  {
    id: 4,
    title: 'Perdernos en una playa juntos',
    subtitle: 'Destino IV · Elige si prefieres la playa de mañana, al atardecer o de noche',
    imageUrl: `${DEST_BASE}beach_sunset.jpg`,
    imageCaption: 'Palmeras frente al mar, cielo encendido y olas doradas al caer la tarde',
    dedication: `Quiero caminar contigo descalzos por la orilla del mar, meternos al agua a reírnos un rato, sacarte fotos lindas cuando menos te lo esperes y perdernos en una playa donde nadie nos moleste, mi cielo.

Porque contigo me pasa algo muy bonito, mi amor, y es que deja de importar demasiado en qué parte del mundo estemos; cuando estoy a tu lado, cualquier lugar se siente como mi lugar favorito. ♡`,
  },
  {
    id: 5,
    title: 'Primero, de la mano de Dios; después, de la mano del otro',
    subtitle: 'Destino V · El sueño más grande que guardo en mi corazón',
    imageUrl: `${DEST_BASE}seaside_promise.jpg`,
    imageCaption: 'Caminar tomados de la mano hacia todo lo que Dios tiene para nosotros',
    dedication: `Antes que cualquier viaje o cualquier plan en el mundo, mi mayor deseo es que siempre pongamos nuestra relación y nuestro futuro en manos de Dios. Darle gracias por habernos cruzado en el camino y pedirle que nos cuide, nos dé sabiduría y nos acompañe en cada etapa.

Porque de nada sirve soñar tan bonito si olvidamos quién nos mantiene firmes; quiero que siempre caminemos primero de la mano de Él, mi amor. ♡`,
    dedicationPart2: `Y si Dios y la vida nos permiten llegar hasta ese día tan esperado, hay algo que de verdad me acelera el corazón de solo pensarlo, mi cielo: verte caminar hacia mí, mirarte a los ojitos y saber que estoy frente a la mujer con la que quiero construir mi vida entera.

Todavía nos quedan mil cosas por vivir y mucho por recorrer juntos, pero no me cabe duda de que contigo quiero intentarlo todo. Y algún día, si Dios quiere, me encantaría poder llamarte mi esposa, mi amor. ♡`,
  },
]
