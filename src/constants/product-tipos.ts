export const PRODUCT_TIPOS = {
  1: "Group Buy",
  2: "Disponible",
  3: "Pre-orden",
  4: "Sin stock",
} as const

export const PRODUCT_TIPO_IDS = [1, 2, 3, 4] as const

export type ProductoTipoId = (typeof PRODUCT_TIPO_IDS)[number]

export const PRODUCT_TIPO_OPTIONS: readonly {
  value: ProductoTipoId
  label: string
}[] = [
  { value: 1, label: "Group Buy" },
  { value: 2, label: "Disponible" },
  { value: 3, label: "Pre-orden" },
  { value: 4, label: "Sin stock" },
]
