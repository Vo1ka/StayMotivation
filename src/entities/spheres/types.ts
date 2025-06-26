export type Sphere = 'education' | 'hobby' | 'work';

export interface SphereDef {
  id: Sphere;
  name: string;
  icon: string;
}

export const SPHERES: SphereDef[] = [
  { id: 'education', name: 'Образование', icon: '🎓' },
  { id: 'hobby', name: 'Хобби', icon: '🎸' },
  { id: 'work', name: 'Работа', icon: '💼' },
];
