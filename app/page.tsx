import prisma from "@/lib/prisma"
import ProductSlider from "@/components/ProductSlider"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

async function getProducts() {
  return prisma.product.findMany({
    include: { seller: true },
    orderBy: { createdAt: "desc" },
    take: 10
  })
}

export default async function HomePage() {

  const products = await getProducts()
  const session = await getServerSession(authOptions)

  return (

    <div className="container">

      {/* PROFILE USER */}

      {session && (
        <div className="profile-home">

          <img
            src={session.user.image || "/placeholder.jpg"}
            className="profile-home-img"
          />

          <div>
            <h3>{session.user.name}</h3>
            <p>{session.user.email}</p>
            <p className="role-badge">
              {session.user.role}
            </p>
          </div>

        </div>
      )}

      {/* HERO */}

      <section className="hero-home">

        <div className="hero-left">

          <h1>
            Marketplace Elektronik &
            <span className="hero-highlight">
              Komponen IoT
            </span>
          </h1>

          <p>
            Jual beli Mikrokontroller & Komponen Elektronik serta layanan jasa design/cetak PCB.
          </p>

          <div className="hero-buttons">

            <a href="/products" className="btn-primary">
              Belanja Produk
            </a>

          </div>

        </div>

        <div className="hero-right">

          <h3>Platform Elektronik Engineering</h3>

          <ul>
            <li>✓ Mikrokontroller</li>
            <li>✓ Komponen Elektronik</li>
            <li>✓ Konsultasi, Design, Cetak PCB</li>
          </ul>

        </div>

      </section>


      {/* PRODUK TERLARIS */}

      <section>

        <h2 className="section-title">
          Produk Terlaris
        </h2>

        <ProductSlider products={products} />

      </section>


      {/* FEATURED PRODUCTS */}

      <section>

        <h2 className="section-title">
          Featured Products
        </h2>

        <div className="product-grid">

          {products.map((product: Awaited<ReturnType<typeof getProducts>>[number]) => (

            <div key={product.id} className="product-card">

              <img
                src={product.image || "/placeholder.jpg"}
                className="product-image"
              />

              <h3 className="product-title">
                {product.name}
              </h3>

              <p className="product-price">
                Rp {product.price}
              </p>

              <p>
                Seller: {product.seller.name}
              </p>

            </div>

          ))}

        </div>

      </section>

    </div>

  )
}