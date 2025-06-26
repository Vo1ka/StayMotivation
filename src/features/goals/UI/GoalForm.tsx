import { useForm, Controller } from "react-hook-form";
import { useEffect, useState } from "react";
import type { ProgressTemplate } from "../../../entities/goal/types";
import type { Sphere } from "../../../entities/spheres/types";
import { PROGRESS_TEMPLATES } from "../../../entities/goal/progressTemplate";
import './GoalsForm.css'

export interface GoalFormValues {
  sphere: Sphere;
  title: string;
  description?: string;
  progressTemplateId: string;
  unit: string;
  targetValue: number;
  privacy: "public" | "private" | "friends-only"
  subtasks?: { title: string }[];
}

export default function GoalForm({ onCreate }: { onCreate: (goal: GoalFormValues) => void }) {
  const [template, setTemplate] = useState<ProgressTemplate | null>(null);

  const { register, control, handleSubmit, reset, watch, setValue } = useForm<GoalFormValues>();

  // Следим за progressTemplateId и подгружаем template
  const selectedTemplateId = watch("progressTemplateId");
  useEffect(() => {
    setTemplate(PROGRESS_TEMPLATES.find(t => t.id === selectedTemplateId) || null);
    // Можно даже сбрасывать unit на дефолт при смене шаблона!
    const t = PROGRESS_TEMPLATES.find(t => t.id === selectedTemplateId);
    if (t) setValue("unit", t.defaultUnit);
  }, [selectedTemplateId]);

  // Сабмит
  const onSubmit = (data: GoalFormValues) => {
    // Опционально: нормализовать subtasks (если нужны)
    onCreate(data);
    reset();
  };

  return (
    <form className="goal-form" onSubmit={handleSubmit(onSubmit)}>
      <label>Сфера</label>
      <select {...register("sphere", { required: true })}>
        <option value="">Выбери...</option>
        <option value="education">Образование</option>
        <option value="hobby">Хобби</option>
        <option value="work">Работа</option>
      </select>

      <label>Тип прогресса</label>
      <select {...register("progressTemplateId", { required: true })}>
        <option value="">Выбери...</option>
        {PROGRESS_TEMPLATES.map(t => (
          <option value={t.id} key={t.id}>{t.name}</option>
        ))}
      </select>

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
            {...register("title", { required: true })}
            placeholder="Название"
          />

          <label>Целевое значение</label>
          <input
            {...register("targetValue", {
              required: true,
              min: template.minValue ?? 1,
              max: template.maxValue,
            })}
            type="number"
            defaultValue={template.minValue ?? 1}
            placeholder="Сколько нужно?"
          />

          <label>Описание (необязательно)</label>
          <textarea {...register("description")} placeholder={template.description} />

          {/* Subtasks, если шаблон поддерживает */}
          {template.allowSubtasks && (
            <Controller
            control={control}
            name="subtasks"
            render={({ field }) => (
            <div>
              <label>Список подцелей</label>
                {(field.value ?? []).map((sub, i) => (
                  <div key={i} style={{ display: "flex", gap: 8 }}>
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
                    <button type="button" onClick={() =>
                      field.onChange((field.value ?? []).filter((_, idx) => idx !== i))
                    }>Удалить</button>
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
          <select {...register("privacy", { required: true })} defaultValue="public">
              <option value="public">Публичная</option>
              <option value="friends-only">Доступна друзьям</option>
              <option value="private">Приватная</option>
            </select>
        </>
      )}

      <button type="submit" disabled={!template}>Создать цель</button>
    </form>
  );
}
