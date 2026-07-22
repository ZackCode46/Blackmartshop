import prisma from "@/lib/prisma"
import ProductCard from "@/components/ProductCard"
import { ProductType } from "@/types/product"

async function getProducts(): Promise<ProductType[]> {
  const products = await prisma.product.findMany({
    include: {
      seller: true
    },
    orderBy: {
      createdAt: "desc"
    }
  })

  return products as ProductType[]
}

export default async function ProductsPage() {

  const products = await getProducts()

  return (
    <div className="container">

      <div className="products-header">

        <h1 className="products-title">
          All Products
        </h1>

        <p className="products-subtitle">
          Mikrokontroller • Komponen Elektronik • Jasa Design & Cetak PCB
        </p>

      </div>

      <div className="product-grid">

        {products.length === 0 && (
          <p>No products available</p>
        )}

        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
          />
        ))}

      </div>

    </div>
  )
}