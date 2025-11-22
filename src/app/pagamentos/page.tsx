"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, CreditCard, DollarSign, TrendingUp, Download, Filter, Search, CheckCircle, XCircle, Clock, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatCurrency, ORDER_STATUS } from "@/lib/stripe"

type Payment = {
  id: string
  date: string
  amount: number
  method: string
  status: 'completed' | 'pending' | 'failed'
  orderId: string
  customer: string
}

type Order = {
  id: string
  date: string
  customer: string
  total: number
  status: keyof typeof ORDER_STATUS
  trackingNumber?: string
  carrier?: string
  items: number
}

type Subscription = {
  id: string
  plan: string
  customer: string
  amount: number
  status: 'active' | 'cancelled' | 'past_due'
  nextBilling: string
  startDate: string
}

const MOCK_PAYMENTS: Payment[] = [
  { id: 'PAY-001', date: '2024-01-15', amount: 149.97, method: 'Stripe', status: 'completed', orderId: 'ORD-001', customer: 'John Smith' },
  { id: 'PAY-002', date: '2024-01-14', amount: 299.99, method: 'PayPal', status: 'completed', orderId: 'ORD-002', customer: 'Sarah Johnson' },
  { id: 'PAY-003', date: '2024-01-14', amount: 79.99, method: 'Apple Pay', status: 'pending', orderId: 'ORD-003', customer: 'Mike Davis' },
  { id: 'PAY-004', date: '2024-01-13', amount: 199.50, method: 'Stripe', status: 'failed', orderId: 'ORD-004', customer: 'Emily Brown' },
]

const MOCK_ORDERS: Order[] = [
  { id: 'ORD-001', date: '2024-01-15', customer: 'John Smith', total: 149.97, status: 'SHIPPED', trackingNumber: '1Z999AA10123456784', carrier: 'UPS', items: 3 },
  { id: 'ORD-002', date: '2024-01-14', customer: 'Sarah Johnson', total: 299.99, status: 'PROCESSING', items: 2 },
  { id: 'ORD-003', date: '2024-01-14', customer: 'Mike Davis', total: 79.99, status: 'ORDER_PLACED', items: 1 },
  { id: 'ORD-004', date: '2024-01-13', customer: 'Emily Brown', total: 199.50, status: 'DELIVERED', trackingNumber: '1Z999AA10123456785', carrier: 'FedEx', items: 4 },
]

const MOCK_SUBSCRIPTIONS: Subscription[] = [
  { id: 'SUB-001', plan: 'Premium Monthly', customer: 'John Smith', amount: 49.99, status: 'active', nextBilling: '2024-02-15', startDate: '2023-12-15' },
  { id: 'SUB-002', plan: 'Basic Monthly', customer: 'Sarah Johnson', amount: 19.99, status: 'active', nextBilling: '2024-02-10', startDate: '2024-01-10' },
  { id: 'SUB-003', plan: 'Pro Annual', customer: 'Mike Davis', amount: 499.99, status: 'active', nextBilling: '2025-01-05', startDate: '2024-01-05' },
]

export default function PaymentsPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'payments' | 'orders' | 'subscriptions'>('payments')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const totalRevenue = MOCK_PAYMENTS.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0)
  const pendingPayments = MOCK_PAYMENTS.filter(p => p.status === 'pending').length
  const activeSubscriptions = MOCK_SUBSCRIPTIONS.filter(s => s.status === 'active').length
  const monthlyRecurring = MOCK_SUBSCRIPTIONS.filter(s => s.status === 'active').reduce((sum, s) => sum + s.amount, 0)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'active':
      case 'DELIVERED':
        return 'bg-green-100 text-green-700'
      case 'pending':
      case 'PROCESSING':
      case 'SHIPPED':
        return 'bg-yellow-100 text-yellow-700'
      case 'failed':
      case 'cancelled':
      case 'past_due':
      case 'CANCELLED':
        return 'bg-red-100 text-red-700'
      case 'ORDER_PLACED':
        return 'bg-blue-100 text-blue-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
      case 'active':
      case 'DELIVERED':
        return <CheckCircle className="w-4 h-4" />
      case 'pending':
      case 'PROCESSING':
      case 'SHIPPED':
        return <Clock className="w-4 h-4" />
      case 'failed':
      case 'cancelled':
        return <XCircle className="w-4 h-4" />
      default:
        return <Package className="w-4 h-4" />
    }
  }

  const exportToCSV = () => {
    // Mock CSV export
    alert('CSV export functionality would be implemented here')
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
                <CreditCard className="w-6 h-6 text-blue-600" />
                <h1 className="text-xl font-bold text-gray-900">Payments & Orders</h1>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={exportToCSV}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>
      </header>

      <main className="p-4 sm:p-6 max-w-7xl mx-auto">
        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalRevenue)}</p>
                <div className="flex items-center gap-1 mt-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-600 font-medium">+12.5%</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Pending Payments</p>
                <p className="text-2xl font-bold text-gray-900">{pendingPayments}</p>
                <p className="text-sm text-gray-600 mt-2">Awaiting confirmation</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Active Subscriptions</p>
                <p className="text-2xl font-bold text-gray-900">{activeSubscriptions}</p>
                <p className="text-sm text-gray-600 mt-2">Recurring revenue</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Monthly Recurring</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(monthlyRecurring)}</p>
                <p className="text-sm text-gray-600 mt-2">MRR</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="flex gap-2 border-b border-gray-200">
            {[
              { id: 'payments', label: 'Payments' },
              { id: 'orders', label: 'Orders' },
              { id: 'subscriptions', label: 'Subscriptions' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by customer, ID, or order..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Card>

        {/* Payments Tab */}
        {activeTab === 'payments' && (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Method</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {MOCK_PAYMENTS.map(payment => (
                    <tr key={payment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{payment.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{payment.date}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{payment.customer}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{payment.method}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">{formatCurrency(payment.amount)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                          {getStatusIcon(payment.status)}
                          {payment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Button variant="ghost" size="sm">View</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Items</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tracking</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {MOCK_ORDERS.map(order => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{order.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{order.date}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{order.customer}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{order.items} items</td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">{formatCurrency(order.total)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                          {getStatusIcon(order.status)}
                          {ORDER_STATUS[order.status]}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {order.trackingNumber ? (
                          <div>
                            <p className="font-medium text-blue-600">{order.trackingNumber}</p>
                            <p className="text-xs text-gray-500">{order.carrier}</p>
                          </div>
                        ) : (
                          <span className="text-gray-400">N/A</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Subscriptions Tab */}
        {activeTab === 'subscriptions' && (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subscription ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Plan</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Next Billing</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {MOCK_SUBSCRIPTIONS.map(sub => (
                    <tr key={sub.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{sub.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-900">{sub.customer}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{sub.plan}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">{formatCurrency(sub.amount)}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(sub.status)}`}>
                          {getStatusIcon(sub.status)}
                          {sub.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{sub.nextBilling}</td>
                      <td className="px-6 py-4">
                        <Button variant="ghost" size="sm">Manage</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </main>
    </div>
  )
}
