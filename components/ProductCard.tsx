"use client"

import Link from "next/link"
import { useCart } from "@/context/CartContext"
import toast from "react-hot-toast"
import { ProductType } from "@/types/product"

interface Props {
  product: ProductType
}

export default function ProductCard({ product }: Props) {

  const { addToCart } = useCart()

  return (

    <div className="product-card">

      <Link href={`/products/${product.id}`}>

        <img
          src={product.image || "/placeholder.jpg"}
          className="product-image"
          alt={product.name}
        />

        <h3 className="product-title">
          {product.name}
        </h3>

      </Link>

      <p className="product-price">
        Rp {product.price}
      </p>

      <p className="product-condition">
        {product.type === "BARU" ? "Barang Baru" : "Barang Bekas"}
      </p>

      <p className="product-seller">
        Seller: {product.seller.name || "Unknown"}
      </p>

      <button
        className="add-cart-btn"
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()

          addToCart({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image || "/placeholder.jpg",
            quantity: 1
          })

          toast.success(`${product.name} ditambahkan ke cart 🛒`)
        }}
      >
        Add To Cart
      </button>

    </div>

  )
}