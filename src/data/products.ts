// Definición estricta de tipos y catálogo de productos para la escena 3D

export type ProductId =
  | 'smartphone'
  | 'smartwatch'
  | 'tablet'
  | 'wireless-earbuds';

export interface HotspotRect {
  /** Posición vertical porcentual respecto al lienzo 16:9 */
  readonly top: number;
  /** Posición horizontal porcentual respecto al lienzo 16:9 */
  readonly left: number;
  /** Ancho porcentual de la zona interactiva */
  readonly width: number;
  /** Alto porcentual de la zona interactiva */
  readonly height: number;
  /** Centro horizontal porcentual para el punto de pulso */
  readonly anchorX: number;
  /** Centro vertical porcentual para el punto de pulso */
  readonly anchorY: number;
  /** Orden de apilamiento cuando hay zonas cercanas */
  readonly zIndex: number;
}

export interface ProductMedia {
  /** Ruta al video optimizado en formato WebM (prioritario) */
  readonly webm: string;
  /** Ruta al video optimizado en formato MP4 H.264 (respaldo) */
  readonly mp4: string;
  /** Ruta al fotograma inicial para carga instantánea */
  readonly poster: string;
  /** Punto focal CSS para encuadrar la miniatura cuando no hay recorte PNG */
  readonly posterFocus: string;
  /** Recorte PNG opcional del producto para levitación en hover */
  readonly cutoutImage?: string;
  /** Ficha visual de alta resolución opcional para el panel de detalles */
  readonly infoSheetImage?: string;
}

export interface ProductSpec {
  /** Nombre corto de la métrica técnica */
  readonly label: string;
  /** Valor principal destacado */
  readonly value: string;
  /** Contexto adicional de la especificación */
  readonly detail: string;
}

export interface ProductItem {
  readonly id: ProductId;
  readonly name: string;
  readonly shortName: string;
  readonly category: string;
  readonly price: string;
  readonly tagline: string;
  readonly description: string;
  readonly hotspot: HotspotRect;
  readonly media: ProductMedia;
  readonly specs: readonly ProductSpec[];
  readonly highlights: readonly string[];
}

