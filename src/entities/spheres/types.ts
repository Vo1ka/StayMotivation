// src/shared/constants/spheres.ts

export type PersonalSphere = 
  | 'sport'         // Спорт (публичный)
  | 'hobby'         // Хобби (публичный)
  | 'education'     // Образование (публичный)
  | 'work'          // Работа (приватный)
  | 'finance'       // Финансы (приватный)
  | 'health'        // Здоровье (приватный)
  | 'relationships' // Отношения (приватный)
  | 'other';        // Другое (настраиваемый)

export type TeamCategory = 
  | 'sales'
  | 'development'
  | 'marketing'
  | 'hr'
  | 'operations'
  | 'customer_success'
  | 'product'
  | 'finance'
  | 'other';

export interface SphereDef {
  id: PersonalSphere;
  name: string;
  icon: string;
  color: string;
  defaultPrivacy: 'public' | 'private';
  description: string;
  isPublicAllowed: boolean; // Можно ли делать публичным
}

export const SPHERES: SphereDef[] = [
  {
    id: 'sport',
    name: 'Спорт',
    icon: '💪',
    color: '#FF6B6B',
    defaultPrivacy: 'public',
    description: 'Тренировки, фитнес, достижения в спорте',
    isPublicAllowed: true, // ✅ Можно в челленджи
  },
  {
    id: 'hobby',
    name: 'Хобби',
    icon: '🎨',
    color: '#4ECDC4',
    defaultPrivacy: 'public',
    description: 'Творчество, увлечения, развлечения',
    isPublicAllowed: true, // ✅ Можно в челленджи
  },
  {
    id: 'education',
    name: 'Образование',
    icon: '📚',
    color: '#45B7D1',
    defaultPrivacy: 'public',
    description: 'Обучение, чтение, изучение нового',
    isPublicAllowed: true, // ✅ Можно в челленджи
  },
  {
    id: 'work',
    name: 'Работа',
    icon: '💼',
    color: '#95A5A6',
    defaultPrivacy: 'private',
    description: 'Карьера, проекты, профессиональный рост',
    isPublicAllowed: false, // ❌ Только приватные
  },
  {
    id: 'finance',
    name: 'Финансы',
    icon: '💰',
    color: '#F39C12',
    defaultPrivacy: 'private',
    description: 'Накопления, инвестиции, бюджет',
    isPublicAllowed: false, // ❌ Только приватные
  },
  {
    id: 'health',
    name: 'Здоровье',
    icon: '🏥',
    color: '#E74C3C',
    defaultPrivacy: 'private',
    description: 'Медицина, самочувствие, лечение',
    isPublicAllowed: false, // ❌ Только приватные
  },
  {
    id: 'relationships',
    name: 'Отношения',
    icon: '❤️',
    color: '#E91E63',
    defaultPrivacy: 'private',
    description: 'Семья, друзья, личные связи',
    isPublicAllowed: false, // ❌ Только приватные
  },
  {
    id: 'other',
    name: 'Другое',
    icon: '📌',
    color: '#B2BEC3',
    defaultPrivacy: 'private',
    description: 'Прочие цели',
    isPublicAllowed: true, // ⚙️ Настраиваемый
  },
];

// Хелперы
export const getSphereById = (id: PersonalSphere): SphereDef | undefined => {
  return SPHERES.find(s => s.id === id);
};

export const getPublicSpheres = (): SphereDef[] => {
  return SPHERES.filter(s => s.isPublicAllowed);
};

export const getPrivateSpheres = (): SphereDef[] => {
  return SPHERES.filter(s => !s.isPublicAllowed);
};

export type Sphere = PersonalSphere;
