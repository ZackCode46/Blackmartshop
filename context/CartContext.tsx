"use client"

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode
} from "react"

interface CartItem {
  id: string
  name: string
  price: number
  image?: string
  quantity: number
}

interface CartContextType {
  cart: CartItem[]
  addToCart: (product: CartItem) => void
  removeFromCart: (id: string) => void
  updateQuantity: (id: string, qty: number) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextType | undefined>(undefined)

interface Props {
  children: ReactNode
}

export function CartProvider({ children }: Props) {

  /* load cart langsung dari localStorage */

  const [cart, setCart] = useState<CartItem[]>(() => {

    if (typeof window === "undefined") {
      return []
    }

    const savedCart = localStorage.getItem("cart")

    return savedCart ? JSON.parse(savedCart) : []

  })

  /* simpan cart ke localStorage */

  useEffect(() => {

    localStorage.setItem("cart", JSON.stringify(cart))

  }, [cart])

  /* add to cart */

  const addToCart = (product: CartItem) => {

    setCart(prev => {

      const existing = prev.find(
        item => item.id === product.id
      )

      if (existing) {

        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )

      }

      return [...prev, { ...product, quantity: 1 }]

    })

  }

  /* remove item */

  const removeFromCart = (id: string) => {

    setCart(prev =>
      prev.filter(item => item.id !== id)
    )

  }

  /* update quantity */

  const updateQuantity = (id: string, qty: number) => {

    if (qty <= 0) {
      removeFromCart(id)
      return
    }

    setCart(prev =>
      prev.map(item =>
        item.id === id
          ? { ...item, quantity: qty }
          : item
      )
    )

  }

  const clearCart = () => {
    setCart([])
  }

  return (

    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart
      }}
    >

      {children}

    </CartContext.Provider>

  )
}

export function useCart() {

  const context = useContext(CartContext)

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    )
  }

  return context
}