// Ordenados de izquierda a derecha según su ubicación física en scene-background.jpg
export const PRODUCTS: readonly ProductItem[] = [
  {
    id: 'wireless-earbuds',
    name: 'Auriculares Pro Studio',
    shortName: 'Auriculares',
    category: 'Audio espacial',
    price: '$249',
    tagline:
      'Cancelación acústica adaptativa con levitación magnética en estuche',
    description:
      'Transductores dinámicos de baja distorsión calibrados en cámara anecoica. El estuche de carga magnético equilibra el campo acústico y sincroniza el audio espacial al instante.',
    hotspot: {
      top: 62.0,
      left: 6.5,
      width: 15.5,
      height: 30.0,
      anchorX: 14.3,
      anchorY: 77.0,
      zIndex: 30,
    },
    media: {
      webm: '/assets/wireless-earbuds.webm',
      mp4: '/assets/wireless-earbuds.mp4',
      poster: '/assets/wireless-earbuds-poster.jpg',
      posterFocus: '15% 76%',
      cutoutImage: '/assets/airpods.png',
      infoSheetImage: '/assets/airpods-info.jpeg',
    },
    specs: [
      {
        label: 'Arquitectura acústica',
        value: '48 kHz',
        detail: 'Audio sin pérdida de baja latencia',
      },
      {
        label: 'Aislamiento activo',
        value: '2.4x',
        detail: 'Reducción adaptativa de ruido ambiental',
      },
      {
        label: 'Autonomía total',
        value: '32 horas',
        detail: 'Hasta 8 horas continuas por carga',
      },
      {
        label: 'Resistencia',
        value: 'IP54',
        detail: 'Sellado frente a polvo, agua y sudor',
      },
    ],
    highlights: [
      'Almohadillas de silicona acústica con sellado automático',
      'Estuche inalámbrico con altavoz de precisión integrado',
      'Transición instantánea entre iPhone, iPhone Duo y reloj',
    ],
  },
  {
    id: 'smartphone',
    name: 'Aura Phone Pro',
    shortName: 'Smartphone',
    category: 'Telefonía insignia',
    price: '$1,199',
    tagline:
      'Chasis de titanio burdeos con pantalla siempre activa y teleobjetivo tetraprisma',
    description:
      'Construido en aleación aeroespacial microarenada con pantalla OLED de alto brillo constante. Su sistema óptico captura luz nocturna con nitidez cinematográfica sin retardo de obturación.',
    hotspot: {
      top: 10.2,
      left: 19.3,
      width: 19.3,
      height: 81.3,
      anchorX: 30.0,
      anchorY: 43.0,
      zIndex: 10,
    },
    media: {
      webm: '/assets/smartphone.webm',
      mp4: '/assets/smartphone.mp4',
      poster: '/assets/smartphone-poster.jpg',
      posterFocus: '30% 45%',
      cutoutImage: '/assets/smartphone-info.jpeg',
      infoSheetImage: '/assets/smartphone-info.jpeg',
    },
    specs: [
      {
        label: 'Pantalla Super OLED',
        value: '6.3 pulg.',
        detail: 'Tasa adaptativa de 1 a 120 Hz',
      },
      {
        label: 'Silicio neuronal',
        value: '3 nm',
        detail: 'Motor gráfico con trazado por hardware',
      },
      {
        label: 'Sistema óptico',
        value: '48 MP',
        detail: 'Teleobjetivo tetraprisma de 5 aumentos',
      },
      {
        label: 'Estructura',
        value: 'Titanio G5',
        detail: 'Protección frontal con escudo cerámico',
      },
    ],
    highlights: [
      'Grabación espacial en rango dinámico extendido a 4K',
      'Disipación térmica uniforme bajo carga sostenida',
      'Carga rápida magnética de hasta el 50 % en 24 minutos',
    ],
  },
  {
    id: 'tablet',
    name: 'iPhone Duo',
    shortName: 'iPhone Duo',
    category: 'Telefonía plegable',
    price: '$1,499',
    tagline:
      'Doble pantalla OLED plegable con bisagra invisible de titanio aeroespacial',
    description:
      'Diseñado para pasar de formato compacto de bolsillo a un espacio de trabajo dual sin costuras. Su bisagra micrométrica mantiene ambos paneles alineados con brillo uniforme y respuesta fluida.',
    hotspot: {
      top: 27.3,
      left: 38.3,
      width: 49.0,
      height: 64.2,
      anchorX: 61.5,
      anchorY: 58.5,
      zIndex: 20,
    },
    media: {
      webm: '/assets/tablet.webm',
      mp4: '/assets/tablet.mp4',
      poster: '/assets/tablet-poster.jpg',
      posterFocus: '62% 58%',
      cutoutImage: '/assets/iphone-duo-info.jpeg',
      infoSheetImage: '/assets/iphone-duo-info.jpeg',
    },
    specs: [
      {
        label: 'Pantalla dual OLED',
        value: '7.9 pulg.',
        detail: 'Panel interno plegable de 1 a 120 Hz',
      },
      {
        label: 'Pantalla externa',
        value: '6.2 pulg.',
        detail: 'Uso rápido a una mano sin desplegar',
      },
      {
        label: 'Perfil desplegado',
        value: '4.6 mm',
        detail: 'Chasis de titanio y vidrio cerámico',
      },
      {
        label: 'Autonomía dual',
        value: '28 horas',
        detail: 'Carga rápida magnética de 35 W',
      },
    ],
    highlights: [
      'Bisagra invisible sellada para más de 300,000 ciclos de apertura',
      'Multitarea dividida en dos vistas independientes sin marcos visibles',
      'Sistema triple de cámaras de 48 MP con visor en pantalla exterior',
    ],
  },
  {
    id: 'smartwatch',
    name: 'Aura Watch Series X',
    shortName: 'Smartwatch',
    category: 'Salud y biometría',
    price: '$499',
    tagline:
      'Cristal de zafiro curvo sobre caja de titanio cálido y sensores ópticos de precisión',
    description:
      'Monitoreo continuo de frecuencia cardíaca, recuperación nocturna y posicionamiento GNSS de doble banda en una caja ligera con corona háptica fresada.',
    hotspot: {
      top: 54.5,
      left: 81.0,
      width: 13.0,
      height: 38.0,
      anchorX: 87.3,
      anchorY: 73.0,
      zIndex: 30,
    },
    media: {
      webm: '/assets/smartwatch.webm',
      mp4: '/assets/smartwatch.mp4',
      poster: '/assets/smartwatch-poster.jpg',
      posterFocus: '87% 72%',
      cutoutImage: '/assets/apple-watch.png',
      infoSheetImage: '/assets/apple-watch-info.jpeg',
    },
    specs: [
      {
        label: 'Brillo en exterior',
        value: '3,000 nits',
        detail: 'Cristal frontal plano de zafiro puro',
      },
      {
        label: 'Sensores biométricos',
        value: 'ECG + O2',
        detail: 'Lectura óptica de temperatura y pulso',
      },
      {
        label: 'Autonomía activa',
        value: '42 horas',
        detail: 'Hasta 72 horas en modo resistencia',
      },
      {
        label: 'Sumergibilidad',
        value: '100 m',
        detail: 'Certificación para buceo recreativo',
      },
    ],
    highlights: [
      'Corona digital sellada con respuesta háptica lineal',
      'Antena GPS L1 y L5 integrada bajo el bisel cerámico',
      'Correa fluoropolímero moldeada en tono ciruela mate',
    ],
  },
] as const;

export const PRODUCT_BY_ID: Record<ProductId, ProductItem> = {
  smartphone: PRODUCTS[1]!,
  smartwatch: PRODUCTS[3]!,
  tablet: PRODUCTS[2]!,
  'wireless-earbuds': PRODUCTS[0]!,
};

export function isProductId(value: string): value is ProductId {
  return (
    value === 'smartphone' ||
    value === 'smartwatch' ||
    value === 'tablet' ||
    value === 'wireless-earbuds'
  );
}
