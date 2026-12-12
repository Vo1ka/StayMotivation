import type { CSSProperties } from 'react'
import { areas } from './model'

export const color = (i: number) => ({ '--c': areas[i][1] }) as CSSProperties
