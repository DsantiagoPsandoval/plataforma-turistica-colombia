import type {
  Destination,
  Experience,
  GastronomyDish,
  RegionInfo,
  Testimonial,
  Vehicle,
} from '../types';

export const COLOMBIA_REGIONS: RegionInfo[] = [
  {
    id: 'reg-caribe',
    slug: 'caribe',
    name: 'Caribe',
    subtitle: 'Playas turquesa, ciudades amuralladas y música vallenata',
    description:
      'El norte de Colombia deslumbra con el mar Caribe, la arquitectura colonial de Cartagena, la Sierra Nevada de Santa Marta, el desierto de La Guajira y el archipiélago de San Andrés.',
    climate: 'Cálido tropical (26°C – 33°C)',
    image_url:
      'https://images.unsplash.com/photo-1583997052103-b4a1cb974ce5?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'reg-andina',
    slug: 'andina',
    name: 'Andina',
    subtitle: 'Cordilleras, café de origen, pueblos patrimonio e innovación',
    description:
      'Atravesada por tres cordilleras, concentra la mayor diversidad climática y cultural del país: Bogotá, Medellín, el Paisaje Cultural Cafetero, Villa de Leyva, Barichara y Santander.',
    climate: 'Templado a frío de montaña (12°C – 24°C)',
    image_url:
      'https://images.unsplash.com/photo-1568632234157-ce7aecd03d0d?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'reg-pacifica',
    slug: 'pacifica',
    name: 'Pacífica',
    subtitle: 'Selva húmeda, avistamiento de ballenas y gastronomía del mar',
    description:
      'Un santuario natural donde la selva del Chocó toca el océano Pacífico. Destino privilegiado para el ecoturismo, surf, aguas termales y avistamiento de ballenas jorobadas.',
    climate: 'Húmedo tropical (24°C – 30°C)',
    image_url:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'reg-amazonia',
    slug: 'amazonia',
    name: 'Amazonía',
    subtitle: 'El pulmón verde del planeta y culturas ancestrales',
    description:
      'Selva virgen, ríos imponentes, delfines rosados, victoria regia y comunidades indígenas que comparten su sabiduría milenaria alrededor de Leticia y el Parque Amacayacu.',
    climate: 'Selvático cálido y húmedo (25°C – 32°C)',
    image_url:
      'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'reg-orinoquia',
    slug: 'orinoquia',
    name: 'Orinoquía',
    subtitle: 'Llanuras infinitas, cultura llanera y el río de los cinco colores',
    description:
      'Amaneceres de sabana, joropo, fauna silvestre y el espectáculo irrepetible de Caño Cristales en la Serranía de la Macarena.',
    climate: 'Cálido de sabana (24°C – 34°C)',
    image_url:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
  },
];

