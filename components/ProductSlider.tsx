"use client"

import { useEffect, useRef } from "react"
import { ProductType } from "@/types/product"
import Link from "next/link"

interface Props {
  products: ProductType[]
}

export default function ProductSlider({ products }: Props) {

  const sliderRef = useRef<HTMLDivElement>(null)

  // duplicate product supaya infinite
  const loopProducts = [...products, ...products]

  useEffect(() => {

    const slider = sliderRef.current
    if (!slider) return

    const interval = setInterval(() => {

      if (!slider) return

      slider.scrollBy({
        left: 260,
        behavior: "smooth"
      })

      // kalau sudah setengah list reset ke awal (tidak terlihat user)
      if (slider.scrollLeft >= slider.scrollWidth / 2) {
        slider.scrollTo({
          left: 0
        })
      }

    }, 2500)

    return () => clearInterval(interval)

  }, [])

  return (

    <div className="slider-wrapper">

      <div ref={sliderRef} className="slider">

        {loopProducts.map((product, index) => (

          <Link
            href={`/products/${product.id}`}
            key={index}
            className="slider-card"
          >

            <img
              src={product.image || "/placeholder.jpg"}
              className="slider-image"
              alt={product.name}
            />

            <h4>{product.name}</h4>

            <p>Rp {product.price}</p>

          </Link>

        ))}

      </div>

    </div>
  )
}