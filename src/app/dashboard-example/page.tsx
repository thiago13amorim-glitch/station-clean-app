"use client"

import { useState } from "react"
import { Navbar } from "@/components/custom/navbar"
import { Sidebar } from "@/components/custom/sidebar"
import { Footer } from "@/components/custom/footer"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  Calendar, 
  Users, 
  CreditCard, 
  CheckCircle2,
  TrendingUp,
  Clock,
  DollarSign,
  UserCheck
} from "lucide-react"

export default function DashboardExample() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Navbar */}
      <Navbar 
        companyName="Limpeza Premium Ltda"
        onMenuClick={() => setSidebarOpen(!sidebarOpen)}
        showMobileMenu={sidebarOpen}
      />

      {/* Main Layout */}
      <div className="flex flex-1">
        {/* Sidebar */}
        <Sidebar 
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-600 mt-1">Visão geral do seu negócio</p>
              </div>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Calendar className="w-4 h-4 mr-2" />
                Novo Agendamento
              </Button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {[
                { 
                  label: "Serviços Hoje", 
                  value: "12", 
                  icon: Calendar, 
                  color: "blue",
                  trend: "+8%",
                  trendUp: true
                },
                { 
                  label: "Clientes Ativos", 
                  value: "156", 
                  icon: Users, 
                  color: "green",
                  trend: "+23%",
                  trendUp: true
                },
                { 
                  label: "Faturamento Mês", 
                  value: "R$ 45.2k", 
                  icon: DollarSign, 
                  color: "purple",
                  trend: "+12%",
                  trendUp: true
                },
                { 
                  label: "Equipe Online", 
                  value: "14/18", 
                  icon: UserCheck, 
                  color: "orange",
                  trend: "78%",
                  trendUp: true
                },
              ].map((stat, idx) => (
                <Card key={idx} className="p-6 bg-white border border-gray-200 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                      <div className="flex items-center gap-1 mt-2">
                        <TrendingUp className={`w-4 h-4 ${stat.trendUp ? 'text-green-600' : 'text-red-600'}`} />
                        <span className={`text-sm font-medium ${stat.trendUp ? 'text-green-600' : 'text-red-600'}`}>
                          {stat.trend}
                        </span>
                        <span className="text-sm text-gray-500">vs mês anterior</span>
                      </div>
                    </div>
                    <div className={`w-12 h-12 bg-${stat.color}-100 rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Two Column Layout */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Próximos Serviços */}
              <Card className="p-6 bg-white border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Próximos Serviços</h3>
                  <Button variant="ghost" size="sm">Ver todos</Button>
                </div>
                <div className="space-y-4">
                  {[
                    { client: "Maria Silva", time: "14:00", service: "Limpeza Residencial", status: "Confirmado" },
                    { client: "João Santos", time: "16:30", service: "Limpeza Comercial", status: "Pendente" },
                    { client: "Ana Costa", time: "18:00", service: "Limpeza Pós-Obra", status: "Confirmado" },
                  ].map((service, idx) => (
                    <div key={idx} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <Clock className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{service.client}</p>
                        <p className="text-sm text-gray-600">{service.service}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-semibold text-gray-900">{service.time}</p>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          service.status === "Confirmado" 
                            ? "bg-green-100 text-green-700" 
                            : "bg-yellow-100 text-yellow-700"
                        }`}>
                          {service.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Atividade Recente */}
              <Card className="p-6 bg-white border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Atividade Recente</h3>
                  <Button variant="ghost" size="sm">Ver todas</Button>
                </div>
                <div className="space-y-4">
                  {[
                    { type: "payment", text: "Pagamento recebido de João Santos", value: "R$ 350,00", time: "há 5 min" },
                    { type: "client", text: "Novo cliente cadastrado: Ana Costa", value: "", time: "há 1 hora" },
                    { type: "service", text: "Serviço concluído para Maria Silva", value: "", time: "há 2 horas" },
                    { type: "payment", text: "Pagamento recebido de Pedro Lima", value: "R$ 280,00", time: "há 3 horas" },
                  ].map((activity, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        activity.type === "payment" ? "bg-green-100" :
                        activity.type === "client" ? "bg-blue-100" :
                        "bg-purple-100"
                      }`}>
                        {activity.type === "payment" && <CreditCard className="w-5 h-5 text-green-600" />}
                        {activity.type === "client" && <Users className="w-5 h-5 text-blue-600" />}
                        {activity.type === "service" && <CheckCircle2 className="w-5 h-5 text-purple-600" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900">{activity.text}</p>
                        {activity.value && (
                          <p className="text-sm font-semibold text-green-600 mt-1">{activity.value}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Info Card */}
            <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="text-xl font-bold text-gray-900">Layout Profissional Implementado!</h3>
                  <p className="text-gray-600 mt-1">
                    Navbar responsiva, Sidebar com menu completo e Footer informativo já estão prontos para uso.
                  </p>
                </div>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white flex-shrink-0">
                  Explorar Recursos
                </Button>
              </div>
            </Card>
          </div>
        </main>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  )
}