export const COLOMBIA_DESTINATIONS: Destination[] = [
  // ================= REGIÓN CARIBE (5) =================
  {
    id: 'dest-cartagena',
    slug: 'cartagena-de-indias',
    name: 'Cartagena de Indias',
    region: 'Caribe',
    department: 'Bolívar',
    location: 'Bolívar, Caribe Colombiano',
    short_description:
      'Ciudad Amurallada Patrimonio de la Humanidad, balcones coloniales y playas caribeñas.',
    description:
      'Cartagena combina cuatro siglos de historia fortificada con una vibrante vida cultural y gastronómica. Camina por sus murallas al atardecer, explora Getsemaní y navega hacia las aguas cristalinas de las Islas del Rosario.',
    duration: '3 días / 2 noches',
    price_cop: 680000,
    max_daily_capacity: 35,
    attractions: [
      'Ciudad Amurallada y Torre del Reloj',
      'Castillo de San Felipe de Barajas',
      'Barrio artístico de Getsemaní',
      'Archipiélago Islas del Rosario',
    ],
    activities: [
      'Recorrido histórico guiado',
      'Navegación a Islas del Rosario y snorkel',
      'Ruta gastronómica caribeña',
      'Atardecer en las murallas',
    ],
    representative_gastronomy: ['Arroz con coco y pescado frito', 'Cazuela de mariscos', 'Arepa de huevo'],
    location_info: 'Costa norte de Colombia, a 1 hora 20 min en vuelo desde Bogotá (Aeropuerto Rafael Núñez).',
    recommendations: [
      'Usar ropa fresca de algodón, sombrero y protector solar biodegradable.',
      'Recorrer el centro histórico temprano en la mañana o después de las 4:00 p. m.',
      'Hidratarse constantemente por la humedad costera.',
    ],
    included_services: [
      'Transporte turístico climatizado',
      'City tour histórico guiado',
      'Seguro de asistencia al viajero',
    ],
    highlights: ['Patrimonio UNESCO', 'Islas del Rosario', 'Getsemaní'],
    image_url:
      'https://images.unsplash.com/photo-1583997052103-b4a1cb974ce5?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1583997052103-b4a1cb974ce5?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    active: true,
  },
  {
    id: 'dest-santa-marta',
    slug: 'santa-marta',
    name: 'Santa Marta',
    region: 'Caribe',
    department: 'Magdalena',
    location: 'Magdalena, Caribe Colombiano',
    short_description:
      'La bahía más linda de América, entre el mar Caribe y la Sierra Nevada.',
    description:
      'Fundada en 1525, Santa Marta es la ciudad más antigua de Colombia y puerta de entrada a la Sierra Nevada. Combina playas doradas, arquitectura republicana y los bosques de niebla de Minca a menos de 45 minutos.',
    duration: '3 días / 2 noches',
    price_cop: 590000,
    max_daily_capacity: 30,
    attractions: [
      'Centro Histórico y Parque de los Novios',
      'Quinta de San Pedro Alejandrino',
      'Bahía Concha y Playa Blanca',
      'Minca y cascadas de Marinka',
    ],
    activities: [
      'City tour patrimonial',
      'Avistamiento de aves en Minca',
      'Buceo en Taganga',
      'Pasadía en playas de la bahía',
    ],
    representative_gastronomy: ['Cayeye con queso costeño', 'Pescado en salsa de coco', 'Ceviche samario'],
    location_info: 'Capital del departamento del Magdalena, con Aeropuerto Internacional Simón Bolívar.',
    recommendations: [
      'Combinar un día de playa con un día de montaña en Minca.',
      'Llevar repelente ecológico si subes a la Sierra Nevada.',
    ],
    included_services: ['Transporte turístico privado', 'Guía local certificado', 'Seguro de viaje'],
    highlights: ['Sierra Nevada', 'Minca', 'Centro Histórico'],
    image_url:
      'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    active: true,
  },
  {
    id: 'dest-parque-tayrona',
    slug: 'parque-tayrona',
    name: 'Parque Tayrona',
    region: 'Caribe',
    department: 'Magdalena',
    location: 'Magdalena, estribaciones de la Sierra Nevada',
    short_description:
      'Selva tropical que desciende hasta bahías vírgenes de aguas esmeralda.',
    description:
      'El Parque Nacional Natural Tayrona protege ecosistemas marinos y selva húmeda considerados sagrados por los pueblos indígenas de la Sierra Nevada. Sus senderos llevan a playas icónicas como Arrecifes, La Piscina y Cabo San Juan del Guía.',
    duration: 'Full Day o 2 días',
    price_cop: 245000,
    max_daily_capacity: 25,
    attractions: ['Cabo San Juan del Guía', 'Playa La Piscina', 'Sendero Arrecifes', 'Mirador de Cañaveral'],
    activities: ['Senderismo ecológico', 'Careteo en aguas tranquilas', 'Fotografía de fauna y flora'],
    representative_gastronomy: ['Pescado asado en hoja', 'Arepa de maíz costeña', 'Jugos tropicales'],
    location_info: 'A 34 km de Santa Marta por la Troncal del Caribe (entrada El Zaino o Calabazo).',
    recommendations: [
      'Verificar fechas de cierre espiritual (Respira Tayrona) antes de viajar.',
      'Usar calzado cerrado con buen agarre y llevar mínimo 2 litros de agua.',
      'No dejar residuos plásticos dentro del área protegida.',
    ],
    included_services: ['Transporte desde Santa Marta', 'Ingreso al parque', 'Guía baquiano autorizado'],
    highlights: ['Cabo San Juan', 'Sendero ecológico', 'Playas vírgenes'],
    image_url:
      'https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1590523277543-a94d2e4eb00b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    active: true,
  },
  {
    id: 'dest-la-guajira',
    slug: 'la-guajira',
    name: 'La Guajira',
    region: 'Caribe',
    department: 'La Guajira',
    location: 'Cabo de la Vela y Punta Gallinas, La Guajira',
    short_description:
      'Donde el desierto dorado se encuentra con el mar Caribe y la cultura Wayúu.',
    description:
      'Explora el punto más septentrional de Sudamérica. Desde las salinas rosadas de Manaure hasta las dunas monumentales de Taroa y el Pilón de Azúcar, La Guajira ofrece paisajes irrepetibles y hospitalidad ancestral Wayúu.',
    duration: '3 días / 2 noches',
    price_cop: 820000,
    max_daily_capacity: 18,
    attractions: ['Cabo de la Vela', 'Dunas de Taroa', 'Punta Gallinas', 'Salinas de Manaure'],
    activities: ['Expedición en 4x4 por el desierto', 'Kitesurf', 'Intercambio cultural Wayúu', 'Atardecer en El Faro'],
    representative_gastronomy: ['Friche de chivo', 'Langosta fresca a la brasa', 'Chicha de maíz'],
    location_info: 'Extremo norte de Colombia, partiendo desde Riohacha (Aeropuerto Almirante Padilla).',
    recommendations: [
      'Viajar siempre con vehículos 4x4 y guías locales autorizados.',
      'Llevar linterna, gafas de sol, pañoleta para la brisa y efectivo.',
    ],
    included_services: ['Expedición 4x4', 'Guía local Wayúu', 'Póliza de asistencia'],
    highlights: ['Dunas de Taroa', 'Cabo de la Vela', 'Cultura Wayúu'],
    image_url:
      'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    active: true,
  },
  {
    id: 'dest-san-andres',
    slug: 'san-andres',
    name: 'San Andrés',
    region: 'Caribe',
    department: 'Archipiélago de San Andrés, Providencia y Santa Catalina',
    location: 'Mar Caribe Insular, Colombia',
    short_description:
      'El mar de los siete colores, arrecifes coralinos y cultura raizal.',
    description:
      'Parte de la Reserva de Biosfera Seaflower declarada por la UNESCO, San Andrés enamora con playas de arena blanca, cayos paradisíacos como Johnny Cay y el Acuario, y la calidez de su comunidad raizal.',
    duration: '4 días / 3 noches',
    price_cop: 890000,
    max_daily_capacity: 20,
    attractions: ['Johnny Cay', 'El Acuario y Haynes Cay', 'West View', 'Playa Spratt Bight'],
    activities: ['Snorkel y buceo en arrecifes', 'Vuelta a la isla', 'Kayak en manglares de Old Point'],
    representative_gastronomy: ['Rondón isleño', 'Cazuela de mariscos', 'Crab patty y pan de fruta'],
    location_info: 'Archipiélago en el mar Caribe, vuelos directos desde Bogotá, Medellín, Cali y Cartagena.',
    recommendations: [
      'Adquirir la tarjeta de turismo antes de abordar el vuelo hacia la isla.',
      'Usar zapatos acuáticos y protector solar amigable con los corales.',
    ],
    included_services: ['Traslados aeropuerto-hotel', 'Vuelta a la isla', 'Excursión al Acuario'],
    highlights: ['Mar de 7 colores', 'Reserva Seaflower', 'Cultura Raizal'],
    image_url:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    active: true,
  },

  // ================= REGIÓN ANDINA (7) =================
  {
    id: 'dest-bogota',
    slug: 'bogota',
    name: 'Bogotá',
    region: 'Andina',
    department: 'Cundinamarca / Distrito Capital',
    location: 'Bogotá D.C., 2.640 m s. n. m.',
    short_description:
      'Capital cultural de los Andes: museos de clase mundial, historia y alta gastronomía.',
    description:
      'Bogotá fusiona el encanto colonial de La Candelaria con una escena gastronómica, artística y cafetera vibrante. Sube al Cerro de Monserrate, maravíllate con el Museo del Oro y descubre sus parques y ciclovías.',
    duration: '2 días / 1 noche',
    price_cop: 340000,
    max_daily_capacity: 40,
    attractions: ['Cerro de Monserrate', 'Museo del Oro', 'La Candelaria y Plaza de Bolívar', 'Museo Botero'],
    activities: ['City tour histórico y cultural', 'Cata de café de especialidad', 'Ruta gastronómica por Usaquén y Chapinero'],
    representative_gastronomy: ['Ajiaco santafereño', 'Chocolate santafereño con almojábana', 'Tamal tolimense'],
    location_info: 'Centro del país, conectada internacionalmente por el Aeropuerto El Dorado.',
    recommendations: [
      'Llevar chaqueta ligera e impermeable por el clima cambiante de montaña.',
      'Tomarse el primer día con calma para adaptarse a la altitud (2.640 m).',
    ],
    included_services: ['Transporte urbano turístico', 'Guía profesional', 'Seguro de pasajeros'],
    highlights: ['Museo del Oro', 'Monserrate', 'La Candelaria'],
    image_url:
      'https://images.unsplash.com/photo-1568632234157-ce7aecd03d0d?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1568632234157-ce7aecd03d0d?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    active: true,
  },
  {
    id: 'dest-medellin',
    slug: 'medellin',
    name: 'Medellín',
    region: 'Andina',
    department: 'Antioquia',
    location: 'Valle de Aburrá, Antioquia',
    short_description:
      'La ciudad de la eterna primavera: innovación urbana, flores, arte y montañas.',
    description:
      'Rodeada de verdes montañas andinas, Medellín es referente mundial de transformación social y turismo cultural. Descubre el arte urbano de la Comuna 13, el sistema Metro Cable hacia el Parque Arví y la hospitalidad paisa.',
    duration: '2 días / 1 noche',
    price_cop: 420000,
    max_daily_capacity: 40,
    attractions: ['Comuna 13 y escaleras eléctricas', 'Plaza Botero', 'Parque Arví y Metro Cable', 'Pueblito Paisa'],
    activities: ['Graffitour cultural', 'Recorrido por fincas silleteras en Santa Elena', 'Excursión a Guatapé'],
    representative_gastronomy: ['Bandeja paisa', 'Arepa antioqueña con quesito', 'Mazamorra con panela'],
    location_info: 'Capital de Antioquia, atendida por el Aeropuerto Internacional José María Córdova (Rionegro).',
    recommendations: [
      'Llevar ropa cómoda de primavera (18°C a 26°C) y calzado para caminar.',
      'Reservar con anticipación si viajas en agosto para la Feria de las Flores.',
    ],
    included_services: ['Transporte climatizado', 'Recorrido Comuna 13 y Metro Cable', 'Seguro de viaje'],
    highlights: ['Comuna 13', 'Feria de las Flores', 'Parque Arví'],
    image_url:
      'https://images.unsplash.com/photo-1599413955192-1b80b6497111?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1599413955192-1b80b6497111?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1597047084897-51e81819a499?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    active: true,
  },
  {
    id: 'dest-villa-de-leyva',
    slug: 'villa-de-leyva',
    name: 'Villa de Leyva',
    region: 'Andina',
    department: 'Boyacá',
    location: 'Provincia de Ricaurte, Boyacá',
    short_description:
      'Calles empedradas, arquitectura colonial impecable y cielo estrellado.',
    description:
      'Uno de los pueblos patrimonio más admirados de Colombia. Su inmensa Plaza Mayor empedrada, museos paleontológicos, viñedos locales y los Pozos Azules la convierten en la escapada perfecta de historia y descanso.',
    duration: '2 días / 1 noche',
    price_cop: 260000,
    max_daily_capacity: 35,
    attractions: ['Plaza Mayor', 'Pozos Azules', 'Casa Terracota', 'Museo El Fósil'],
    activities: ['Caminata histórica', 'Visita a viñedos de Boyacá', 'Observación astronómica'],
    representative_gastronomy: ['Cocido boyacense', 'Arepa boyacense rellena de cuajada', 'Longaniza de Sutamarchán'],
    location_info: 'A 3 horas por carretera al norte de Bogotá.',
    recommendations: [
      'Usar calzado plano y cómodo para las calles empedradas.',
      'Llevar abrigo para las noches frescas boyacenses.',
    ],
    included_services: ['Transporte ida y regreso', 'Recorrido patrimonial', 'Seguro contractual'],
    highlights: ['Plaza Mayor', 'Casa Terracota', 'Pozos Azules'],
    image_url:
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    active: true,
  },
  {
    id: 'dest-eje-cafetero',
    slug: 'eje-cafetero',
    name: 'Eje Cafetero',
    region: 'Andina',
    department: 'Quindío, Risaralda y Caldas',
    location: 'Salento, Filandia y Valle de Cocora',
    short_description:
      'Palmas de cera gigantes, fincas cafeteras tradicionales y pueblos llenos de color.',
    description:
      'Declarado Patrimonio de la Humanidad por la UNESCO, el Paisaje Cultural Cafetero ofrece caminatas entre las palmas de cera más altas del mundo en el Valle de Cocora, degustación de café de origen y aguas termales en Santa Rosa de Cabal.',
    duration: '3 días / 2 noches',
    price_cop: 640000,
    max_daily_capacity: 30,
    attractions: ['Valle de Cocora', 'Salento y Calle Real', 'Filandia y Mirador Encanto', 'Termales de Santa Rosa'],
    activities: ['Tour de finca cafetera', 'Senderismo en bosque de niebla', 'Avistamiento de colibríes'],
    representative_gastronomy: ['Trucha al ajillo con patacón', 'Bandeja paisa', 'Café de origen recién tostado'],
    location_info: 'Accesible por los aeropuertos de Pereira (Matecaña), Armenia (El Edén) y Manizales.',
    recommendations: [
      'Llevar botas o tenis resistentes al barro para el Valle de Cocora.',
      'Salir temprano hacia Cocora para disfrutar el paisaje despejado.',
    ],
    included_services: ['Circuito en transporte turístico', 'Experiencia cafetera', 'Seguro de asistencia'],
    highlights: ['Valle de Cocora', 'Fincas Cafeteras', 'Salento y Filandia'],
    image_url:
      'https://images.unsplash.com/photo-1568632234157-ce7aecd03d0d?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1568632234157-ce7aecd03d0d?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    active: true,
  },
  {
    id: 'dest-santander',
    slug: 'santander',
    name: 'Santander (San Gil)',
    region: 'Andina',
    department: 'Santander',
    location: 'San Gil y Provincia Guanentina, Santander',
    short_description:
      'Capital colombiana de los deportes de aventura, ríos bravos y cascadas imponentes.',
    description:
      'Santander es el paraíso de la adrenalina y la naturaleza en Colombia. En San Gil y sus alrededores puedes practicar rafting en el río Fonce o Suárez, torrentismo en las Cascadas de Juan Curí y espeleología en la Cueva de la Vaca.',
    duration: '3 días / 2 noches',
    price_cop: 580000,
    max_daily_capacity: 28,
    attractions: ['Río Fonce', 'Cascadas de Juan Curí', 'Parque El Gallineral', 'Curití y sus artesanías de fique'],
    activities: ['Rafting clase III y IV', 'Parapente', 'Torrentismo y senderismo', 'Espeleología'],
    representative_gastronomy: ['Mute santandereano', 'Carne oreada', 'Hormigas culonas', 'Arepa santandereana'],
    location_info: 'A 2 horas y media por carretera desde Bucaramanga.',
    recommendations: [
      'Practicar actividades de aventura únicamente con operadores certificados.',
      'Llevar ropa de secado rápido y calzado acuático.',
    ],
    included_services: ['Transporte interdepartamental', 'Actividad guiada certificada', 'Póliza de accidentes'],
    highlights: ['Rafting Río Fonce', 'Cascadas Juan Curí', 'Parque El Gallineral'],
    image_url:
      'https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    active: true,
  },
  {
    id: 'dest-barichara',
    slug: 'barichara',
    name: 'Barichara',
    region: 'Andina',
    department: 'Santander',
    location: 'Barichara y Guane, Santander',
    short_description:
      'El pueblo más lindo de Colombia: tapia pisada, piedra tallada y miradores al cañón.',
    description:
      'Monumento Nacional de arquitectura colonial, Barichara cautiva con calles empedradas silenciosas, talleres de piedra y papel de fique, y la caminata ancestral por el Camino Real hasta el corregimiento de Guane.',
    duration: '2 días / 1 noche',
    price_cop: 490000,
    max_daily_capacity: 24,
    attractions: ['Catedral de la Inmaculada Concepción', 'Mirador del Salto del Mico', 'Camino Real a Guane', 'Capilla de Santa Bárbara'],
    activities: ['Caminata por el Camino Real', 'Talleres de cerámica y papel artesanal', 'Fotografía patrimonial'],
    representative_gastronomy: ['Cabro con pepitoria', 'Mute santandereano', 'Hormigas culonas', 'Sabo'],
    location_info: 'A 30 minutos de San Gil y 3 horas desde Bucaramanga.',
    recommendations: [
      'Hacer la caminata a Guane temprano (7:00 a. m.) para evitar el sol fuerte del mediodía.',
      'Disfrutar el atardecer desde la Capilla de Santa Bárbara.',
    ],
    included_services: ['Transporte turístico', 'Recorrido patrimonial y Camino Real', 'Seguro de viaje'],
    highlights: ['Camino Real a Guane', 'Tapia Pisada', 'Salto del Mico'],
    image_url:
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    active: true,
  },
  {
    id: 'dest-canon-chicamocha',
    slug: 'canon-del-chicamocha',
    name: 'Cañón del Chicamocha',
    region: 'Andina',
    department: 'Santander',
    location: 'Aratoca y Mesa de los Santos, Santander',
    short_description:
      'Uno de los cañones más profundos del mundo con teleférico panorámico de 6,3 km.',
    description:
      'Un accidente geográfico monumental de casi 2.000 metros de profundidad tallado por el río Chicamocha. Recórrelo desde las alturas en su teleférico panorámico o vuela en parapente sobre sus majestuosas paredes montañosas.',
    duration: 'Full Day (1 día)',
    price_cop: 280000,
    max_daily_capacity: 30,
    attractions: ['Parque Nacional del Chicamocha (PANACHI)', 'Teleférico del Chicamocha', 'Mirador 360°', 'Mesa de los Santos'],
    activities: ['Vuelo en parapente', 'Travesía en teleférico', 'Visita a fincas cafeteras de Mesa de los Santos'],
    representative_gastronomy: ['Arepa de maíz pelao', 'Mute santandereano', 'Bocadillo veleño'],
    location_info: 'Sobre la vía Bucaramanga – San Gil, a 54 km de Bucaramanga.',
    recommendations: [
      'Usar bloqueador solar, gorra y suficiente agua por el clima seco del cañón.',
      'Revisar horarios de operación del teleférico (miércoles a domingo y festivos).',
    ],
    included_services: ['Transporte turístico', 'Acceso panorámico', 'Seguro de pasajeros'],
    highlights: ['Teleférico 6.3 km', 'Parapente', 'Mirador 360°'],
    image_url:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    active: true,
  },

  // ================= REGIÓN PACÍFICA (3) =================
  {
    id: 'dest-nuqui',
    slug: 'nuqui',
    name: 'Nuquí',
    region: 'Pacífica',
    department: 'Chocó',
    location: 'Golfo de Tribugá, Chocó',
    short_description:
      'Selva virgen, playas de arena volcánica, aguas termales y ballenas jorobadas.',
    description:
      'Nuquí es el destino insignia del ecoturismo en el Pacífico colombiano. Entre julio y octubre las ballenas jorobadas llegan a sus aguas cálidas para dar a luz, mientras sus playas como Guachalito y Termales invitan a desconectarse del mundo.',
    duration: '4 días / 3 noches',
    price_cop: 1180000,
    max_daily_capacity: 16,
    attractions: ['Playa Guachalito', 'Aguas Termales naturales', 'Cascada del Amor', 'Parque Nacional Utría'],
    activities: ['Avistamiento responsable de ballenas (jul-oct)', 'Surf', 'Senderismo selvático', 'Baño en termales'],
    representative_gastronomy: ['Encocado de pescado', 'Sancocho de pescado del Pacífico', 'Arroz atollado de piangua'],
    location_info: 'Vuelo charter o comercial desde Medellín (Olaya Herrera) o Quibdó, seguido de traslado en lancha.',
    recommendations: [
      'Vacuna contra fiebre amarilla recomendada y repelente biodegradable.',
      'Llevar bolsas impermeables para equipos electrónicos y efectivo (no hay cajeros en las playas).',
    ],
    included_services: ['Traslados marítimos locales', 'Guía comunitario', 'Asistencia al viajero'],
    highlights: ['Ballenas Jorobadas', 'Termales en la selva', 'Playa Guachalito'],
    image_url:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    active: true,
  },
  {
    id: 'dest-bahia-solano',
    slug: 'bahia-solano',
    name: 'Bahía Solano',
    region: 'Pacífica',
    department: 'Chocó',
    location: 'El Valle y Ensenada de Utría, Chocó',
    short_description:
      'Santuario de biodiversidad marina, tortugas marinas y la majestuosa Ensenada de Utría.',
    description:
      'Bahía Solano y su corregimiento El Valle combinan la selva del Chocó biogeográfico con playas extensas como Playa Almejal. Punto privilegiado para el avistamiento de ballenas, liberación de tortugas y exploración del Parque Utría.',
    duration: '4 días / 3 noches',
    price_cop: 1120000,
    max_daily_capacity: 18,
    attractions: ['Parque Nacional Natural Ensenada de Utría', 'Playa Almejal', 'Cascada El Tigre', 'Río Tundó'],
    activities: ['Avistamiento de ballenas y aves', 'Liberación de tortugas marinas', 'Paseo en canoa por el río Tundó'],
    representative_gastronomy: ['Cazuela de mariscos del Pacífico', 'Pescado sudado con leche de coco', 'Patacones con hogao'],
    location_info: 'Vuelos directos desde Medellín y Quibdó al Aeropuerto José Celestino Mutis.',
    recommendations: [
      'Empacar poncho impermeable y botas de caucho (o alquilarlas localmente).',
      'Respetar siempre las distancias de avistamiento marino.',
    ],
    included_services: ['Traslados terrestres y fluviales', 'Guía ecoturístico local', 'Seguro de viaje'],
    highlights: ['Ensenada de Utría', 'Playa Almejal', 'Tortugas marinas'],
    image_url:
      'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    active: true,
  },
  {
    id: 'dest-buenaventura',
    slug: 'buenaventura',
    name: 'Buenaventura',
    region: 'Pacífica',
    department: 'Valle del Cauca',
    location: 'Bahía Málaga, Juanchaco, Ladrilleros y San Cipriano',
    short_description:
      'Puerta al Pacífico vallecaucano: Bahía Málaga, ríos cristalinos y marimba.',
    description:
      'Desde Buenaventura se accede al Parque Nacional Natural Uramba Bahía Málaga, a las playas de Juanchaco y Ladrilleros, y a la reserva natural de San Cipriano con sus aguas transparentes y tradicionales "brujitas".',
    duration: '2 días / 1 noche',
    price_cop: 460000,
    max_daily_capacity: 25,
    attractions: ['Parque Uramba Bahía Málaga', 'Reserva Natural San Cipriano', 'Juanchaco y Ladrilleros', 'Cascada La Sierpe'],
    activities: ['Avistamiento de ballenas en Bahía Málaga', 'Tubing en río San Cipriano', 'Experiencia musical de marimba'],
    representative_gastronomy: ['Cazuela de mariscos', 'Arroz con piangua', 'Viche artesanal del Pacífico'],
    location_info: 'A 2 horas y media por carretera desde Cali.',
    recommendations: [
      'Coordinar los zarpes desde el muelle turístico de Buenaventura en horas de la mañana.',
      'Llevar ropa ligera e impermeable.',
    ],
    included_services: ['Transporte desde Cali', 'Logística local', 'Seguro de viaje'],
    highlights: ['Bahía Málaga', 'San Cipriano', 'Cultura de Marimba'],
    image_url:
      'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    active: true,
  },

  // ================= REGIÓN AMAZONÍA (2) =================
  {
    id: 'dest-leticia',
    slug: 'leticia',
    name: 'Leticia',
    region: 'Amazonía',
    department: 'Amazonas',
    location: 'Tres Fronteras, Río Amazonas',
    short_description:
      'Corazón amazónico de Colombia, selva infinita, delfines rosados y encuentro de culturas.',
    description:
      'Capital del departamento del Amazonas, Leticia es el punto de partida para navegar el río más caudaloso del mundo, visitar Puerto Nariño (el pesebre natural de Colombia), observar delfines rosados y conocer comunidades Tikuna, Huitoto y Yagua.',
    duration: '4 días / 3 noches',
    price_cop: 1090000,
    max_daily_capacity: 20,
    attractions: ['Río Amazonas', 'Puerto Nariño y Lagos de Tarapoto', 'Isla de los Micos', 'Parque Santander (loros al atardecer)'],
    activities: ['Navegación amazónica', 'Avistamiento de delfines rosados', 'Caminata nocturna en selva', 'Intercambio indígena'],
    representative_gastronomy: ['Pirarucú asado', 'Patarasca en hoja de bijao', 'Fariña y jugos de copoazú y arazá'],
    location_info: 'Vuelo directo desde Bogotá al Aeropuerto Internacional Alfredo Vásquez Cobo.',
    recommendations: [
      'Aplicarse vacuna contra fiebre amarilla mínimo 10 días antes del viaje.',
      'Usar camisas manga larga ligeras, sombrero y repelente.',
    ],
    included_services: ['Traslados fluviales', 'Guía nativo amazónico', 'Seguro de asistencia'],
    highlights: ['Delfines Rosados', 'Puerto Nariño', 'Tres Fronteras'],
    image_url:
      'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    active: true,
  },
  {
    id: 'dest-amacayacu',
    slug: 'parque-nacional-natural-amacayacu',
    name: 'Parque Nacional Natural Amacayacu',
    region: 'Amazonía',
    department: 'Amazonas',
    location: 'Ribera del Río Amazonas, entre Leticia y Puerto Nariño',
    short_description:
      'Santuario amazónico de más de 290.000 hectáreas, árboles gigantes y fauna única.',
    description:
      'Amacayacu ("río de las hamacas" en lengua quechua) alberga más de 500 especies de aves, primates endémicos, ceibas milenarias y comunidades indígenas Tikuna que lideran iniciativas de conservación y turismo comunitario.',
    duration: '3 días / 2 noches',
    price_cop: 980000,
    max_daily_capacity: 14,
    attractions: ['Comunidad San Martín de Amacayacu', 'Ceibas gigantes', 'Río Amacayacu', 'Senderos de interpretación ambiental'],
    activities: ['Avistamiento de aves y primates', 'Paseo en canoa silenciosa', 'Talleres de artesanía indígena'],
    representative_gastronomy: ['Pescado moqueado', 'Casabe artesanal', 'Frutos amazónicos de temporada'],
    location_info: 'A 1 hora y 40 minutos en lancha rápida remontando el río Amazonas desde Leticia.',
    recommendations: [
      'Viajar con guías comunitarios certificados de San Martín de Amacayacu.',
      'Llevar binoculares, botas de caucho e impermeable.',
    ],
    included_services: ['Transporte fluvial desde Leticia', 'Guianza comunitaria', 'Póliza ecológica'],
    highlights: ['Turismo Comunitario', 'Avistamiento de Aves', 'Selva Primaria'],
    image_url:
      'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    active: true,
  },

  // ================= REGIÓN ORINOQUÍA (3) =================
  {
    id: 'dest-cano-cristales',
    slug: 'cano-cristales',
    name: 'Caño Cristales',
    region: 'Orinoquía',
    department: 'Meta',
    location: 'Serranía de la Macarena, Meta',
    short_description:
      'El río de los cinco colores, una maravilla biológica única en el planeta.',
    description:
      'Entre junio y noviembre, la planta acuática endémica Macarenia clavigera tiñe las aguas cristalinas de Caño Cristales en tonos rojos, amarillos, verdes, azules y rosados, formando cascadas y pozos naturales inolvidables.',
    duration: '3 días / 2 noches',
    price_cop: 1350000,
    max_daily_capacity: 16,
    attractions: ['Los Ochos', 'Piscina de los Turistas', 'Cascada de la Virgen', 'Caño Cristalitos'],
    activities: ['Senderismo interpretativo regulado', 'Fotografía de naturaleza', 'Baño en pozos autorizados'],
    representative_gastronomy: ['Carne a la llanera (mamona)', 'Hayacas llaneras', 'Tungos de arroz'],
    location_info: 'Municipio de La Macarena (Meta), acceso por vuelo charter desde Bogotá, Medellín o Villavicencio.',
    recommendations: [
      'ESTRICTAMENTE prohibido ingresar bloqueador solar o repelente al río (usar ropa con filtro UV).',
      'Visitar únicamente en temporada habilitada (junio a noviembre) con permiso de Parques Nacionales.',
    ],
    included_services: ['Traslados fluviales y 4x4 locales', 'Guía autorizado de La Macarena', 'Permisos de ingreso'],
    highlights: ['Macarenia clavigera', 'Serranía de la Macarena', 'Maravilla Natural'],
    image_url:
      'https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: true,
    active: true,
  },
  {
    id: 'dest-villavicencio',
    slug: 'villavicencio',
    name: 'Villavicencio',
    region: 'Orinoquía',
    department: 'Meta',
    location: 'Piedemonte Llanero, Meta',
    short_description:
      'La puerta del Llano: joropo, miradores del piedemonte y gastronomía llanera.',
    description:
      'Ubicada donde la Cordillera Oriental desciende hacia la inmensa llanura, Villavicencio combina naturaleza del piedemonte, parques ecológicos como Los Ocarros, cultura del arpa y el joropo, y excelente gastronomía típica.',
    duration: '2 días / 1 noche',
    price_cop: 310000,
    max_daily_capacity: 35,
    attractions: ['Bioparque Los Ocarros', 'Mirador La Piedra del Amor', 'Parque Las Malocas', 'Catedral Nuestra Señora del Carmen'],
    activities: ['Show cultural de joropo', 'Avistamiento de fauna llanera', 'Recorrido gastronómico'],
    representative_gastronomy: ['Carne a la llanera', 'Pan de arroz del Meta', 'Cachama asada'],
    location_info: 'A 2 horas y media por carretera desde Bogotá (vía al Llano).',
    recommendations: [
      'Llevar ropa ligera y fresca para clima cálido húmedo.',
      'Probar el pan de arroz tradicional con masato o café.',
    ],
    included_services: ['Transporte ida y regreso', 'Recorrido por atractivos principales', 'Seguro de viaje'],
    highlights: ['Puerta del Llano', 'Bioparque Los Ocarros', 'Joropo y Gastronomía'],
    image_url:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    active: true,
  },
  {
    id: 'dest-llanos-orientales',
    slug: 'llanos-orientales',
    name: 'Llanos Orientales',
    region: 'Orinoquía',
    department: 'Casanare y Meta',
    location: 'Sabanas de Casanare, Yopal y Puerto López',
    short_description:
      'Safaris llaneros, chigüiros, corocoras rojas y atardeceres interminables.',
    description:
      'Vive una auténtica experiencia de safari sudamericano en reservas naturales privadas de Casanare y el Meta. Observa osos palmeros, chigüiros, babillas y bandadas de garzas corocoras mientras compartes faenas y cantos de trabajo de llano.',
    duration: '3 días / 2 noches',
    price_cop: 760000,
    max_daily_capacity: 22,
    attractions: ['Hatos y reservas naturales de Casanare', 'Obelisco Alto de Menegua (Ombligo de Colombia)', 'Esteros llaneros'],
    activities: ['Safari fotográfico de fauna silvestre', 'Cabalgata ecológica', 'Noche de arpa, cuatro y maracas'],
    representative_gastronomy: ['Ternera a la llanera', 'Pisillo de carne', 'Tungos y café cerrero'],
    location_info: 'Acceso vía Yopal (Aeropuerto El Alcaraván) o por carretera desde Villavicencio hacia Puerto López.',
    recommendations: [
      'Llevar binoculares, cámara con zoom, camisa manga larga y sombrero llanero.',
      'Temporada seca (diciembre a abril) concentra mayor fauna en los esteros.',
    ],
    included_services: ['Transporte 4x4 en sabana', 'Safari guiado', 'Seguro de asistencia'],
    highlights: ['Safari Llanero', 'Cantos de Trabajo UNESCO', 'Fauna Silvestre'],
    image_url:
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
    ],
    featured: false,
    active: true,
  },
];

