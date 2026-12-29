export interface FloatingVoucher {
  id: string
  title: string
  description: string
  tag: string
}

export const FLOATING_VOUCHERS: FloatingVoucher[] = [
  {
    id: 'besos-viaje',
    title: 'Vale por todos los besos que no te di durante el viaje',
    description:
      'Para cobrarlos con intereses apenas nos veamos, sin límite de tiempo y con muchos abrazos incluidos.',
    tag: 'Besos pendientes',
  },
  {
    id: 'postrecito',
    title: 'Vale por un postrecito juntos',
    description:
      'Tú escoges el lugar y el dulce que más se te antoje; yo me encargo de consentirte esa tarde.',
    tag: 'Plan dulce',
  },
  {
    id: 'galletas-oreo',
    title: 'Vale por unas galletitas de Oreo de Navidad',
    description:
      'Para disfrutar juntos unas Oreo navideñas bien ricas mientras conversamos y nos reímos un rato.',
    tag: 'Antojito navideño',
  },
  {
    id: 'dia-compras',
    title: 'Vale por un día de compras',
    description:
      'Un día completo para pasear juntos, probar cositas bonitas, caminar de la mano y consentirte.',
    tag: 'Paseo juntos',
  },
  {
    id: 'lo-que-quieras',
    title: 'Vale por lo que tú quieras, mi amor',
    description:
      'Un comodín libre para que elijas exactamente el plan, antojo o capricho que tengas ese día.',
    tag: 'Comodín especial',
  },
  {
    id: 'cena-juntos',
    title: 'Vale por una cena juntos',
    description:
      'Una noche bonita arreglados para los dos, buena comida, charla larga y tiempo sin afán.',
    tag: 'Cita nocturna',
  },
  {
    id: 'peli-juntos',
    title: 'Vale por una peli juntos',
    description:
      'Tú eliges la película, yo llevo los snacks y nos quedamos acurrucados viendo toda la función.',
    tag: 'Noche de peli',
  },
  {
    id: 'picnic-tarde',
    title: 'Vale por un picnic al atardecer',
    description:
      'Manta en el pasto, cositas ricas para picar y una tarde entera viendo cambiar los colores del cielo.',
    tag: 'Plan al aire libre',
  },
  {
    id: 'tarde-cafe',
    title: 'Vale por una tarde de café y charla',
    description:
      'Para sentarnos en un café bonito, pedir algo delicioso y ponernos al día mirándonos a los ojitos.',
    tag: 'Tarde tranquila',
  },
  {
    id: 'desayuno-juntos',
    title: 'Vale por un desayuno especial preparado para ti',
    description:
      'Empezar una mañana consintiéndote con algo rico hecho con todo mi cariño.',
    tag: 'Mañana bonita',
  },
  {
    id: 'helado-espontaneo',
    title: 'Vale por una salida espontánea por un helado',
    description:
      'Cualquier tarde en la que quieras escaparte un ratito conmigo a caminar y comer helado.',
    tag: 'Escapada rápida',
  },
  {
    id: 'abrazos-infinitos',
    title: 'Vale por mil abrazos sin afán',
    description:
      'Para esos días en los que solo necesites quedarte pegadita a mí y olvidarte del resto del mundo.',
    tag: 'Cariñitos',
  },
  {
    id: 'paseo-nocturno',
    title: 'Vale por una vuelta nocturna viendo luces',
    description:
      'Salir de noche en carro escuchando tus canciones favoritas y parar a mirar las luces de la ciudad.',
    tag: 'Noche nuestra',
  },
  {
    id: 'cita-sorpresa',
    title: 'Vale por una cita sorpresa planeada por mí',
    description:
      'No tienes que organizar nada: solo ponte bonita y déjate sorprender ese día.',
    tag: 'Sorpresa total',
  },
]
