import type { Evolution } from './evolution'
import { Levik } from './Levik'
import { useEffect, useRef, useState } from 'react'
import type { Outfit } from './companion'
import type { Season } from './seasons.ts'
export type Model =
  | { kind: 'spheres' }
  | { kind: 'levik'; outfit: Outfit; stage: number; form?: Evolution }
  | { kind: 'district'; season: Season }

type SphereData = { values: readonly (number | null)[]; selected: number; maximum: number }
export function Viewer({
  model,
  wave = 0,
  data,
  onSelect,
  fallback,
}: {
  model: Model
  wave?: number
  data?: SphereData
  onSelect?: (index: number) => void
  fallback?: React.ReactNode
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const control = useRef<ReturnType<typeof import('./threeScene').mount> | undefined>(undefined)
  useEffect(() => {
    let active = true
    const canvas = ref.current!
    const fail = () => {
      if (active) setStatus('failed')
    }
    if (!window.WebGL2RenderingContext || !window.ResizeObserver) {
      fail()
      return
    }
    canvas.addEventListener('webglcontextlost', fail)
    import('./threeScene')
      .then(({ mount }) => {
        if (!active) return
        control.current = mount(canvas, model, onSelect)
        setStatus('ready')
      })
      .catch(fail)
    return () => {
      active = false
      canvas.removeEventListener('webglcontextlost', fail)
      control.current?.dispose()
      control.current = undefined
    }
  }, [model, onSelect])
  useEffect(() => {
    if (status === 'ready' && data) control.current?.update(data.values, data.selected, data.maximum)
  }, [status, data])
  useEffect(() => {
    if (wave) control.current?.wave()
  }, [wave])
  return (
    <div className={'model-view ' + model.kind + '-view'} data-status={status}>
      {status === 'failed' && model.kind === 'levik' && (
        <Levik stage={model.stage} form={model.form} outfit={model.outfit} mood={wave ? 'wave' : 'happy'} />
      )}
      {status === 'failed' && fallback}
      <canvas
        ref={ref}
        tabIndex={status === 'ready' ? 0 : -1}
        aria-label={
          model.kind === 'levik'
            ? 'Модель Лёвика. Вращай мышью или стрелками.'
            : model.kind === 'spheres'
              ? 'Карта сфер. Выбери миниатюру или название под картой. Стрелки вращают карту, Home сбрасывает вид.'
              : 'Город сезона. Вращай мышью или стрелками.'
        }
      />
      {status === 'ready' ? (
        <div className="rotation">
          <button type="button" aria-label="Повернуть влево" onClick={() => control.current?.turn(-0.25)}>
            ‹
          </button>
          <button type="button" onClick={() => control.current?.turn(0)}>
            Сбросить вид
          </button>
          <button type="button" aria-label="Повернуть вправо" onClick={() => control.current?.turn(0.25)}>
            ›
          </button>
        </div>
      ) : (
        <small role="status">
          {status === 'loading' ? 'Загрузка 3D…' : '3D недоступно. Для просмотра нужен WebGL 2.'}
        </small>
      )}
    </div>
  )
}
