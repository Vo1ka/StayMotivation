import type { PersonalSphere } from "../spheres/types";
import type { ProgressTemplate } from "./types";
// src/shared/constants/goalTemplates.ts

export const PROGRESS_TEMPLATES: ProgressTemplate[] = [
  // ==========================================
  // 📚 ОБРАЗОВАНИЕ
  // ==========================================
  {
    id: 'read_books',
    name: 'Прочитать книги',
    description: 'Отслеживайте количество прочитанных книг',
    type: 'quantity',
    icon: '📖',
    applicableSpheres: ['education', 'hobby'],
    units: ['книг', 'статей', 'материалов'],
    defaultUnit: 'книг',
    minValue: 1,
    maxValue: 1000,
    allowNotes: true,
  },
  {
    id: 'read_pages',
    name: 'Прочитать страницы',
    description: 'Отслеживайте количество прочитанных страниц',
    type: 'pages',
    icon: '📄',
    applicableSpheres: ['education'],
    units: ['страниц'],
    defaultUnit: 'страниц',
    minValue: 1,
    allowNotes: true,
  },
  {
    id: 'complete_lessons',
    name: 'Пройти уроки/модули',
    description: 'Отслеживайте прогресс в онлайн-курсах',
    type: 'lessons',
    icon: '🎓',
    applicableSpheres: ['education', 'work'],
    units: ['уроков', 'модулей', 'лекций'],
    defaultUnit: 'уроков',
    minValue: 1,
    allowNotes: true,
  },
  {
    id: 'solve_problems',
    name: 'Решить задачи',
    description: 'Практика через решение задач (программирование, математика)',
    type: 'practice',
    icon: '🧮',
    applicableSpheres: ['education', 'work'],
    units: ['задач', 'упражнений', 'тестов'],
    defaultUnit: 'задач',
    minValue: 1,
    allowNotes: true,
  },
  {
    id: 'study_time',
    name: 'Время обучения',
    description: 'Отслеживайте время, потраченное на обучение',
    type: 'duration',
    icon: '⏱️',
    applicableSpheres: ['education', 'work'],
    units: ['минут', 'часов'],
    defaultUnit: 'часов',
    minValue: 1,
    allowNotes: true,
  },

  // ==========================================
  // 💪 СПОРТ
  // ==========================================
  {
    id: 'workout_count',
    name: 'Количество тренировок',
    description: 'Отслеживайте количество выполненных тренировок',
    type: 'quantity',
    icon: '🏋️',
    applicableSpheres: ['sport'],
    units: ['тренировок', 'сессий'],
    defaultUnit: 'тренировок',
    minValue: 1,
    allowNotes: true,
    allowPhotos: true,
  },
  {
    id: 'workout_streak',
    name: 'Тренировки каждый день',
    description: 'Тренируйтесь N дней подряд',
    type: 'days',
    icon: '🔥',
    applicableSpheres: ['sport', 'hobby'],
    units: ['дней'],
    defaultUnit: 'дней',
    minValue: 1,
    allowNotes: true,
  },
  {
    id: 'reps_sets',
    name: 'Подходы × Повторения',
    description: 'Отслеживайте подходы и повторения в упражнениях',
    type: 'reps_sets',
    icon: '💪',
    applicableSpheres: ['sport'],
    units: ['подходов × повторений'],
    defaultUnit: 'подходов × повторений',
    minValue: 1,
    isComposite: true,
    compositeFields: [
      { name: 'Подходы', unit: 'подходов', defaultValue: 3 },
      { name: 'Повторения', unit: 'повторений', defaultValue: 10 },
    ],
    allowNotes: true,
  },
  {
    id: 'lift_weight',
    name: 'Поднять вес',
    description: 'Цель по поднятию определённого веса',
    type: 'weight',
    icon: '🏋️‍♂️',
    applicableSpheres: ['sport'],
    units: ['кг', 'фунтов'],
    defaultUnit: 'кг',
    minValue: 1,
    allowNotes: true,
  },
  {
    id: 'run_distance',
    name: 'Пробежать дистанцию',
    description: 'Отслеживайте пробежанное расстояние',
    type: 'distance',
    icon: '🏃',
    applicableSpheres: ['sport'],
    units: ['км', 'метров', 'миль'],
    defaultUnit: 'км',
    minValue: 1,
    allowNotes: true,
  },

  // ==========================================
  // 🎨 ХОББИ
  // ==========================================
  {
    id: 'create_artworks',
    name: 'Создать работы',
    description: 'Отслеживайте созданные творческие работы',
    type: 'quantity',
    icon: '🎨',
    applicableSpheres: ['hobby'],
    units: ['работ', 'рисунков', 'треков', 'видео'],
    defaultUnit: 'работ',
    minValue: 1,
    allowNotes: true,
    allowPhotos: true,
  },
  {
    id: 'practice_skill',
    name: 'Практиковать навык',
    description: 'Отслеживайте время практики (музыка, рисование)',
    type: 'duration',
    icon: '🎸',
    applicableSpheres: ['hobby', 'education'],
    units: ['минут', 'часов'],
    defaultUnit: 'часов',
    minValue: 1,
    allowNotes: true,
  },
  {
    id: 'daily_habit',
    name: 'Ежедневная привычка',
    description: 'Делайте что-то каждый день',
    type: 'days',
    icon: '📅',
    applicableSpheres: ['hobby', 'sport', 'education'],
    units: ['дней'],
    defaultUnit: 'дней',
    minValue: 1,
    allowNotes: true,
  },

  // ==========================================
  // 💼 РАБОТА
  // ==========================================
  {
    id: 'complete_projects',
    name: 'Завершить проекты',
    description: 'Отслеживайте количество завершённых проектов',
    type: 'quantity',
    icon: '📊',
    applicableSpheres: ['work'],
    units: ['проектов', 'задач', 'фичей'],
    defaultUnit: 'проектов',
    minValue: 1,
    allowNotes: true,
  },
  {
    id: 'work_experience',
    name: 'Набрать опыт работы',
    description: 'Отслеживайте время работы в определённой области',
    type: 'duration',
    icon: '💼',
    applicableSpheres: ['work'],
    units: ['месяцев', 'лет'],
    defaultUnit: 'месяцев',
    minValue: 1,
    allowNotes: true,
  },
  {
    id: 'learn_technologies',
    name: 'Освоить технологии',
    description: 'Список технологий/навыков для изучения',
    type: 'subtasks',
    icon: '💻',
    applicableSpheres: ['work', 'education'],
    units: ['технологий'],
    defaultUnit: 'технологий',
    minValue: 1,
    allowSubtasks: true,
    allowNotes: true,
  },

  // ==========================================
  // 💰 ФИНАНСЫ
  // ==========================================
  {
    id: 'save_money',
    name: 'Накопить деньги',
    description: 'Отслеживайте накопления',
    type: 'money',
    icon: '💵',
    applicableSpheres: ['finance'],
    units: ['₽', '$', '€'],
    defaultUnit: '₽',
    minValue: 1,
    allowNotes: true,
  },
  {
    id: 'reduce_expenses',
    name: 'Сократить расходы',
    description: 'Отслеживайте экономию',
    type: 'money',
    icon: '📉',
    applicableSpheres: ['finance'],
    units: ['₽', '$', '€'],
    defaultUnit: '₽',
    minValue: 1,
    allowNotes: true,
  },

  // ==========================================
  // 🏥 ЗДОРОВЬЕ
  // ==========================================
  {
    id: 'lose_weight',
    name: 'Сбросить вес',
    description: 'Отслеживайте потерю веса',
    type: 'weight',
    icon: '⚖️',
    applicableSpheres: ['health', 'sport'],
    units: ['кг', 'фунтов'],
    defaultUnit: 'кг',
    minValue: 1,
    allowNotes: true,
  },
  {
    id: 'medical_checkups',
    name: 'Медицинские проверки',
    description: 'Список процедур/анализов',
    type: 'subtasks',
    icon: '🏥',
    applicableSpheres: ['health'],
    units: ['процедур'],
    defaultUnit: 'процедур',
    minValue: 1,
    allowSubtasks: true,
    allowNotes: true,
  },

  // ==========================================
  // ❤️ ОТНОШЕНИЯ
  // ==========================================
  {
    id: 'quality_time',
    name: 'Время с близкими',
    description: 'Отслеживайте время, проведённое с близкими',
    type: 'duration',
    icon: '👨‍👩‍👧',
    applicableSpheres: ['relationships'],
    units: ['часов', 'дней'],
    defaultUnit: 'часов',
    minValue: 1,
    allowNotes: true,
  },
  {
    id: 'relationship_goals',
    name: 'Цели в отношениях',
    description: 'Список целей для улучшения отношений',
    type: 'subtasks',
    icon: '💑',
    applicableSpheres: ['relationships'],
    units: ['целей'],
    defaultUnit: 'целей',
    minValue: 1,
    allowSubtasks: true,
    allowNotes: true,
  },

  // ==========================================
  // 🔧 УНИВЕРСАЛЬНЫЕ
  // ==========================================
  {
    id: 'custom_quantity',
    name: 'Кастомное количество',
    description: 'Создайте свою цель с количественным прогрессом',
    type: 'custom',
    icon: '🎯',
    applicableSpheres: ['education', 'hobby', 'work', 'sport', 'other'],
    units: ['раз', 'штук', 'элементов'],
    defaultUnit: 'раз',
    minValue: 1,
    allowNotes: true,
  },
  {
    id: 'custom_checklist',
    name: 'Чек-лист',
    description: 'Создайте список задач для выполнения',
    type: 'subtasks',
    icon: '✅',
    applicableSpheres: ['education', 'hobby', 'work', 'health', 'relationships', 'other'],
    units: ['задач'],
    defaultUnit: 'задач',
    minValue: 1,
    allowSubtasks: true,
    allowNotes: true,
  },
];

// Хелперы
export const getTemplatesBySphere = (sphere: PersonalSphere): ProgressTemplate[] => {
  return PROGRESS_TEMPLATES.filter(t => t.applicableSpheres.includes(sphere));
};

export const getTemplateById = (id: string): ProgressTemplate | undefined => {
  return PROGRESS_TEMPLATES.find(t => t.id === id);
};
