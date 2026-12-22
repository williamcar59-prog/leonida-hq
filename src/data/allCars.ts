import { catalogCars } from './catalog'
import { cars } from './cars'
import type { Car } from './cars'

/** Os 16 carros originais do save do autor (sempre presentes no perfil de exemplo). */
export const presetIds: string[] = cars.map((c) => c.id)

/** Todos os carros: os 16 originais + catálogo extra adicionável. */
export const allCars: Car[] = [...cars, ...catalogCars]

export const allCarsById: Record<string, Car> = Object.fromEntries(allCars.map((c) => [c.id, c]))

/** Catálogo oferecido no botão "Adicionar carro" (organizado: originais primeiro, depois comuns e especiais). */
export const pickerCars: Car[] = [...cars, ...catalogCars]

export function isKnownCarId(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(allCarsById, id)
}

/** Carros do perfil, na ordem em que foram adicionados (ignora ids desconhecidos). */
export function resolveMyCars(ids: string[]): Car[] {
  const seen = new Set<string>()
  const out: Car[] = []
  for (const id of ids) {
    if (seen.has(id)) continue
    const car = allCarsById[id]
    if (car) {
      seen.add(id)
      out.push(car)
    }
  }
  return out
}
