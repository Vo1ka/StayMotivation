import { useForm, Controller } from "react-hook-form";
import { useEffect, useState } from "react";
import type { ProgressTemplate } from "../../../entities/goal/types";
import type { Sphere } from "../../../entities/spheres/types";
import { PROGRESS_TEMPLATES } from "../../../entities/goal/progressTemplate";
import './GoalsForm.css';

export interface GoalFormValues {
  sphere: Sphere;
  title: string;
  description?: string;
  progressTemplateId: string;
  unit: string;
  targetValue: number;
  privacy: "public" | "private" | "friends-only";
  subtasks?: { title: string }[];
}

interface GoalFormProps {
  onCreate: (goal: GoalFormValues) => void;
  isLoading?: boolean;
}

export default function GoalForm({ onCreate, isLoading }: GoalFormProps) {
  const [template, setTemplate] = useState<ProgressTemplate | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<GoalFormValues>({
    defaultValues: {
      privacy: "public",
      subtasks: [],
    },
  });

  // Watch для динамики шаблона
  const selectedTemplateId = watch("progressTemplateId");
  useEffect(() => {
    const t = PROGRESS_TEMPLATES.find(t => t.id === selectedTemplateId) || null;
    setTemplate(t);
    if (t) setValue("unit", t.defaultUnit);
  }, [selectedTemplateId, setValue]);

  // Сабмит
  const onSubmit = (data: GoalFormValues) => {
    // subtasks можно привести к нормальному виду (убрать пустые)
    const cleanedSubtasks = data.subtasks?.filter(sub => sub.title.trim().length > 0) || [];
    onCreate({ ...data, subtasks: cleanedSubtasks });
    reset();
  };

  return (
    <form className="goal-form" onSubmit={handleSubmit(onSubmit)}>
      <label>Сфера</label>
      <select {...register("sphere", { required: "Выберите сферу" })}>
        <option value="">Выбери...</option>
        <option value="education">Образование</option>
        <option value="hobby">Хобби</option>
        <option value="work">Работа</option>
      </select>
      {errors.sphere && <span className="form-error">{errors.sphere.message}</span>}

      <label>Тип прогресса</label>
      <select {...register("progressTemplateId", { required: "Выберите тип прогресса" })}>
        <option value="">Выбери...</option>
        {PROGRESS_TEMPLATES.map(t => (
          <option value={t.id} key={t.id}>{t.name}</option>
        ))}
      </select>
      {errors.progressTemplateId && <span className="form-error">{errors.progressTemplateId.message}</span>}

      {template && (
        <>
          {/* Единица измерения */}
          <label>Единица</label>
          <select {...register("unit", { required: true })}>
            {template.units.map(unit =>
              <option key={unit} value={unit}>{unit}</option>
            )}
          </select>

          <label>Название</label>
          <input
            {...register("title", { required: "Введите название цели" })}
            placeholder="Название"
          />
          {errors.title && <span className="form-error">{errors.title.message}</span>}

          <label>Целевое значение</label>
          <input
            {...register("targetValue", {
              required: "Укажите целевое значение",
              min: {
                value: template.minValue ?? 1,
                message: `Минимум ${template.minValue ?? 1}`,
              },
              max: template.maxValue
                ? {
                    value: template.maxValue,
                    message: `Максимум ${template.maxValue}`,
                  }
                : undefined,
              valueAsNumber: true,
            })}
            type="number"
            placeholder="Сколько нужно?"
          />
          {errors.targetValue && <span className="form-error">{errors.targetValue.message}</span>}

          <label>Описание (необязательно)</label>
          <textarea {...register("description")} placeholder={template.description} />

          {/* Подцели, если шаблон поддерживает */}
          {template.allowSubtasks && (
            <Controller
              control={control}
              name="subtasks"
              render={({ field }) => (
                <div>
                  <label>Список подцелей</label>
                  {(field.value ?? []).map((sub, i) => (
                    <div key={i} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <input
                        value={sub.title}
                        onChange={e =>
                          field.onChange([
                            ...(field.value ?? []).slice(0, i),
                            { title: e.target.value },
                            ...(field.value ?? []).slice(i + 1)
                          ])
                        }
                        placeholder={`Подцель #${i + 1}`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          field.onChange((field.value ?? []).filter((_, idx) => idx !== i))
                        }
                      >
                        Удалить
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => field.onChange([...(field.value ?? []), { title: "" }])}
                  >
                    Добавить подцель
                  </button>
                </div>
              )}
            />
          )}

          <label>Приватность</label>
          <select {...register("privacy", { required: true })}>
            <option value="public">Публичная</option>
            <option value="friends-only">Доступна друзьям</option>
            <option value="private">Приватная</option>
          </select>
        </>
      )}

      <button type="submit" disabled={!template || isLoading}>
        {isLoading ? "Создание..." : "Создать цель"}
      </button>
    </form>
  );
}
