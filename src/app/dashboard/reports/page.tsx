"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, TrendingUp, DollarSign, Calendar, Users, BarChart3, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { supabase, getCurrentUser } from "@/lib/supabase"

interface ReportData {
  totalRevenue: number
  totalServices: number
  completedServices: number
  pendingServices: number
  totalCustomers: number
  activeEmployees: number
  averageServiceValue: number
  monthlyRevenue: { month: string; revenue: number }[]
  topCustomers: { name: string; total: number }[]
}

export default function ReportsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [reportData, setReportData] = useState<ReportData>({
    totalRevenue: 0,
    totalServices: 0,
    completedServices: 0,
    pendingServices: 0,
    totalCustomers: 0,
    activeEmployees: 0,
    averageServiceValue: 0,
    monthlyRevenue: [],
    topCustomers: []
  })

  useEffect(() => {
    loadReportData()
  }, [])

  const loadReportData = async () => {
    try {
      const user = await getCurrentUser()
      if (!user) {
        router.push("/")
        return
      }

      const { data: company } = await supabase
        .from('companies')
        .select('id')
        .eq('user_id', user.id)
        .single()

      if (!company) return

      // Buscar todos os dados necessários
      const [servicesRes, customersRes, employeesRes] = await Promise.all([
        supabase
          .from('services')
          .select('*, clients(name)')
          .eq('company_id', company.id),
        supabase
          .from('clients')
          .select('id')
          .eq('company_id', company.id),
        supabase
          .from('employees')
          .select('id, status')
          .eq('company_id', company.id)
      ])

      const services = servicesRes.data || []
      const customers = customersRes.data || []
      const employees = employeesRes.data || []

      // Calcular estatísticas
      const totalRevenue = services.reduce((sum, s) => sum + (s.price || 0), 0)
      const completedServices = services.filter(s => s.status === 'completed').length
      const pendingServices = services.filter(s => s.status === 'pending').length
      const activeEmployees = employees.filter(e => e.status === 'active').length
      const averageServiceValue = services.length > 0 ? totalRevenue / services.length : 0

      // Receita mensal (últimos 6 meses)
      const monthlyRevenue = calculateMonthlyRevenue(services)

      // Top clientes
      const topCustomers = calculateTopCustomers(services)

      setReportData({
        totalRevenue,
        totalServices: services.length,
        completedServices,
        pendingServices,
        totalCustomers: customers.length,
        activeEmployees,
        averageServiceValue,
        monthlyRevenue,
        topCustomers
      })
    } catch (error) {
      console.error('Erro ao carregar relatórios:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateMonthlyRevenue = (services: any[]) => {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
    const currentDate = new Date()
    const monthlyData: { month: string; revenue: number }[] = []

    for (let i = 5; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
      const monthName = months[date.getMonth()]
      const revenue = services
        .filter(s => {
          const serviceDate = new Date(s.scheduled_date)
          return serviceDate.getMonth() === date.getMonth() && 
                 serviceDate.getFullYear() === date.getFullYear()
        })
        .reduce((sum, s) => sum + (s.price || 0), 0)
      
      monthlyData.push({ month: monthName, revenue })
    }

    return monthlyData
  }

  const calculateTopCustomers = (services: any[]) => {
    const customerTotals: { [key: string]: { name: string; total: number } } = {}

    services.forEach(service => {
      if (service.clients && service.price) {
        const customerName = service.clients.name
        if (!customerTotals[customerName]) {
          customerTotals[customerName] = { name: customerName, total: 0 }
        }
        customerTotals[customerName].total += service.price
      }
    })

    return Object.values(customerTotals)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5)
  }

  const exportReport = () => {
    const reportText = `
RELATÓRIO STATION CLEAN
========================

RESUMO GERAL
------------
Receita Total: R$ ${reportData.totalRevenue.toFixed(2)}
Total de Serviços: ${reportData.totalServices}
Serviços Concluídos: ${reportData.completedServices}
Serviços Pendentes: ${reportData.pendingServices}
Total de Clientes: ${reportData.totalCustomers}
Funcionários Ativos: ${reportData.activeEmployees}
Valor Médio por Serviço: R$ ${reportData.averageServiceValue.toFixed(2)}

RECEITA MENSAL
--------------
${reportData.monthlyRevenue.map(m => `${m.month}: R$ ${m.revenue.toFixed(2)}`).join('\n')}

TOP CLIENTES
------------
${reportData.topCustomers.map((c, i) => `${i + 1}. ${c.name}: R$ ${c.total.toFixed(2)}`).join('\n')}
    `

    const blob = new Blob([reportText], { type: 'text/plain' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `relatorio-${new Date().toISOString().split('T')[0]}.txt`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push('/dashboard')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
          </div>
          <Button
            onClick={exportReport}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>

        {/* Main Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-emerald-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              R$ {reportData.totalRevenue.toFixed(2)}
            </h3>
            <p className="text-sm text-gray-600">Receita Total</p>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {reportData.totalServices}
            </h3>
            <p className="text-sm text-gray-600">Total de Serviços</p>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {reportData.totalCustomers}
            </h3>
            <p className="text-sm text-gray-600">Total de Clientes</p>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              R$ {reportData.averageServiceValue.toFixed(2)}
            </h3>
            <p className="text-sm text-gray-600">Valor Médio</p>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Monthly Revenue */}
          <Card className="p-6 bg-white">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Receita Mensal</h2>
            <div className="space-y-4">
              {reportData.monthlyRevenue.map((item, index) => {
                const maxRevenue = Math.max(...reportData.monthlyRevenue.map(m => m.revenue))
                const percentage = maxRevenue > 0 ? (item.revenue / maxRevenue) * 100 : 0
                
                return (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-700">{item.month}</span>
                      <span className="text-sm font-bold text-gray-900">
                        R$ {item.revenue.toFixed(2)}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          {/* Top Customers */}
          <Card className="p-6 bg-white">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Top Clientes</h2>
            <div className="space-y-4">
              {reportData.topCustomers.length > 0 ? (
                reportData.topCustomers.map((customer, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 font-bold">{index + 1}</span>
                      </div>
                      <span className="font-medium text-gray-900">{customer.name}</span>
                    </div>
                    <span className="text-lg font-bold text-gray-900">
                      R$ {customer.total.toFixed(2)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-center text-gray-500 py-8">Nenhum dado disponível</p>
              )}
            </div>
          </Card>
        </div>

        {/* Status Overview */}
        <Card className="p-6 bg-white">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Status dos Serviços</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-green-50 rounded-xl">
              <div className="text-4xl font-bold text-green-600 mb-2">
                {reportData.completedServices}
              </div>
              <p className="text-sm text-gray-600">Concluídos</p>
            </div>
            <div className="text-center p-6 bg-yellow-50 rounded-xl">
              <div className="text-4xl font-bold text-yellow-600 mb-2">
                {reportData.pendingServices}
              </div>
              <p className="text-sm text-gray-600">Pendentes</p>
            </div>
            <div className="text-center p-6 bg-blue-50 rounded-xl">
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {reportData.activeEmployees}
              </div>
              <p className="text-sm text-gray-600">Funcionários Ativos</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
