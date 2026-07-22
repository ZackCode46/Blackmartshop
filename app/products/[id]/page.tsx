import prisma from "@/lib/prisma"
import { notFound } from "next/navigation"

type Props = {
  params: Promise<{
    id: string
  }>
}

async function getProduct(id: string) {

  const product = await prisma.product.findUnique({
    where: {
      id: id
    },
    include: {
      seller: true
    }
  })

  return product
}

export default async function ProductDetailPage({ params }: Props) {

  const { id } = await params

  const product = await getProduct(id)

  if (!product) {
    notFound()
  }

  return (

    <div className="container">

      <div className="product-detail">

        <div className="product-detail-image">
          <img
            src={product.image || "/placeholder.jpg"}
            alt={product.name}
          />
        </div>

        <div className="product-detail-info">

          <h1 className="product-detail-title">
            {product.name}
          </h1>

          <p className="product-detail-price">
            Rp {product.price}
          </p>

          <p>
            Stock: {product.stock}
          </p>

          <p>
            Seller: {product.seller.name}
          </p>

          <div className="product-detail-description">
            <h3>Deskripsi Produk</h3>
            <p>
              {product.description || "Tidak ada deskripsi"}
            </p>
          </div>

          <button className="btn-primary">
            Tambah ke Cart
          </button>

        </div>

      </div>

    </div>

  )
}