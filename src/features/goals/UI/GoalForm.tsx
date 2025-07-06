import { useForm, Controller } from "react-hook-form";
import { useEffect, useState } from "react";
import type { ProgressTemplate } from "../../../entities/goal/types";
import { SPHERES, type Sphere } from "../../../entities/spheres/types";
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
  initialValues?: Partial<GoalFormValues>;
  submitLabel?: string;
  disableSphereSelect?: boolean;
}

export default function GoalForm({
  onCreate,
  isLoading,
  initialValues,
  submitLabel,
  disableSphereSelect,
}: GoalFormProps) {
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
      ...initialValues,
    },
  });

  // Сброс формы при смене initialValues
  useEffect(() => {
    reset({
      privacy: "public",
      subtasks: [],
      ...initialValues,
    });
  }, [initialValues, reset]);

  // Watch для динамики шаблона
  const selectedTemplateId = watch("progressTemplateId");
    useEffect(() => {
      const t = PROGRESS_TEMPLATES.find((t) => t.id === selectedTemplateId) || null;
      setTemplate(t);
      if (t) setValue("unit", t.defaultUnit);
    }, [selectedTemplateId, setValue]);
    useEffect(() => {
      if (disableSphereSelect && initialValues?.sphere) {
        setValue("sphere", initialValues.sphere, { shouldValidate: true });
      }
    }, [disableSphereSelect, initialValues?.sphere, setValue]);
    // Сабмит
    const onSubmit = (data: GoalFormValues) => {
      if (!data.sphere) {
        alert('Сфера не определена!');
        return;
      }
      const cleanedSubtasks = data.subtasks?.filter(sub => sub.title.trim().length > 0) || [];
      onCreate({ ...data, subtasks: cleanedSubtasks, sphere: data.sphere });
      reset({
        ...data,
        title: "",
        description: "",
        targetValue: 0,
        // главное, чтобы sphere не затёрлась!
        sphere: data.sphere,
      });
    };


  return (
    <form className="goal-form dark" onSubmit={handleSubmit(onSubmit)} noValidate>
      <label htmlFor="sphere">Сфера</label>
      {disableSphereSelect ? (
        <>
          <input
            type="hidden"
            {...register("sphere")}
            // value не нужен, setValue всё запишет!
            readOnly
          />
          <div className="goal-form__fixed-field">
            <span className="goal-form__fixed-sphere">
              {initialValues?.sphere
                ? SPHERES.find((s) => s.id === initialValues.sphere)?.name
                : ""}
            </span>
          </div>
        </>
      ) : (
        <select
          id="sphere"
          {...register("sphere", { required: "Выберите сферу" })}
          className={errors.sphere ? "input--error" : ""}
          autoFocus
        >
          <option value="">Выбери...</option>
          {SPHERES.map(s => (
            <option value={s.id} key={s.id}>{s.name}</option>
          ))}
        </select>
      )}

      {errors.sphere && <span className="form-error">{errors.sphere.message}</span>}

      <label htmlFor="progressTemplateId">Тип прогресса</label>
      <select
        id="progressTemplateId"
        {...register("progressTemplateId", { required: "Выберите тип прогресса" })}
        className={errors.progressTemplateId ? "input--error" : ""}
      >
        <option value="">Выбери...</option>
        {PROGRESS_TEMPLATES.map(t => (
          <option value={t.id} key={t.id}>{t.name}</option>
        ))}
      </select>
      {errors.progressTemplateId && <span className="form-error">{errors.progressTemplateId.message}</span>}

      {template && (
        <>
          <label htmlFor="unit">Единица</label>
          <select id="unit" {...register("unit", { required: true })}>
            {template.units.map(unit => (
              <option key={unit} value={unit}>{unit}</option>
            ))}
          </select>

          <label htmlFor="title">Название</label>
          <input
            id="title"
            {...register("title", { required: "Введите название цели" })}
            placeholder="Название"
            className={`input ${errors.title ? "input--error" : ""}`}
          />
          {errors.title && <span className="form-error">{errors.title.message}</span>}

          <label htmlFor="targetValue">Целевое значение</label>
          <input
            id="targetValue"
            {...register("targetValue", {
              required: "Укажите целевое значение",
              min: { value: template.minValue ?? 1, message: `Минимум ${template.minValue ?? 1}` },
              max: template.maxValue
                ? { value: template.maxValue, message: `Максимум ${template.maxValue}` }
                : undefined,
              valueAsNumber: true,
            })}
            type="number"
            placeholder="Сколько нужно?"
            className={errors.targetValue ? "input--error" : ""}
          />
          {errors.targetValue && <span className="form-error">{errors.targetValue.message}</span>}

          <label htmlFor="description">Описание (необязательно)</label>
          <textarea
            id="description"
            {...register("description")}
            placeholder={template.description}
            rows={3}
            maxLength={180}
          />

          {template.allowSubtasks && (
            <Controller
              control={control}
              name="subtasks"
              render={({ field }) => (
                <div className="goal-form__subtasks">
                  <label>Список подцелей</label>
                  {(field.value ?? []).map((sub, i) => (
                    <div key={i} className="goal-form__subtask-row">
                      <input
                        type="text"
                        value={sub.title}
                        onChange={e =>
                          field.onChange([
                            ...(field.value ?? []).slice(0, i),
                            { title: e.target.value },
                            ...(field.value ?? []).slice(i + 1),
                          ])
                        }
                        placeholder={`Подцель #${i + 1}`}
                      />
                      <button
                        type="button"
                        aria-label={`Удалить подцель #${i + 1}`}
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
                    className="goal-form__add-subtask-btn"
                    aria-label="Добавить подцель"
                    onClick={() => field.onChange([...(field.value ?? []), { title: "" }])}
                  >
                    Добавить подцель
                  </button>
                </div>
              )}
            />
          )}

          <label htmlFor="privacy">Приватность</label>
          <select id="privacy" {...register("privacy", { required: true })}>
            <option value="public">Публичная</option>
            <option value="friends-only">Доступна друзьям</option>
            <option value="private">Приватная</option>
          </select>
        </>
      )}

      <button type="submit" disabled={!template || isLoading} className="goal-form__submit-btn">
        {isLoading ? "Создание..." : (submitLabel || 'Создать цель')}
      </button>
    </form>
  );
}