export const COLOMBIA_EXPERIENCES: Experience[] = [
  {
    id: 'exp-1',
    slug: 'rafting-parapente-santander',
    title: 'Rafting en el Río Fonce y Parapente en el Chicamocha',
    category: 'Aventura',
    region: 'Andina',
    destination_slug: 'santander',
    destination_name: 'Santander (San Gil)',
    duration: 'Día completo',
    difficulty: 'Moderada - Alta',
    description:
      'Desciende rápidos emocionantes en el río Fonce con guías certificados y vuela sobre uno de los cañones más imponentes del continente.',
    highlights: ['Equipo certificado', 'Guías profesionales', 'Vistas al Cañón del Chicamocha'],
    image_url:
      'https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?auto=format&fit=crop&w=1000&q=80',
    featured: true,
    active: true,
  },
  {
    id: 'exp-2',
    slug: 'avistamiento-ballenas-nuqui',
    title: 'Avistamiento Responsable de Ballenas Jorobadas',
    category: 'Ecoturismo',
    region: 'Pacífica',
    destination_slug: 'nuqui',
    destination_name: 'Nuquí',
    duration: 'Medio día',
    difficulty: 'Baja',
    description:
      'Navega en el Golfo de Tribugá junto a guías locales para presenciar el salto y canto de las ballenas yubartas entre julio y octubre.',
    highlights: ['Guías comunitarios', 'Normativa ambiental estricta', 'Temporada jul-oct'],
    image_url:
      'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1000&q=80',
    featured: true,
    active: true,
  },
  {
    id: 'exp-3',
    slug: 'graffitour-comuna-13-medellin',
    title: 'Arte Urbano y Transformación en la Comuna 13',
    category: 'Turismo cultural',
    region: 'Andina',
    destination_slug: 'medellin',
    destination_name: 'Medellín',
    duration: '4 horas',
    difficulty: 'Baja',
    description:
      'Recorre murales, galerías independientes, música hip-hop y las icónicas escaleras eléctricas junto a narradores culturales de la comunidad.',
    highlights: ['Guías locales', 'Muralismo y música', 'Miradores del Valle de Aburrá'],
    image_url:
      'https://images.unsplash.com/photo-1599413955192-1b80b6497111?auto=format&fit=crop&w=1000&q=80',
    featured: true,
    active: true,
  },
  {
    id: 'exp-4',
    slug: 'ruta-gastronomica-caribe-cartagena',
    title: 'Ruta Gastronómica y Sabores del Caribe',
    category: 'Turismo gastronómico',
    region: 'Caribe',
    destination_slug: 'cartagena-de-indias',
    destination_name: 'Cartagena de Indias',
    duration: '3.5 horas',
    difficulty: 'Baja',
    description:
      'Degusta frutas tropicales, arepas de huevo, ceviches, cazuela de mariscos y dulces tradicionales en plazas históricas de Cartagena.',
    highlights: ['7 degustaciones típicas', 'Historia culinaria', 'Mercado local'],
    image_url:
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=80',
    featured: true,
    active: true,
  },
  {
    id: 'exp-5',
    slug: 'snorkel-arrecifes-san-andres',
    title: 'Snorkel en el Mar de los Siete Colores',
    category: 'Turismo de playa',
    region: 'Caribe',
    destination_slug: 'san-andres',
    destination_name: 'San Andrés',
    duration: 'Medio día',
    difficulty: 'Baja',
    description:
      'Explora corales vivos, peces tropicales y bancos de arena cristalinos entre El Acuario, Haynes Cay y Johnny Cay.',
    highlights: ['Reserva Seaflower', 'Aguas cristalinas', 'Cayos paradisíacos'],
    image_url:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
    featured: true,
    active: true,
  },
  {
    id: 'exp-6',
    slug: 'ciudad-amurallada-y-camino-real',
    title: 'Recorrido Patrimonial por Barichara y Camino Real',
    category: 'Turismo histórico',
    region: 'Andina',
    destination_slug: 'barichara',
    destination_name: 'Barichara',
    duration: '5 horas',
    difficulty: 'Moderada',
    description:
      'Camina por el sendero empedrado del siglo XIX que conecta Barichara con Guane, descubriendo arquitectura colonial y fósiles milenarios.',
    highlights: ['Monumento Nacional', 'Sendero histórico de 5.5 km', 'Museo de Guane'],
    image_url:
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1000&q=80',
    featured: false,
    active: true,
  },
  {
    id: 'exp-7',
    slug: 'finca-cafetera-eje-cafetero',
    title: 'Del Grano a la Taza en una Finca Cafetera',
    category: 'Turismo rural',
    region: 'Andina',
    destination_slug: 'eje-cafetero',
    destination_name: 'Eje Cafetero',
    duration: '4 horas',
    difficulty: 'Baja',
    description:
      'Vive una jornada junto a familias caficultoras recolectando cerezas de café, conociendo el secado artesanal y catando variedades de origen.',
    highlights: ['Recolección tradicional', 'Cata guiada de café', 'Paisaje UNESCO'],
    image_url:
      'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1000&q=80',
    featured: true,
    active: true,
  },
  {
    id: 'exp-8',
    slug: 'expedicion-rio-cinco-colores',
    title: 'Expedición Natural a Caño Cristales',
    category: 'Turismo de naturaleza',
    region: 'Orinoquía',
    destination_slug: 'cano-cristales',
    destination_name: 'Caño Cristales',
    duration: 'Día completo',
    difficulty: 'Moderada',
    description:
      'Senderismo interpretativo por la Serranía de la Macarena para admirar la floración de la Macarenia clavigera en aguas cristalinas.',
    highlights: ['Ecosistema único', 'Cupo controlado', 'Guías locales'],
    image_url:
      'https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=1000&q=80',
    featured: true,
    active: true,
  },
  {
    id: 'exp-9',
    slug: 'navegacion-delfines-amazonas',
    title: 'Navegación por el Amazonas y Lagos de Tarapoto',
    category: 'Ecoturismo',
    region: 'Amazonía',
    destination_slug: 'leticia',
    destination_name: 'Leticia',
    duration: 'Día completo',
    difficulty: 'Baja',
    description:
      'Avista delfines rosados y grises, visita Puerto Nariño y recorre senderos selváticos con guías nativos amazónicos.',
    highlights: ['Delfines rosados', 'Puerto Nariño', 'Comunidades indígenas'],
    image_url:
      'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1000&q=80',
    featured: false,
    active: true,
  },
  {
    id: 'exp-10',
    slug: 'safari-llanero-orinoquia',
    title: 'Safari Llanero y Cantos de Trabajo de Llano',
    category: 'Turismo de naturaleza',
    region: 'Orinoquía',
    destination_slug: 'llanos-orientales',
    destination_name: 'Llanos Orientales',
    duration: '2 días',
    difficulty: 'Baja',
    description:
      'Recorre sabanas inundables para observar fauna silvestre en libertad y disfruta veladas de música llanera tradicional.',
    highlights: ['Chigüiros y aves', 'Cultura llanera', 'Atardeceres de sabana'],
    image_url:
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1000&q=80',
    featured: false,
    active: true,
  },
];

