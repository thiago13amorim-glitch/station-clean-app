"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Calendar, Users, CreditCard, CheckCircle2, Plus, BarChart3, ShoppingBag, MessageSquare, MapPin, Clock, TrendingUp, Wallet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { supabase, getSession } from "@/lib/supabase"
import { useLanguage } from "@/contexts/LanguageContext"
import { LanguageSelector } from "@/components/custom/LanguageSelector"
import { formatCurrency } from "@/lib/stripe"

type DashboardStats = {
  servicesToday: number
  activeClients: number
  monthlyRevenue: number
  totalServices: number
}

type TodayService = {
  id: string
  title: string
  scheduled_time: string
  client_name: string
  status: string
}

export default function DashboardPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<DashboardStats>({
    servicesToday: 0,
    activeClients: 0,
    monthlyRevenue: 0,
    totalServices: 0,
  })
  const [todayServices, setTodayServices] = useState<TodayService[]>([])
  const [companyId, setCompanyId] = useState<string | null>(null)

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
    try {
      const session = await getSession()
      if (!session || !session.user) {
        router.push("/")
      } else {
        setUser(session.user)
        await loadCompanyAndData(session.user.id)
      }
    } catch (error) {
      console.error('Erro ao verificar usuário:', error)
      router.push("/")
    } finally {
      setLoading(false)
    }
  }

  const loadCompanyAndData = async (userId: string) => {
    try {
      // Primeiro, buscar ou criar a empresa do usuário na tabela companies_v2
      const { data: companyData, error: companyError } = await supabase
        .from("companies_v2")
        .select("id")
        .eq("user_id", userId)
        .single()

      if (companyError && companyError.code === 'PGRST116') {
        // Empresa não existe, criar uma
        const { data: newCompany, error: createError } = await supabase
          .from("companies_v2")
          .insert({
            user_id: userId,
            name: "Minha Empresa"
          })
          .select("id")
          .single()

        if (createError) {
          console.error('Erro ao criar empresa:', createError)
          return
        }

        setCompanyId(newCompany.id)
        await loadDashboardData(newCompany.id)
      } else if (!companyError && companyData) {
        setCompanyId(companyData.id)
        await loadDashboardData(companyData.id)
      }
    } catch (error) {
      console.error('Erro ao carregar empresa:', error)
    }
  }

  const loadDashboardData = async (companyId: string) => {
    try {
      const today = new Date().toISOString().split("T")[0]
      const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
        .toISOString()
        .split("T")[0]

      // Carregar clientes ativos
      const { data: clientsData, error: clientsError } = await supabase
        .from("clients")
        .select("id")
        .eq("company_id", companyId)
        .eq("status", "active")

      if (clientsError) {
        console.error('Erro ao carregar clientes:', clientsError)
      } else if (clientsData) {
        setStats((prev) => ({ ...prev, activeClients: clientsData.length }))
      }

      // Carregar serviços de hoje
      const { data: todayServicesData, error: todayError } = await supabase
        .from("services")
        .select(`
          id,
          title,
          scheduled_time,
          status,
          client_id,
          clients (name)
        `)
        .eq("company_id", companyId)
        .eq("scheduled_date", today)
        .order("scheduled_time", { ascending: true })

      if (todayError) {
        console.error('Erro ao carregar serviços de hoje:', todayError)
      } else if (todayServicesData) {
        setStats((prev) => ({ ...prev, servicesToday: todayServicesData.length }))
        
        // Formatar serviços de hoje
        const formattedServices = todayServicesData.map((service: any) => ({
          id: service.id,
          title: service.title,
          scheduled_time: service.scheduled_time,
          client_name: service.clients?.name || "Cliente não encontrado",
          status: service.status,
        }))
        setTodayServices(formattedServices)
      }

      // Carregar serviços do mês para calcular receita
      const { data: monthServicesData, error: monthError } = await supabase
        .from("services")
        .select("price")
        .eq("company_id", companyId)
        .gte("scheduled_date", firstDayOfMonth)
        .eq("status", "completed")

      if (monthError) {
        console.error('Erro ao carregar serviços do mês:', monthError)
      } else if (monthServicesData) {
        const revenue = monthServicesData.reduce(
          (sum, service) => sum + (service.price || 0),
          0
        )
        setStats((prev) => ({ ...prev, monthlyRevenue: revenue }))
      }

      // Carregar total de serviços
      const { data: allServicesData, error: allError } = await supabase
        .from("services")
        .select("id")
        .eq("company_id", companyId)

      if (allError) {
        console.error('Erro ao carregar total de serviços:', allError)
      } else if (allServicesData) {
        setStats((prev) => ({ ...prev, totalServices: allServicesData.length }))
      }
    } catch (error) {
      console.error("Erro ao carregar dados do dashboard:", error)
    }
  }

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut()
      router.push("/")
    } catch (error) {
      console.error('Erro ao sair:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-700"
      case "in_progress":
        return "bg-yellow-100 text-yellow-700"
      case "completed":
        return "bg-green-100 text-green-700"
      case "cancelled":
        return "bg-red-100 text-red-700"
      default:
        return "bg-gray-100 text-gray-700"
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "scheduled":
        return t.scheduled
      case "in_progress":
        return t.inProgress
      case "completed":
        return t.completed
      case "cancelled":
        return t.cancelled
      default:
        return status
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">{t.loading}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 sm:pb-6">
      {/* Top Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">SC</span>
              </div>
              <div>
                <h1 className="font-bold text-gray-900">Station Clean</h1>
                <p className="text-xs text-gray-500">{user?.user_metadata?.company_name || t.myCompany}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <LanguageSelector />
              <Button variant="outline" size="sm" className="hidden sm:flex" onClick={() => router.push("/clientes")}>
                {t.clients}
              </Button>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                {t.signOut}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <main className="p-4 sm:p-6 max-w-7xl mx-auto">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{t.dashboard}</h2>
              <p className="text-gray-600">{t.welcomeBack}</p>
            </div>
            <Button 
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => router.push("/agenda")}
            >
              <Plus className="w-4 h-4 mr-2" />
              {t.newService}
            </Button>
          </div>

          {/* Stats Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-6 bg-white border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.servicesToday}</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.servicesToday}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-600 font-medium">{t.updated}</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-white border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.activeClients}</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.activeClients}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-600 font-medium">{t.growing}</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-white border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.monthlyRevenue}</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {formatCurrency(stats.monthlyRevenue)}
                  </p>
                  <div className="flex items-center gap-1 mt-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-600 font-medium">+23%</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-white border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">{t.totalServices}</p>
                  <p className="text-3xl font-bold text-gray-900">{stats.totalServices}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-gray-600 font-medium">{t.history}</span>
                  </div>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card className="p-6 bg-white border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t.quickActions}</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2 hover:bg-blue-50 hover:border-blue-300 transition-all"
                onClick={() => router.push("/clientes")}
              >
                <Users className="w-6 h-6 text-blue-600" />
                <span className="text-sm font-medium">{t.clients}</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2 hover:bg-green-50 hover:border-green-300 transition-all"
                onClick={() => router.push("/agenda")}
              >
                <Calendar className="w-6 h-6 text-green-600" />
                <span className="text-sm font-medium">{t.schedule}</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2 hover:bg-yellow-50 hover:border-yellow-300 transition-all"
                onClick={() => router.push("/check-in")}
              >
                <MapPin className="w-6 h-6 text-yellow-600" />
                <span className="text-sm font-medium">{t.checkIn}</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2 hover:bg-purple-50 hover:border-purple-300 transition-all"
                onClick={() => router.push("/loja")}
              >
                <ShoppingBag className="w-6 h-6 text-purple-600" />
                <span className="text-sm font-medium">{t.store}</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2 hover:bg-indigo-50 hover:border-indigo-300 transition-all"
                onClick={() => router.push("/pagamentos")}
              >
                <Wallet className="w-6 h-6 text-indigo-600" />
                <span className="text-sm font-medium">{t.payments}</span>
              </Button>
              <Button 
                variant="outline" 
                className="h-24 flex-col gap-2 hover:bg-pink-50 hover:border-pink-300 transition-all"
                onClick={() => router.push("/chat")}
              >
                <MessageSquare className="w-6 h-6 text-pink-600" />
                <span className="text-sm font-medium">{t.chat}</span>
              </Button>
            </div>
          </Card>

          {/* Serviços de Hoje */}
          <Card className="p-6 bg-white border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{t.todayServices}</h3>
              <Button variant="ghost" size="sm" onClick={() => router.push("/agenda")}>
                {t.viewAll}
              </Button>
            </div>
            {todayServices.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">{t.noServicesToday}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => router.push("/agenda")}
                >
                  {t.scheduleService}
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {todayServices.map((service) => (
                  <div key={service.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Clock className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900">{service.title}</p>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>{service.scheduled_time}</span>
                        <MapPin className="w-4 h-4 ml-2" />
                        <span className="truncate">{service.client_name}</span>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(service.status)}`}>
                      {getStatusLabel(service.status)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </main>

      {/* Bottom Navigation (Mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 sm:hidden">
        <div className="grid grid-cols-6 gap-1 p-2">
          {[
            { icon: BarChart3, label: t.dashboardNav, active: true, path: "/dashboard" },
            { icon: Users, label: t.clientsNav, active: false, path: "/clientes" },
            { icon: Calendar, label: t.scheduleNav, active: false, path: "/agenda" },
            { icon: ShoppingBag, label: t.storeNav, active: false, path: "/loja" },
            { icon: Wallet, label: t.paymentsNav, active: false, path: "/pagamentos" },
            { icon: MessageSquare, label: t.chatNav, active: false, path: "/chat" },
          ].map((item, idx) => (
            <button 
              key={idx} 
              className={`flex flex-col items-center gap-1 py-2 transition-colors ${
                item.active ? "text-blue-600" : "text-gray-600 hover:text-blue-600"
              }`}
              onClick={() => item.path !== "#" && router.push(item.path)}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-xs">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
