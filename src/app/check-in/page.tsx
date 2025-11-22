"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { MapPin, Clock, CheckCircle2, XCircle, ArrowLeft, User, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { supabase, getCurrentUser, getOrCreateCompany } from "@/lib/supabase"

type Service = {
  id: string
  title: string
  scheduled_date: string
  scheduled_time: string
  status: string
  clients: {
    name: string
  }
}

type CheckIn = {
  id: string
  service_id: string
  employee_id: string
  check_in_time: string
  check_out_time: string | null
  check_in_latitude: number | null
  check_in_longitude: number | null
  check_out_latitude: number | null
  check_out_longitude: number | null
  notes: string | null
  status: string
  services: {
    title: string
    clients: {
      name: string
    }
  }
}

export default function CheckInPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [services, setServices] = useState<Service[]>([])
  const [checkIns, setCheckIns] = useState<CheckIn[]>([])
  const [selectedService, setSelectedService] = useState<string | null>(null)
  const [notes, setNotes] = useState("")
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null)
  const [companyId, setCompanyId] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const user = await getCurrentUser()
      if (!user) {
        router.push("/")
        return
      }

      setUserId(user.id)

      const { data: company } = await getOrCreateCompany(
        user.id,
        user.user_metadata?.company_name || "Minha Empresa",
        user.email || ""
      )

      if (!company) {
        setLoading(false)
        return
      }

      setCompanyId(company.id)

      // Buscar serviços agendados para hoje
      const today = new Date().toISOString().split("T")[0]
      const { data: servicesData } = await supabase
        .from("services")
        .select("id, title, scheduled_date, scheduled_time, status, clients(name)")
        .eq("company_id", company.id)
        .eq("scheduled_date", today)
        .eq("status", "scheduled")
        .order("scheduled_time", { ascending: true })

      setServices(servicesData || [])

      // Buscar check-ins ativos
      const { data: checkInsData } = await supabase
        .from("check_ins")
        .select("*, services(title, clients(name))")
        .eq("company_id", company.id)
        .eq("status", "checked_in")
        .order("check_in_time", { ascending: false })

      setCheckIns(checkInsData || [])
    } catch (error) {
      console.error("Erro ao carregar dados:", error)
    } finally {
      setLoading(false)
    }
  }

  const getLocation = (): Promise<{ latitude: number; longitude: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocalização não suportada"))
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          })
        },
        (error) => {
          reject(error)
        }
      )
    })
  }

  const handleCheckIn = async () => {
    if (!selectedService || !companyId || !userId) return

    try {
      setLoading(true)
      const loc = await getLocation()
      setLocation(loc)

      const { error } = await supabase.from("check_ins").insert({
        company_id: companyId,
        service_id: selectedService,
        employee_id: userId,
        check_in_time: new Date().toISOString(),
        check_in_latitude: loc.latitude,
        check_in_longitude: loc.longitude,
        notes: notes || null,
        status: "checked_in",
      })

      if (error) throw error

      // Atualizar status do serviço
      await supabase
        .from("services")
        .update({ status: "in_progress" })
        .eq("id", selectedService)

      setNotes("")
      setSelectedService(null)
      await loadData()
    } catch (error) {
      console.error("Erro ao fazer check-in:", error)
      alert("Erro ao fazer check-in. Verifique as permissões de localização.")
    } finally {
      setLoading(false)
    }
  }

  const handleCheckOut = async (checkInId: string, serviceId: string) => {
    try {
      setLoading(true)
      const loc = await getLocation()

      const { error } = await supabase
        .from("check_ins")
        .update({
          check_out_time: new Date().toISOString(),
          check_out_latitude: loc.latitude,
          check_out_longitude: loc.longitude,
          status: "checked_out",
        })
        .eq("id", checkInId)

      if (error) throw error

      // Atualizar status do serviço
      await supabase
        .from("services")
        .update({ status: "completed" })
        .eq("id", serviceId)

      await loadData()
    } catch (error) {
      console.error("Erro ao fazer check-out:", error)
      alert("Erro ao fazer check-out. Verifique as permissões de localização.")
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (time: string) => {
    return time.substring(0, 5)
  }

  const formatDateTime = (datetime: string) => {
    const date = new Date(datetime)
    return date.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/dashboard")}
                className="gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Check-in / Check-out</h1>
                <p className="text-sm text-gray-600">Registre entrada e saída dos serviços</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Check-ins Ativos */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-bold text-gray-900">Check-ins Ativos</h2>
            </div>

            {checkIns.length === 0 ? (
              <Card className="p-8 text-center bg-white">
                <User className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">Nenhum check-in ativo no momento</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {checkIns.map((checkIn) => (
                  <Card key={checkIn.id} className="p-6 bg-white border-l-4 border-l-green-500">
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">
                          {checkIn.services.title}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Cliente: {checkIn.services.clients.name}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>Início: {formatDateTime(checkIn.check_in_time)}</span>
                      </div>

                      {checkIn.check_in_latitude && checkIn.check_in_longitude && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span>
                            GPS: {checkIn.check_in_latitude.toFixed(6)}, {checkIn.check_in_longitude.toFixed(6)}
                          </span>
                        </div>
                      )}

                      {checkIn.notes && (
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm text-gray-700">{checkIn.notes}</p>
                        </div>
                      )}

                      <Button
                        onClick={() => handleCheckOut(checkIn.id, checkIn.service_id)}
                        disabled={loading}
                        className="w-full bg-red-600 hover:bg-red-700 text-white"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Fazer Check-out
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Serviços Agendados */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-bold text-gray-900">Serviços de Hoje</h2>
            </div>

            {services.length === 0 ? (
              <Card className="p-8 text-center bg-white">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">Nenhum serviço agendado para hoje</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {services.map((service) => (
                  <Card
                    key={service.id}
                    className={`p-6 bg-white cursor-pointer transition-all ${
                      selectedService === service.id
                        ? "border-2 border-blue-600 shadow-lg"
                        : "border border-gray-200 hover:border-blue-300"
                    }`}
                    onClick={() => setSelectedService(service.id)}
                  >
                    <div className="space-y-3">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">{service.title}</h3>
                        <p className="text-sm text-gray-600">Cliente: {service.clients.name}</p>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>Horário: {formatTime(service.scheduled_time)}</span>
                      </div>

                      {selectedService === service.id && (
                        <div className="space-y-4 pt-4 border-t border-gray-200">
                          <div className="space-y-2">
                            <Label htmlFor="notes">Observações (opcional)</Label>
                            <Textarea
                              id="notes"
                              placeholder="Adicione observações sobre o check-in..."
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              rows={3}
                            />
                          </div>

                          <Button
                            onClick={handleCheckIn}
                            disabled={loading}
                            className="w-full bg-green-600 hover:bg-green-700 text-white"
                          >
                            <CheckCircle2 className="w-4 h-4 mr-2" />
                            Fazer Check-in
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