export const COLOMBIA_GASTRONOMY: GastronomyDish[] = [
  {
    id: 'gast-1',
    slug: 'bandeja-paisa',
    name: 'Bandeja paisa',
    region: 'Andina',
    origin: 'Antioquia y Eje Cafetero',
    description:
      'Plato emblema de la cocina antioqueña: frijoles cargamanto, arroz blanco, carne molida, chicharrón crocante, chorizo, huevo frito, tajada de plátano maduro, aguacate y arepa.',
    ingredients: ['Frijoles', 'Chicharrón', 'Carne molida', 'Plátano maduro', 'Aguacate', 'Arepa'],
    image_url:
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80',
    featured: true,
  },
  {
    id: 'gast-2',
    slug: 'ajiaco-santafereno',
    name: 'Ajiaco santafereño',
    region: 'Andina',
    origin: 'Bogotá y Cundinamarca',
    description:
      'Sopa reconfortante de tres variedades de papa (criolla, pastusa y sabanera), pechuga de pollo desmechada, mazorca y el aroma inconfundible de las guascas, servido con crema de leche, alcaparras y aguacate.',
    ingredients: ['Papa criolla', 'Pollo', 'Guascas', 'Mazorca', 'Alcaparras', 'Aguacate'],
    image_url:
      'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=80',
    featured: true,
  },
  {
    id: 'gast-3',
    slug: 'arepas-colombianas',
    name: 'Arepas colombianas',
    region: 'Andina',
    origin: 'Todo el territorio nacional (más de 70 variedades)',
    description:
      'Alimento ancestral de maíz presente en cada región: desde la arepa paisa y la boyacense rellena de cuajada, hasta la arepa de choclo, santandereana de maíz pelao y la costeña de huevo.',
    ingredients: ['Maíz blanco o amarillo', 'Queso campesino', 'Mantequilla'],
    image_url:
      'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=900&q=80',
    featured: true,
  },
  {
    id: 'gast-4',
    slug: 'lechona',
    name: 'Lechona',
    region: 'Andina',
    origin: 'Tolima y Huila',
    description:
      'Cerdo relleno con arveja amarilla, carne adobada con especias y horneado lentamente hasta lograr un cuero dorado y crocante, tradicionalmente acompañado de arepa de maíz blanco e insulso.',
    ingredients: ['Carne de cerdo', 'Arveja amarilla', 'Especias criollas', 'Arepa blanca'],
    image_url:
      'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=900&q=80',
    featured: true,
  },
  {
    id: 'gast-5',
    slug: 'mute-santandereano',
    name: 'Mute santandereano',
    region: 'Andina',
    origin: 'Santander y Norte de Santander',
    description:
      'Sopa espesa y sustanciosa preparada con maíz pelao, costilla de res, callo, garbanzos, papa, ahuyama y hierbas aromáticas, ícono de los domingos familiares en Santander.',
    ingredients: ['Maíz pelao', 'Costilla de res', 'Garbanzos', 'Ahuyama', 'Cilantro'],
    image_url:
      'https://images.unsplash.com/photo-1603105037880-880cd4edfb0d?auto=format&fit=crop&w=900&q=80',
    featured: false,
  },
  {
    id: 'gast-6',
    slug: 'hormigas-culonas',
    name: 'Hormigas culonas',
    region: 'Andina',
    origin: 'Barichara, San Gil y Santander',
    description:
      'Manjar prehispánico heredado de la cultura Guane. Recolectadas una vez al año durante las lluvias de abril y mayo, se tuestan en tiesto de barro con sal para obtener un sabor crujiente y ahumado único.',
    ingredients: ['Hormiga Atta laevigata', 'Sal marina', 'Tostado artesanal'],
    image_url:
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
    featured: false,
  },
  {
    id: 'gast-7',
    slug: 'sancocho',
    name: 'Sancocho',
    region: 'Caribe',
    origin: 'Caribe, Valle del Cauca, Antioquia y Pacífico',
    description:
      'Caldo festivo que reúne a las familias colombianas alrededor de la olla: plátano verde, yuca, papa, mazorca y carnes (gallina, res, cerdo o pescado) con cilantro cimarrón.',
    ingredients: ['Plátano verde', 'Yuca', 'Mazorca', 'Gallina o pescado', 'Cilantro'],
    image_url:
      'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=80',
    featured: true,
  },
  {
    id: 'gast-8',
    slug: 'cazuela-de-mariscos',
    name: 'Cazuela de mariscos',
    region: 'Pacífica',
    origin: 'Costa Caribe y Litoral Pacífico',
    description:
      'Crema aterciopelada a base de leche de coco, sofrito criollo, camarones, calamares, pulpo y pescado fresco, servida caliente con arroz con coco y patacones crocantes.',
    ingredients: ['Camarones', 'Calamares', 'Pescado fresco', 'Leche de coco', 'Patacones'],
    image_url:
      'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=900&q=80',
    featured: true,
  },
  {
    id: 'gast-9',
    slug: 'pandebono',
    name: 'Pandebono',
    region: 'Pacífica',
    origin: 'Valle del Cauca (Cali)',
    description:
      'Panecillo horneado de almidón de yuca, harina de maíz y abundante queso costeño o campesino. Crocante por fuera y suave por dentro, imprescindible en desayunos y tardes cafeteras.',
    ingredients: ['Almidón de yuca', 'Queso fresco', 'Harina de maíz', 'Huevo'],
    image_url:
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
    featured: true,
  },
];

