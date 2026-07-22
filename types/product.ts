export type ProductCondition = "BARU" | "BEKAS"
export interface ProductType {
  id: string
  name: string
  price: number
  stock: number
  type: string
  image?: string | null
  description?: string | null
  createdAt: Date
  seller: {
    id: string
    name?: string | null
    email: string
  }
}