"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, CreditCard, Wallet, Smartphone, DollarSign, Building, Bitcoin, MapPin, Truck, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { US_STATES, SHIPPING_OPTIONS, PAYMENT_METHODS, calculateSalesTax, formatCurrency } from "@/lib/stripe"

type ShippingAddress = {
  street: string
  number: string
  unit: string
  city: string
  state: string
  zip: string
}

export default function CheckoutPage() {
  const router = useRouter()
  const [step, setStep] = useState<'address' | 'payment' | 'review'>('address')
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    street: '',
    number: '',
    unit: '',
    city: '',
    state: '',
    zip: '',
  })
  const [selectedShipping, setSelectedShipping] = useState(SHIPPING_OPTIONS[0])
  const [selectedPayment, setSelectedPayment] = useState(PAYMENT_METHODS[0])
  const [processing, setProcessing] = useState(false)

  // Mock cart data (in real app, this would come from context/state)
  const cartTotal = 149.97
  const salesTax = calculateSalesTax(cartTotal, shippingAddress.state || 'CA')
  const shippingCost = selectedShipping.price
  const total = cartTotal + salesTax + shippingCost

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setStep('payment')
  }

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setStep('review')
  }

  const handlePlaceOrder = async () => {
    setProcessing(true)
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000))
    router.push('/order-confirmation')
  }

  const getPaymentIcon = (iconName: string) => {
    const icons: Record<string, any> = {
      CreditCard, Wallet, Smartphone, DollarSign, Building, Bitcoin
    }
    return icons[iconName] || CreditCard
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => step === 'address' ? router.push('/loja') : setStep(step === 'payment' ? 'address' : 'payment')}
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-xl font-bold text-gray-900">Checkout</h1>
          </div>
        </div>
      </header>

      <main className="p-4 sm:p-6 max-w-4xl mx-auto">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[
              { id: 'address', label: 'Shipping Address' },
              { id: 'payment', label: 'Payment Method' },
              { id: 'review', label: 'Review Order' },
            ].map((s, idx) => (
              <div key={s.id} className="flex items-center flex-1">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                  step === s.id ? 'bg-blue-600 text-white' : 
                  ['payment', 'review'].includes(step) && s.id === 'address' ? 'bg-green-600 text-white' :
                  step === 'review' && s.id === 'payment' ? 'bg-green-600 text-white' :
                  'bg-gray-200 text-gray-600'
                }`}>
                  {idx + 1}
                </div>
                <div className="ml-3 hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">{s.label}</p>
                </div>
                {idx < 2 && (
                  <div className={`flex-1 h-1 mx-4 ${
                    step === 'payment' && s.id === 'address' ? 'bg-green-600' :
                    step === 'review' && ['address', 'payment'].includes(s.id) ? 'bg-green-600' :
                    'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {/* Step 1: Shipping Address */}
            {step === 'address' && (
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-6">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  <h2 className="text-xl font-semibold">Shipping Address</h2>
                </div>
                <form onSubmit={handleAddressSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <Label htmlFor="street">Street Address *</Label>
                      <Input
                        id="street"
                        required
                        placeholder="123 Main Street"
                        value={shippingAddress.street}
                        onChange={(e) => setShippingAddress({...shippingAddress, street: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="number">Number *</Label>
                      <Input
                        id="number"
                        required
                        placeholder="123"
                        value={shippingAddress.number}
                        onChange={(e) => setShippingAddress({...shippingAddress, number: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="unit">Unit/Apt (Optional)</Label>
                      <Input
                        id="unit"
                        placeholder="Apt 4B"
                        value={shippingAddress.unit}
                        onChange={(e) => setShippingAddress({...shippingAddress, unit: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        required
                        placeholder="Los Angeles"
                        value={shippingAddress.city}
                        onChange={(e) => setShippingAddress({...shippingAddress, city: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="state">State *</Label>
                      <Select
                        value={shippingAddress.state}
                        onValueChange={(value) => setShippingAddress({...shippingAddress, state: value})}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select state" />
                        </SelectTrigger>
                        <SelectContent>
                          {US_STATES.map(state => (
                            <SelectItem key={state.code} value={state.code}>
                              {state.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="sm:col-span-2">
                      <Label htmlFor="zip">ZIP Code *</Label>
                      <Input
                        id="zip"
                        required
                        placeholder="90001"
                        maxLength={5}
                        value={shippingAddress.zip}
                        onChange={(e) => setShippingAddress({...shippingAddress, zip: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="border-t pt-4 mt-6">
                    <h3 className="font-semibold mb-4">Shipping Method</h3>
                    <div className="space-y-3">
                      {SHIPPING_OPTIONS.map(option => (
                        <label
                          key={option.id}
                          className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${
                            selectedShipping.id === option.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="shipping"
                              checked={selectedShipping.id === option.id}
                              onChange={() => setSelectedShipping(option)}
                              className="w-4 h-4"
                            />
                            <div>
                              <p className="font-medium">{option.name}</p>
                              <p className="text-sm text-gray-600">{option.days}</p>
                            </div>
                          </div>
                          <span className="font-semibold">{formatCurrency(option.price)}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" size="lg">
                    Continue to Payment
                  </Button>
                </form>
              </Card>
            )}

            {/* Step 2: Payment Method */}
            {step === 'payment' && (
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-6">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  <h2 className="text-xl font-semibold">Payment Method</h2>
                </div>
                <form onSubmit={handlePaymentSubmit} className="space-y-4">
                  <div className="space-y-3">
                    {PAYMENT_METHODS.map(method => {
                      const Icon = getPaymentIcon(method.icon)
                      return (
                        <label
                          key={method.id}
                          className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${
                            selectedPayment.id === method.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              name="payment"
                              checked={selectedPayment.id === method.id}
                              onChange={() => setSelectedPayment(method)}
                              className="w-4 h-4"
                            />
                            <Icon className="w-5 h-5 text-gray-600" />
                            <div>
                              <p className="font-medium">{method.name}</p>
                              <p className="text-sm text-gray-600">{method.provider}</p>
                            </div>
                          </div>
                        </label>
                      )
                    })}
                  </div>

                  {selectedPayment.id === 'stripe' && (
                    <div className="border-t pt-4 mt-6 space-y-4">
                      <div>
                        <Label htmlFor="cardNumber">Card Number *</Label>
                        <Input id="cardNumber" placeholder="1234 5678 9012 3456" required />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="expiry">Expiry Date *</Label>
                          <Input id="expiry" placeholder="MM/YY" required />
                        </div>
                        <div>
                          <Label htmlFor="cvv">CVV *</Label>
                          <Input id="cvv" placeholder="123" maxLength={3} required />
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <Lock className="w-5 h-5 text-green-600" />
                    <p className="text-sm text-green-800">
                      Your payment information is encrypted and secure (PCI-DSS compliant)
                    </p>
                  </div>

                  <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" size="lg">
                    Review Order
                  </Button>
                </form>
              </Card>
            )}

            {/* Step 3: Review Order */}
            {step === 'review' && (
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-6">Review Your Order</h2>
                
                <div className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Shipping Address
                    </h3>
                    <div className="text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
                      <p>{shippingAddress.street} {shippingAddress.number}</p>
                      {shippingAddress.unit && <p>Unit {shippingAddress.unit}</p>}
                      <p>{shippingAddress.city}, {shippingAddress.state} {shippingAddress.zip}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <Truck className="w-4 h-4" />
                      Shipping Method
                    </h3>
                    <div className="text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
                      <p className="font-medium">{selectedShipping.name}</p>
                      <p>{selectedShipping.days}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <CreditCard className="w-4 h-4" />
                      Payment Method
                    </h3>
                    <div className="text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
                      <p>{selectedPayment.name}</p>
                    </div>
                  </div>

                  <Button
                    onClick={handlePlaceOrder}
                    disabled={processing}
                    className="w-full bg-green-600 hover:bg-green-700"
                    size="lg"
                  >
                    {processing ? 'Processing...' : 'Place Order'}
                  </Button>
                </div>
              </Card>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24">
              <h3 className="font-semibold mb-4">Order Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">{formatCurrency(cartTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">{formatCurrency(shippingCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Sales Tax ({shippingAddress.state || 'CA'})</span>
                  <span className="font-medium">{formatCurrency(salesTax)}</span>
                </div>
                <div className="border-t pt-3 flex justify-between">
                  <span className="font-semibold text-base">Total</span>
                  <span className="font-bold text-xl text-blue-600">{formatCurrency(total)}</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
