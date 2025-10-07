import { useForm, Controller } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import type { ProgressTemplate } from "../../../entities/goal/types";
import { getSphereById, SPHERES, type PersonalSphere, type Sphere } from "../../../entities/spheres/types";
import { getTemplatesBySphere, PROGRESS_TEMPLATES } from "../../../entities/goal/progressTemplate";
import './GoalsForm.css';
import { AnimatePresence, motion } from "framer-motion";
export interface GoalFormValues {
  sphere: PersonalSphere;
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
  submitLabel = 'Создать цель',
  disableSphereSelect = false,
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
      privacy: "private", // По умолчанию приватная
      subtasks: [],
      ...initialValues,
    },
  });

  const selectedSphere = watch("sphere");
  const selectedTemplateId = watch("progressTemplateId");

  // Фильтруем шаблоны по выбранной сфере
  const availableTemplates = useMemo(() => {
    if (!selectedSphere) return [];
    return getTemplatesBySphere(selectedSphere);
  }, [selectedSphere]);

  // Получаем данные о сфере
  const sphereData = useMemo(() => {
    if (!selectedSphere) return null;
    return getSphereById(selectedSphere);
  }, [selectedSphere]);

  // Обновляем шаблон при изменении выбора
  useEffect(() => {
    const t = PROGRESS_TEMPLATES.find((t) => t.id === selectedTemplateId) || null;
    setTemplate(t);
    if (t) {
      setValue("unit", t.defaultUnit);
    }
  }, [selectedTemplateId, setValue]);

  // Устанавливаем дефолтную приватность при выборе сферы
  useEffect(() => {
    if (sphereData) {
      setValue("privacy", sphereData.defaultPrivacy);
    }
  }, [sphereData, setValue]);

  // Сброс шаблона при смене сферы
  useEffect(() => {
    if (selectedSphere) {
      setValue("progressTemplateId", "");
      setTemplate(null);
    }
  }, [selectedSphere, setValue]);

  // Инициализация при disableSphereSelect
  useEffect(() => {
    if (disableSphereSelect && initialValues?.sphere) {
      setValue("sphere", initialValues.sphere, { shouldValidate: true });
    }
  }, [disableSphereSelect, initialValues?.sphere, setValue]);

  // Сброс формы при изменении initialValues
  useEffect(() => {
    reset({
      privacy: "private",
      subtasks: [],
      ...initialValues,
    });
  }, [initialValues, reset]);

  const onSubmit = (data: GoalFormValues) => {
    if (!data.sphere) {
      alert('Выберите сферу!');
      return;
    }

    const cleanedSubtasks = data.subtasks?.filter(sub => sub.title.trim().length > 0) || [];
    onCreate({ ...data, subtasks: cleanedSubtasks });
    
    // Сброс формы с сохранением сферы
    reset({
      sphere: data.sphere,
      privacy: sphereData?.defaultPrivacy || 'private',
      subtasks: [],
      title: "",
      description: "",
      progressTemplateId: "",
      targetValue: 0,
      unit: "",
    });
    setTemplate(null);
  };

  return (
    <form className="goal-form dark" onSubmit={handleSubmit(onSubmit)} noValidate>
      {/* Сфера */}
      <div className="goal-form__field">
        <label htmlFor="sphere">Сфера жизни</label>
        {disableSphereSelect ? (
          <>
            <input type="hidden" {...register("sphere")} />
            <div className="goal-form__fixed-field">
              <span className="goal-form__sphere-badge" style={{ 
                borderColor: sphereData?.color,
                color: sphereData?.color 
              }}>
                {sphereData?.icon} {sphereData?.name}
              </span>
            </div>
          </>
        ) : (
          <select
            id="sphere"
            {...register("sphere", { required: "Выберите сферу" })}
            className={errors.sphere ? "input--error" : ""}
          >
            <option value="">Выберите сферу...</option>
            {SPHERES.map(s => (
              <option value={s.id} key={s.id}>
                {s.icon} {s.name}
              </option>
            ))}
          </select>
        )}
        {errors.sphere && <span className="form-error">{errors.sphere.message}</span>}
        
        {/* Описание сферы */}
        {sphereData && (
          <motion.p
            className="goal-form__sphere-description"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            {sphereData.description}
            {!sphereData.isPublicAllowed && (
              <span className="goal-form__privacy-notice">
                🔒 Цели в этой сфере всегда приватные
              </span>
            )}
          </motion.p>
        )}
      </div>

      {/* Тип прогресса */}
      <AnimatePresence>
        {selectedSphere && availableTemplates.length > 0 && (
          <motion.div
            className="goal-form__field"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <label htmlFor="progressTemplateId">Тип прогресса</label>
            <select
              id="progressTemplateId"
              {...register("progressTemplateId", { required: "Выберите тип прогресса" })}
              className={errors.progressTemplateId ? "input--error" : ""}
            >
              <option value="">Выберите тип...</option>
              {availableTemplates.map(t => (
                <option value={t.id} key={t.id}>
                  {t.icon} {t.name}
                </option>
              ))}
            </select>
            {errors.progressTemplateId && (
              <span className="form-error">{errors.progressTemplateId.message}</span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Детали цели */}
      <AnimatePresence>
        {template && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {/* Описание шаблона */}
            <div className="goal-form__template-info">
              <span className="template-icon">{template.icon}</span>
              <p className="template-description">{template.description}</p>
            </div>

            {/* Название цели */}
            <div className="goal-form__field">
              <label htmlFor="title">Название цели</label>
              <input
                id="title"
                {...register("title", { required: "Введите название цели" })}
                placeholder={`Например: ${template.name}`}
                className={errors.title ? "input--error" : ""}
                maxLength={100}
              />
              {errors.title && <span className="form-error">{errors.title.message}</span>}
            </div>

            {/* Целевое значение */}
            <div className="goal-form__field">
              <label htmlFor="targetValue">Целевое значение</label>
              <div className="goal-form__input-group">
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
                  placeholder="Сколько?"
                  className={errors.targetValue ? "input--error" : ""}
                />
                <span className="goal-form__unit">{watch("unit") || template.defaultUnit}</span>
              </div>
              {errors.targetValue && <span className="form-error">{errors.targetValue.message}</span>}
            </div>

            {/* Единица измерения (если есть выбор) */}
            {template.units.length > 1 && (
              <div className="goal-form__field">
                <label htmlFor="unit">Единица измерения</label>
                <select id="unit" {...register("unit")}>
                  {template.units.map(unit => (
                    <option value={unit} key={unit}>{unit}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Описание */}
            <div className="goal-form__field">
              <label htmlFor="description">Описание (необязательно)</label>
              <textarea
                id="description"
                {...register("description")}
                placeholder="Добавьте детали или мотивацию..."
                rows={3}
                maxLength={500}
              />
              <span className="goal-form__char-count">
                {watch("description")?.length || 0}/500
              </span>
            </div>

            {/* Подзадачи */}
            {template.allowSubtasks && (
              <Controller
                control={control}
                name="subtasks"
                render={({ field }) => (
                  <div className="goal-form__subtasks">
                    <label>Список подзадач</label>
                    <AnimatePresence>
                      {(field.value ?? []).map((sub, i) => (
                        <motion.div
                          key={i}
                          className="goal-form__subtask-row"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                        >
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
                            placeholder={`Подзадача #${i + 1}`}
                            maxLength={100}
                          />
                          <button
                            type="button"
                            className="goal-form__remove-btn"
                            onClick={() =>
                              field.onChange((field.value ?? []).filter((_, idx) => idx !== i))
                            }
                            aria-label={`Удалить подзадачу #${i + 1}`}
                          >
                            ✕
                          </button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    <button
                      type="button"
                      className="goal-form__add-subtask-btn"
                      onClick={() => field.onChange([...(field.value ?? []), { title: "" }])}
                    >
                      ➕ Добавить подзадачу
                    </button>
                  </div>
                )}
              />
            )}

            {/* Приватность */}
            <div className="goal-form__field">
              <label htmlFor="privacy">Приватность</label>
              <select
                id="privacy"
                {...register("privacy", { required: true })}
                disabled={!sphereData?.isPublicAllowed}
              >
                {sphereData?.isPublicAllowed ? (
                  <>
                    <option value="public">🌍 Публичная (видна всем)</option>
                    <option value="friends-only">👥 Для друзей</option>
                    <option value="private">🔒 Приватная (только мне)</option>
                  </>
                ) : (
                  <option value="private">🔒 Приватная (только мне)</option>
                )}
              </select>
              {!sphereData?.isPublicAllowed && (
                <span className="goal-form__privacy-hint">
                  Цели в сфере "{sphereData?.name}" всегда приватные
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Кнопка отправки */}
      <button
        type="submit"
        disabled={!template || isLoading}
        className="goal-form__submit-btn"
      >
        {isLoading ? "Создание..." : submitLabel}
      </button>
    </form>
  );
}
