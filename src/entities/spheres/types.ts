export type Sphere = 'education' | 'hobby' | 'work' | 'health' | 'finance' | 'relationships' | 'personal_growth';

export interface SphereDef {
  id: Sphere;
  name: string;
  icon: string;
}

export const SPHERES: SphereDef[] = [
  { id: 'education', name: 'Образование', icon: '🎓' },
  { id: 'hobby', name: 'Хобби', icon: '🎸' },
  { id: 'work', name: 'Работа', icon: '💼' },
  { id: 'health', name: 'Здоровье', icon: '💪' },
  { id: 'finance', name: 'Финансы', icon: '💰' },
  { id: 'relationships', name: 'Отношения', icon: '❤️' },
  { id: 'personal_growth', name: 'Рост', icon: '🌱' },
];

export const SPHERE_COLORS: Record<Sphere, string> = {
  hobby: '#34b38a',
  health: '#e08245',
  education: '#4d94db',
  work: '#d4ab44',
  relationships: '#d6607f',
  personal_growth: '#9872db',
  finance: '#36aabe',
};

export function sphereColor(id?: string) {
  return id && Object.prototype.hasOwnProperty.call(SPHERE_COLORS, id) ? SPHERE_COLORS[id as Sphere] : '#34b38a';
}
