import { db } from "#/server/db"
import { productoOpciones, productoOpcionValores } from "#/server/schema"
import type { ProductoOpcion, CreateProductoOpcionInput } from "#/types/product"
import { asc, inArray } from "drizzle-orm"

export const round2 = (n: number) => Math.round(n * 100) / 100

export type OpcionRow = typeof productoOpciones.$inferSelect
export type ValorRow = typeof productoOpcionValores.$inferSelect

// precioMin = base + Σ(min extras de opciones required); precioMax = base + Σ(max extras)
export function calcularRango(
	precioBase: string,
	opciones: ProductoOpcion[],
): { precioMin: string; precioMax: string } {
	let min = Number(precioBase)
	let max = Number(precioBase)
	for (const op of opciones) {
		const extras = op.valores.filter((v) => v.activo).map((v) => Number(v.precioExtra))
		if (!extras.length) continue
		if (op.required) min += Math.min(...extras)
		max += Math.max(...extras)
	}
	return { precioMin: min.toFixed(2), precioMax: max.toFixed(2) }
}

export function validarOpciones(
	opciones: CreateProductoOpcionInput[],
	tipoProducto: number,
) {
	if (opciones.length === 0) {
		throw new Error("El producto debe tener al menos una opción")
	}
	opciones.forEach((op, i) => {
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- datos del cliente no confiables
		if (!op.nombre?.trim()) throw new Error(`La opción ${i + 1} requiere un nombre`)
		if (op.valores.length === 0) {
			throw new Error(`La opción "${op.nombre}" requiere al menos un valor`)
		}
		const vistas = new Set<string>()
		op.valores.forEach((v) => {
			// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- datos del cliente no confiables
			if (!v.valor?.trim()) throw new Error(`La opción "${op.nombre}" tiene un valor vacío`)
			const key = v.valor.trim().toLowerCase()
			if (vistas.has(key)) throw new Error(`Valor duplicado "${v.valor}" en la opción "${op.nombre}"`)
			vistas.add(key)
			if (
				v.precioExtra != null &&
				(isNaN(Number(v.precioExtra)) || Number(v.precioExtra) < 0)
			) {
				throw new Error(`Precio extra inválido en la opción "${op.nombre}"`)
			}
			if (tipoProducto === 2) {
				if (v.cantidad == null || !Number.isInteger(v.cantidad) || v.cantidad < 0) {
					throw new Error(`Cada valor de "${op.nombre}" requiere cantidad entera >= 0 (producto Disponible)`)
				}
			}
		})
	})
}

export async function insertarOpciones(
	productoId: number,
	opciones: CreateProductoOpcionInput[],
	tipoProducto: number,
) {
	for (let i = 0; i < opciones.length; i++) {
		const op = opciones[i]!
		const [opRow] = await db
			.insert(productoOpciones)
			.values({
				nombre: op.nombre.trim(),
				required: op.required ?? true,
				orden: op.orden ?? i,
				productoId,
			})
			.returning({ id: productoOpciones.id })
		if (!opRow) throw new Error("Failed to create opcion")
		await db.insert(productoOpcionValores).values(
			op.valores.map((v, j) => ({
				valor: v.valor.trim(),
				orden: v.orden ?? j,
				activo: v.activo ?? true,
				// stock por valor: solo Disponible (2) lo usa; GB/Pre-orden/Sin stock = null (ilimitado o no ordenable)
				cantidad: tipoProducto === 2 ? (v.cantidad ?? null) : null,
				precioExtra: round2(Number(v.precioExtra ?? 0)).toFixed(2),
				productoOpcionId: opRow.id,
			})),
		)
	}
}

export function agruparOpciones(ops: OpcionRow[], valores: ValorRow[]): ProductoOpcion[] {
	const porOpcion = new Map<number, ProductoOpcion>()
	for (const op of ops) {
		porOpcion.set(op.id, {
			id: op.id,
			nombre: op.nombre,
			required: op.required,
			orden: op.orden,
			valores: [],
		})
	}
	for (const v of valores) {
		const op = porOpcion.get(v.productoOpcionId)
		if (!op) continue
		op.valores.push({
			id: v.id,
			valor: v.valor,
			orden: v.orden,
			activo: v.activo,
			cantidad: v.cantidad,
			precioExtra: v.precioExtra,
		})
	}
	return [...porOpcion.values()].sort((a, b) => a.orden - b.orden || a.id - b.id)
}

export async function cargarOpcionesDeProductos(
	productoIds: number[],
): Promise<Map<number, ProductoOpcion[]>> {
	const map = new Map<number, ProductoOpcion[]>()
	if (productoIds.length === 0) return map
	const ops = await db
		.select()
		.from(productoOpciones)
		.where(inArray(productoOpciones.productoId, productoIds))
	if (ops.length === 0) return map
	const valores = await db
		.select()
		.from(productoOpcionValores)
		.where(
			inArray(
				productoOpcionValores.productoOpcionId,
				ops.map((o) => o.id),
			),
		)
		.orderBy(asc(productoOpcionValores.orden), asc(productoOpcionValores.id))
	const opsPorProducto = new Map<number, OpcionRow[]>()
	for (const op of ops) {
		const arr = opsPorProducto.get(op.productoId) ?? []
		arr.push(op)
		opsPorProducto.set(op.productoId, arr)
	}
	for (const [productoId, opRows] of opsPorProducto) {
		map.set(productoId, agruparOpciones(opRows, valores))
	}
	return map
}
