"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ShoppingCart, Plus, Minus, Package, CreditCard, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useLanguage } from "@/contexts/LanguageContext"
import { formatCurrency } from "@/lib/stripe"

type Product = {
  id: string
  name: string
  description: string
  price: number
  image: string
  category: string
  stock: number
}

type CartItem = Product & {
  quantity: number
}

const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Professional Cleaning Kit',
    description: 'Complete cleaning solution with eco-friendly products',
    price: 49.99,
    image: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=400&h=300&fit=crop',
    category: 'Kits',
    stock: 25,
  },
  {
    id: '2',
    name: 'Premium Microfiber Cloths (Pack of 12)',
    description: 'Ultra-soft microfiber cloths for all surfaces',
    price: 24.99,
    image: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?w=400&h=300&fit=crop',
    category: 'Supplies',
    stock: 50,
  },
  {
    id: '3',
    name: 'Industrial Vacuum Cleaner',
    description: 'Heavy-duty vacuum for commercial use',
    price: 299.99,
    image: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?w=400&h=300&fit=crop',
    category: 'Equipment',
    stock: 10,
  },
  {
    id: '4',
    name: 'Eco-Friendly All-Purpose Cleaner',
    description: 'Biodegradable cleaner safe for all surfaces',
    price: 12.99,
    image: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?w=400&h=300&fit=crop',
    category: 'Chemicals',
    stock: 100,
  },
  {
    id: '5',
    name: 'Professional Mop System',
    description: 'Advanced mop system with replaceable heads',
    price: 79.99,
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&h=300&fit=crop',
    category: 'Equipment',
    stock: 30,
  },
  {
    id: '6',
    name: 'Disinfectant Spray (6-Pack)',
    description: 'Hospital-grade disinfectant spray',
    price: 34.99,
    image: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=400&h=300&fit=crop',
    category: 'Chemicals',
    stock: 75,
  },
]

export default function StorePage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [cart, setCart] = useState<CartItem[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

  const categories = ['All', ...Array.from(new Set(PRODUCTS.map(p => p.category)))]

  const filteredProducts = selectedCategory === 'All' 
    ? PRODUCTS 
    : PRODUCTS.filter(p => p.category === selectedCategory)

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id)
      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + 1, product.stock) }
            : item
        )
      }
      return [...prev, { ...product, quantity: 1 }]
    })
  }

  const removeFromCart = (productId: string) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === productId)
      if (existing && existing.quantity > 1) {
        return prev.map(item =>
          item.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
      }
      return prev.filter(item => item.id !== productId)
    })
  }

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  }

  const getCartItemCount = () => {
    return cart.reduce((sum, item) => sum + item.quantity, 0)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/dashboard")}
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div className="flex items-center gap-2">
                <Package className="w-6 h-6 text-blue-600" />
                <h1 className="text-xl font-bold text-gray-900">Store</h1>
              </div>
            </div>
            <Button
              variant="outline"
              className="relative"
              onClick={() => router.push("/checkout")}
              disabled={cart.length === 0}
            >
              <ShoppingCart className="w-5 h-5" />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {getCartItemCount()}
                </span>
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="p-4 sm:p-6 max-w-7xl mx-auto">
        {/* Category Filter */}
        <div className="mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map(category => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="whitespace-nowrap"
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          {filteredProducts.map(product => {
            const cartItem = cart.find(item => item.id === product.id)
            const inCart = cartItem ? cartItem.quantity : 0

            return (
              <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative h-48 bg-gray-200">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                  {product.stock < 10 && (
                    <span className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded">
                      Low Stock
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <div className="mb-2">
                    <span className="text-xs text-blue-600 font-medium">{product.category}</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{product.name}</h3>
                  <p className="text-sm text-gray-600 mb-3">{product.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-gray-900">
                      {formatCurrency(product.price)}
                    </span>
                    {inCart > 0 ? (
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => removeFromCart(product.id)}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="font-semibold w-8 text-center">{inCart}</span>
                        <Button
                          size="sm"
                          onClick={() => addToCart(product)}
                          disabled={inCart >= product.stock}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => addToCart(product)}
                        disabled={product.stock === 0}
                      >
                        <Plus className="w-4 h-4 mr-1" />
                        Add to Cart
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>

        {/* Cart Summary (Mobile) */}
        {cart.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 sm:hidden">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm text-gray-600">Subtotal ({getCartItemCount()} items)</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(getCartTotal())}</p>
              </div>
              <Button
                className="bg-blue-600 hover:bg-blue-700"
                onClick={() => router.push("/checkout")}
              >
                <CreditCard className="w-4 h-4 mr-2" />
                Checkout
              </Button>
            </div>
          </div>
        )}

        {/* Cart Summary (Desktop) */}
        {cart.length > 0 && (
          <Card className="p-6 hidden sm:block">
            <h3 className="text-lg font-semibold mb-4">Cart Summary</h3>
            <div className="space-y-3 mb-4">
              {cart.map(item => (
                <div key={item.id} className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-semibold">{formatCurrency(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-lg font-semibold">Subtotal</span>
                <span className="text-2xl font-bold text-gray-900">{formatCurrency(getCartTotal())}</span>
              </div>
              <Button
                className="w-full bg-blue-600 hover:bg-blue-700"
                size="lg"
                onClick={() => router.push("/checkout")}
              >
                <CreditCard className="w-5 h-5 mr-2" />
                Proceed to Checkout
              </Button>
            </div>
          </Card>
        )}
      </main>
    </div>
  )
}
