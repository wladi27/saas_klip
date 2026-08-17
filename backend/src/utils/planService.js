const PLANS = [
  {
    name: 'emprendedor',
    title: 'Emprendedor',
    description: 'Plan inicial para negocios que comienzan con una tienda y catálogo pequeño.',
    priceMonthly: 10,
    priceAnnual: 100,
    limits: {
      maxStores: 1,
      maxProducts: 100,
      maxOrdersPerMonth: 500,
      maxMembers: 2
    },
    features: [
      '1 tienda activa',
      'Hasta 100 productos',
      'Hasta 500 órdenes/mes',
      '2 miembros por tenant',
      'Soporte estándar'
    ]
  },
  {
    name: 'crecimiento',
    title: 'Crecimiento',
    description: 'Para equipos en expansión que necesitan más tiendas y catálogo.',
    priceMonthly: 20,
    priceAnnual: 200,
    limits: {
      maxStores: 3,
      maxProducts: 500,
      maxOrdersPerMonth: 2000,
      maxMembers: 5
    },
    features: [
      'Hasta 3 tiendas activas',
      'Hasta 500 productos',
      'Hasta 2,000 órdenes/mes',
      '5 miembros por tenant',
      'Soporte prioritario'
    ]
  },
  {
    name: 'avanzado',
    title: 'Avanzado',
    description: 'Ideal para negocios consolidados que requieren más capacidad y control.',
    priceMonthly: 35,
    priceAnnual: 350,
    limits: {
      maxStores: 10,
      maxProducts: 1500,
      maxOrdersPerMonth: 5000,
      maxMembers: 10
    },
    features: [
      'Hasta 10 tiendas activas',
      'Hasta 1,500 productos',
      'Hasta 5,000 órdenes/mes',
      '10 miembros por tenant',
      'Soporte premium'
    ]
  }
];

const STORE_TEMPLATES = [
  {
    key: 'minimal',
    title: 'Minimal',
    description: 'Catálogo limpio y directo para comenzar a vender.',
    premium: false,
    accent: '#f97316'
  },
  {
    key: 'boutique',
    title: 'Boutique',
    description: 'Presentación editorial para marcas y productos curados.',
    premium: false,
    accent: '#0f766e'
  },
  {
    key: 'studio',
    title: 'Studio',
    description: 'Experiencia premium con portada visual y catálogo destacado.',
    premium: true,
    accent: '#7c3aed'
  },
  {
    key: 'commerce',
    title: 'Commerce',
    description: 'Diseño premium orientado a conversión y grandes catálogos.',
    premium: true,
    accent: '#0f172a'
  }
];

class PlanService {
  static getPlans() {
    return PLANS;
  }

  static getPlanByName(name) {
    if (!name) return null;
    return PLANS.find((plan) => plan.name === name.toLowerCase());
  }

  static getStoreTemplates(planName) {
    const premiumAccess = planName === 'avanzado';
    return STORE_TEMPLATES.filter((template) => !template.premium || premiumAccess);
  }

  static getStoreTemplate(key) {
    return STORE_TEMPLATES.find((template) => template.key === key);
  }
}

module.exports = PlanService;