export const COLOMBIA_CULTURE_HIGHLIGHTS = [
  {
    title: 'Carnaval de Barranquilla',
    region: 'Caribe',
    badge: 'Patrimonio UNESCO',
    description:
      'Una explosión de cumbia, mapalé, comparsas y alegría popular que celebra la herencia indígena, africana y europea del Caribe colombiano.',
    image_url:
      'https://images.unsplash.com/photo-1583997052103-b4a1cb974ce5?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Feria de las Flores y Cultura Silletera',
    region: 'Andina',
    badge: 'Antioquia',
    description:
      'Cada agosto, las familias campesinas de Santa Elena desfilan por Medellín cargando monumentales silletas tejidas con flores de montaña.',
    image_url:
      'https://images.unsplash.com/photo-1599413955192-1b80b6497111?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Música de Marimba y Cantos del Pacífico',
    region: 'Pacífica',
    badge: 'Patrimonio UNESCO',
    description:
      'El currulao, la marimba de chonta, el cununo y el guasá transmiten la memoria afrocolombiana en el Festival Petronio Álvarez y las comunidades costeras.',
    image_url:
      'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Artesanías Ancestrales y Sombrero Vueltiao',
    region: 'Todo Colombia',
    badge: 'Tradición Viva',
    description:
      'Mochilas Wayúu de La Guajira, sombreros vueltiaos Zenú en caña flecha, cerámica negra de La Chamba y barniz de Pasto reflejan siglos de maestría artesanal.',
    image_url:
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=900&q=80',
  },
];

