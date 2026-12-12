import { useForm, Controller } from "react-hook-form";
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
  onCreate: (goal: GoalFormValues) => Promise<void>;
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
  const editing = Boolean(initialValues?.progressTemplateId);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<GoalFormValues>({
    defaultValues: {
      progressTemplateId: "quantity",
      privacy: "private",
      subtasks: [],
      ...initialValues,
    },
  });

  const templateId = watch('progressTemplateId');
  const template = PROGRESS_TEMPLATES.find(item => item.id === templateId);
  const examples = [
    { title: 'Тренировки', sphere: 'health', type: 'quantity', target: 3 },
    { title: 'Практика на гитаре', sphere: 'hobby', type: 'duration', target: 60 },
    { title: 'Чтение', sphere: 'education', type: 'duration', target: 30 },
  ] as const;
  const onSubmit = async (data: GoalFormValues) => {
    if (!template || !data.sphere) return;
    const subtasks = template.allowSubtasks
      ? (data.subtasks ?? []).map(sub => ({ title: sub.title.trim() })).filter(sub => sub.title)
      : [];
    try {
      await onCreate({ ...data, title: data.title.trim(), subtasks,
        unit: initialValues?.unit || template.defaultUnit });
      if (!editing) reset({ ...initialValues, title: '', description: '', subtasks: [], privacy: 'private', progressTemplateId: 'quantity' });
    } catch {
      setError('root', { message: 'Не удалось сохранить цель. Проверь данные и повтори попытку.' });
    }
  };

  return (
    <form className="goal-form dark" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="goal-form__main">
        <label htmlFor="title">Чего хочешь достичь?</label>
        <input id="title" autoFocus maxLength={100} placeholder="Например, играть на гитаре"
          {...register("title", { required: "Введи название цели", validate: value => !!value.trim() || "Введи название цели" })} />
        {errors.title && <span role="alert" className="form-error">{errors.title.message}</span>}
        {!editing && !disableSphereSelect && !watch('title') && (
          <div className="goal-form__examples">
            {examples.map(example => (
              <button type="button" key={example.title} onClick={() => {
                setValue('title', example.title, { shouldValidate: true });
                setValue('sphere', example.sphere, { shouldValidate: true });
                setValue('progressTemplateId', example.type, { shouldValidate: true });
                setValue('targetValue', example.target, { shouldValidate: true });
              }}>{example.title}</button>
            ))}
          </div>
        )}
      </div>
      <label htmlFor="sphere">Сфера жизни</label>
      {disableSphereSelect ? (
        <>
          <input
            type="hidden"
            {...register("sphere")}
            // Сфера задана при открытии формы.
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
        disabled={editing}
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
  <div style={{ animation: 'fadeInUp 0.3s ease-out' }}>
    {/* Target Value */}
    <label htmlFor="targetValue">Целевое значение ({initialValues?.unit || (editing ? 'единица не указана' : template.defaultUnit)})</label>
    <input
      id="targetValue"
      inputMode="numeric"
      {...register("targetValue", {
        validate: value => Number.isInteger(value) || "Введи целое число",
        required: "Укажите целевое значение",
        min: { value: template.minValue ?? 1, message: `Минимум ${template.minValue ?? 1}` },
        max: template.maxValue
          ? { value: template.maxValue, message: `Максимум ${template.maxValue}` }
          : undefined,
        valueAsNumber: true,
      })}
      type="number"
      placeholder={`Сколько ${initialValues?.unit || (editing ? 'нужно' : template.defaultUnit)}?`}
      className={errors.targetValue ? "input--error" : ""}
    />
    {errors.targetValue && <span className="form-error">{errors.targetValue.message}</span>}

    <details className="goal-form__optional">
    <summary>Описание цели</summary>
    <label htmlFor="description">Что поможет дойти до цели?</label>
    <textarea
      id="description"
      {...register("description")}
      placeholder="Добавьте детали или мотивацию..."
      rows={3}
      maxLength={180}
    />
    </details>


          {template.allowSubtasks && editing && <ul>
            {initialValues?.subtasks?.map((sub, i) => <li key={i}>{sub.title}</li>)}
          </ul>}
          {template.allowSubtasks && !editing && (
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
        </div>
      )}

      {errors.root?.message && <p role="alert">{errors.root.message}</p>}
      <button type="submit" disabled={!template || isLoading || isSubmitting} className="goal-form__submit-btn">
        {isLoading || isSubmitting ? "Сохранение…" : (submitLabel || 'Создать цель')}
      </button>
    </form>
  );
}
