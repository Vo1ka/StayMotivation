import type { ProgressTemplate } from "./types";

export const PROGRESS_TEMPLATES: ProgressTemplate[] = [
  {
    id: "quantity",
    name: "Кол-во (штук, раз, книг...)",
    description: "Выполнить определённое количество чего-либо.",
    type: "quantity",
    units: ["раз", "книг", "вещей", "элементов"],
    defaultUnit: "раз",
    minValue: 1,
  },
  {
    id: "days",
    name: "Дней подряд",
    description: "Делать что-то ежедневно определённое число дней подряд.",
    type: "days",
    units: ["дней"],
    defaultUnit: "дней",
    minValue: 1,
  },
  {
    id: "subtasks",
    name: "Список подцелей",
    description: "Выполнить список своих собственных задач.",
    type: "subtasks",
    units: ["элементов"],
    defaultUnit: "элементов",
    minValue: 1,
    allowSubtasks: true,
  },
  {
    id: "duration",
    name: "Время (часы, минуты, дни)",
    description: "Отслеживать сколько времени что-то делать.",
    type: "duration",
    units: ["минут", "часов", "дней"],
    defaultUnit: "часов",
    minValue: 1,
  },
];