export const COLOMBIA_TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-1',
    author_name: 'Camila Rodríguez',
    origin_city: 'Bogotá',
    destination_name: 'Eje Cafetero',
    rating: 5,
    comment:
      'La guía del Valle de Cocora y la finca cafetera en Salento superaron cualquier expectativa. Información clara, rutas organizadas y paisajes inolvidables.',
    approved: true,
    is_demo: true,
  },
  {
    id: 'test-2',
    author_name: 'Andrés Felipe Mejía',
    origin_city: 'Medellín',
    destination_name: 'Cartagena y Parque Tayrona',
    rating: 5,
    comment:
      'Planeamos todo el recorrido por el Caribe con ayuda de la plataforma. Nos encantó poder comparar regiones, gastronomía y actividades en un solo lugar.',
    approved: true,
    is_demo: true,
  },
  {
    id: 'test-3',
    author_name: 'Laura & Carlos Gómez',
    origin_city: 'Cali',
    destination_name: 'Barichara y Caño Cristales',
    rating: 5,
    comment:
      'Descubrimos recomendaciones clave sobre la temporada de Caño Cristales y el Camino Real de Barichara. Una plataforma con nivel internacional.',
    approved: true,
    is_demo: true,
  },
];

export const COLOMBIA_VEHICLES: Vehicle[] = [
  {
    id: 'veh-suv-01',
    slug: 'suv-4x4-ejecutiva',
    name: 'Camioneta SUV 4x4 Ejecutiva',
    vehicle_type: 'Camioneta 4x4',
    capacity: 4,
    description:
      'Ideal para parejas, familias pequeñas y rutas de montaña o desierto como Valle de Cocora, La Guajira y Santander.',
    features: ['Tracción 4x4', 'Aire acondicionado dual', 'Sillas en cuero', 'GPS satelital'],
    included_services: ['Conductor profesional certificado', 'SOAT y pólizas vigentes', 'Asistencia 24/7'],
    rate_cop: 420000,
    rate_unit: 'por recorrido',
    image_url:
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [],
    available: true,
    active: true,
  },
  {
    id: 'veh-van10-02',
    slug: 'van-ejecutiva-10',
    name: 'Van Ejecutiva Turística (10 pax)',
    vehicle_type: 'Van Ejecutiva',
    capacity: 10,
    description:
      'Perfecta para grupos familiares o corporativos que buscan comodidad, amplio espacio de equipaje y traslados ágiles.',
    features: ['Aire acondicionado panorámico', 'Sillas reclinables', 'Wi-Fi a bordo', 'Amplia bodega'],
    included_services: ['Conductor de turismo', 'Peajes principales en ruta', 'Pólizas de transporte especial'],
    rate_cop: 580000,
    rate_unit: 'por recorrido',
    image_url:
      'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [],
    available: true,
    active: true,
  },
  {
    id: 'veh-van15-03',
    slug: 'van-turistica-15',
    name: 'Van Sprinter Turística (15 pax)',
    vehicle_type: 'Van Turística',
    capacity: 15,
    description:
      'Vehículo de techo alto diseñado para circuitos intermunicipales por el Eje Cafetero, Boyacá, Santander o Caribe.',
    features: ['Techo alto panorámico', 'Puertos USB', 'Micrófono para guía', 'Monitoreo GPS'],
    included_services: ['Conductor especializado', 'Póliza de pasajeros', 'Kit de seguridad'],
    rate_cop: 740000,
    rate_unit: 'por recorrido',
    image_url:
      'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [],
    available: true,
    active: true,
  },
  {
    id: 'veh-microbus-04',
    slug: 'microbus-especial-19',
    name: 'Microbús Especial (19 pax)',
    vehicle_type: 'Microbús',
    capacity: 19,
    description:
      'Excelente equilibrio entre maniobrabilidad y capacidad para grupos medianos, excursiones y eventos empresariales.',
    features: ['Sillas ergonómicas', 'Aire acondicionado', 'Pantallas multimedia', 'Bodega trasera'],
    included_services: ['Conductor certificado', 'Seguro contractual', 'Coordinación logística'],
    rate_cop: 920000,
    rate_unit: 'por recorrido',
    image_url:
      'https://images.unsplash.com/photo-1557223562-6c77ef16210f?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [],
    available: true,
    active: true,
  },
  {
    id: 'veh-buseta-05',
    slug: 'buseta-turistica-28',
    name: 'Buseta Turística Panorámica (28 pax)',
    vehicle_type: 'Buseta Turística',
    capacity: 28,
    description:
      'Diseñada para recorridos de larga distancia con ventanales panorámicos, gran confort y amplia capacidad de maletas.',
    features: ['Ventanales con filtro UV', 'Aire acondicionado', 'Sonido y micrófono', 'Bodegas laterales'],
    included_services: ['Conductor de carretera', 'Pólizas legales', 'Soporte logístico'],
    rate_cop: 1250000,
    rate_unit: 'por recorrido',
    image_url:
      'https://images.unsplash.com/photo-1564694202883-46e7448c1b26?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [],
    available: true,
    active: true,
  },
  {
    id: 'veh-bus40-06',
    slug: 'bus-gran-turismo-40',
    name: 'Bus Gran Turismo (40 pax)',
    vehicle_type: 'Bus Turístico',
    capacity: 40,
    description:
      'Máximo confort para excursiones grandes, grupos institucionales y circuitos nacionales con baño a bordo.',
    features: ['Baño a bordo', 'Sillas semicama', 'Pantallas HD y Wi-Fi', 'Amplias bodegas'],
    included_services: ['Dos conductores en rutas largas', 'Pólizas de cobertura total', 'Asistencia vial'],
    rate_cop: 1780000,
    rate_unit: 'por recorrido',
    image_url:
      'https://images.unsplash.com/photo-1494515843206-f3117d3f51b7?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [],
    available: true,
    active: true,
  },
];
