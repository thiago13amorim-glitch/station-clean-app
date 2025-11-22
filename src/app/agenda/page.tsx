"use client"

import { useState } from "react"
import { Calendar, Clock, Users, DollarSign, Plus, Edit, Trash2, Copy, Bell, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

type Recorrencia = "unico" | "semanal" | "quinzenal" | "mensal"

interface Agendamento {
  id: string
  servico: string
  cliente: string
  equipe: string
  data: string
  horario: string
  duracao: number
  preco: number
  recorrencia: Recorrencia
  status: "agendado" | "concluido" | "cancelado"
  notificacoes: boolean
}

// Função para formatar data de forma consistente
const formatarData = (dataISO: string): string => {
  const [ano, mes, dia] = dataISO.split('-')
  return `${dia}/${mes}/${ano}`
}

export default function AgendaPage() {
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([
    {
      id: "1",
      servico: "Limpeza Residencial Completa",
      cliente: "Maria Silva",
      equipe: "Equipe A",
      data: "2024-01-20",
      horario: "09:00",
      duracao: 180,
      preco: 250,
      recorrencia: "semanal",
      status: "agendado",
      notificacoes: true
    },
    {
      id: "2",
      servico: "Limpeza de Escritório",
      cliente: "Tech Solutions Ltda",
      equipe: "Equipe B",
      data: "2024-01-21",
      horario: "14:00",
      duracao: 120,
      preco: 180,
      recorrencia: "quinzenal",
      status: "agendado",
      notificacoes: true
    }
  ])

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<Partial<Agendamento>>({
    servico: "",
    cliente: "",
    equipe: "",
    data: "",
    horario: "",
    duracao: 60,
    preco: 0,
    recorrencia: "unico",
    status: "agendado",
    notificacoes: true
  })

  const equipes = ["Equipe A", "Equipe B", "Equipe C", "Equipe D"]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (editingId) {
      // Editar agendamento existente
      setAgendamentos(agendamentos.map(ag => 
        ag.id === editingId ? { ...ag, ...formData } as Agendamento : ag
      ))
    } else {
      // Criar novo agendamento
      const novoAgendamento: Agendamento = {
        id: Date.now().toString(),
        ...formData as Omit<Agendamento, "id">
      }
      setAgendamentos([...agendamentos, novoAgendamento])
      
      // Simular notificação push
      if (formData.notificacoes) {
        setTimeout(() => {
          alert(`🔔 Notificação: Agendamento criado para ${formData.cliente} em ${formatarData(formData.data || '')} às ${formData.horario}`)
        }, 500)
      }
    }

    // Resetar formulário
    setFormData({
      servico: "",
      cliente: "",
      equipe: "",
      data: "",
      horario: "",
      duracao: 60,
      preco: 0,
      recorrencia: "unico",
      status: "agendado",
      notificacoes: true
    })
    setEditingId(null)
    setDialogOpen(false)
  }

  const handleEdit = (agendamento: Agendamento) => {
    setFormData(agendamento)
    setEditingId(agendamento.id)
    setDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm("Tem certeza que deseja cancelar este agendamento?")) {
      setAgendamentos(agendamentos.map(ag => 
        ag.id === id ? { ...ag, status: "cancelado" as const } : ag
      ))
    }
  }

  const handleDuplicate = (agendamento: Agendamento) => {
    const duplicado: Agendamento = {
      ...agendamento,
      id: Date.now().toString(),
      status: "agendado"
    }
    setAgendamentos([...agendamentos, duplicado])
    alert("✅ Agendamento duplicado com sucesso!")
  }

  const handleReagendar = (agendamento: Agendamento) => {
    setFormData(agendamento)
    setEditingId(agendamento.id)
    setDialogOpen(true)
  }

  const getRecorrenciaLabel = (recorrencia: Recorrencia) => {
    const labels = {
      unico: "Único",
      semanal: "Semanal",
      quinzenal: "Quinzenal",
      mensal: "Mensal"
    }
    return labels[recorrencia]
  }

  const getStatusColor = (status: string) => {
    const colors = {
      agendado: "bg-blue-100 text-blue-700",
      concluido: "bg-green-100 text-green-700",
      cancelado: "bg-red-100 text-red-700"
    }
    return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-700"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <Calendar className="w-6 h-6 text-blue-600" />
                <h1 className="text-2xl font-bold text-gray-900">Agenda de Serviços</h1>
              </div>
            </div>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Novo Agendamento
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingId ? "Editar Agendamento" : "Novo Agendamento"}
                  </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="servico">Serviço *</Label>
                      <Input
                        id="servico"
                        value={formData.servico}
                        onChange={(e) => setFormData({ ...formData, servico: e.target.value })}
                        placeholder="Ex: Limpeza Residencial Completa"
                        required
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="cliente">Cliente *</Label>
                      <Input
                        id="cliente"
                        value={formData.cliente}
                        onChange={(e) => setFormData({ ...formData, cliente: e.target.value })}
                        placeholder="Nome do cliente"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="equipe">Equipe *</Label>
                      <Select
                        value={formData.equipe}
                        onValueChange={(value) => setFormData({ ...formData, equipe: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a equipe" />
                        </SelectTrigger>
                        <SelectContent>
                          {equipes.map((equipe) => (
                            <SelectItem key={equipe} value={equipe}>
                              {equipe}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="recorrencia">Recorrência *</Label>
                      <Select
                        value={formData.recorrencia}
                        onValueChange={(value) => setFormData({ ...formData, recorrencia: value as Recorrencia })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="unico">Único</SelectItem>
                          <SelectItem value="semanal">Semanal</SelectItem>
                          <SelectItem value="quinzenal">Quinzenal</SelectItem>
                          <SelectItem value="mensal">Mensal</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="data">Data *</Label>
                      <Input
                        id="data"
                        type="date"
                        value={formData.data}
                        onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="horario">Horário *</Label>
                      <Input
                        id="horario"
                        type="time"
                        value={formData.horario}
                        onChange={(e) => setFormData({ ...formData, horario: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="duracao">Duração (minutos) *</Label>
                      <Input
                        id="duracao"
                        type="number"
                        value={formData.duracao}
                        onChange={(e) => setFormData({ ...formData, duracao: parseInt(e.target.value) })}
                        min="15"
                        step="15"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="preco">Preço (R$) *</Label>
                      <Input
                        id="preco"
                        type="number"
                        value={formData.preco}
                        onChange={(e) => setFormData({ ...formData, preco: parseFloat(e.target.value) })}
                        min="0"
                        step="0.01"
                        required
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="notificacoes"
                          checked={formData.notificacoes}
                          onChange={(e) => setFormData({ ...formData, notificacoes: e.target.checked })}
                          className="w-4 h-4 text-blue-600 rounded"
                        />
                        <Label htmlFor="notificacoes" className="cursor-pointer">
                          Ativar notificações push automáticas
                        </Label>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setDialogOpen(false)
                        setEditingId(null)
                        setFormData({
                          servico: "",
                          cliente: "",
                          equipe: "",
                          data: "",
                          horario: "",
                          duracao: 60,
                          preco: 0,
                          recorrencia: "unico",
                          status: "agendado",
                          notificacoes: true
                        })
                      }}
                    >
                      Cancelar
                    </Button>
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                      {editingId ? "Salvar Alterações" : "Criar Agendamento"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Agendamentos Ativos</p>
                <p className="text-3xl font-bold text-gray-900">
                  {agendamentos.filter(a => a.status === "agendado").length}
                </p>
              </div>
              <Calendar className="w-10 h-10 text-blue-600" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Receita Prevista</p>
                <p className="text-3xl font-bold text-gray-900">
                  R$ {agendamentos.filter(a => a.status === "agendado").reduce((acc, a) => acc + a.preco, 0).toFixed(2)}
                </p>
              </div>
              <DollarSign className="w-10 h-10 text-green-600" />
            </div>
          </Card>

          <Card className="p-6 bg-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Recorrentes</p>
                <p className="text-3xl font-bold text-gray-900">
                  {agendamentos.filter(a => a.recorrencia !== "unico").length}
                </p>
              </div>
              <Bell className="w-10 h-10 text-purple-600" />
            </div>
          </Card>
        </div>

        {/* Lista de Agendamentos */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-900">Próximos Agendamentos</h2>
          
          {agendamentos.length === 0 ? (
            <Card className="p-12 bg-white text-center">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Nenhum agendamento ainda
              </h3>
              <p className="text-gray-600 mb-6">
                Comece criando seu primeiro agendamento de serviço
              </p>
              <Button
                onClick={() => setDialogOpen(true)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Criar Primeiro Agendamento
              </Button>
            </Card>
          ) : (
            <div className="grid gap-4">
              {agendamentos
                .sort((a, b) => new Date(a.data + " " + a.horario).getTime() - new Date(b.data + " " + b.horario).getTime())
                .map((agendamento) => (
                  <Card key={agendamento.id} className="p-6 bg-white hover:shadow-lg transition-shadow">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900">
                              {agendamento.servico}
                            </h3>
                            <p className="text-gray-600">{agendamento.cliente}</p>
                          </div>
                          <Badge className={getStatusColor(agendamento.status)}>
                            {agendamento.status.charAt(0).toUpperCase() + agendamento.status.slice(1)}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                          <div className="flex items-center gap-2 text-gray-600">
                            <Users className="w-4 h-4" />
                            <span>{agendamento.equipe}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Calendar className="w-4 h-4" />
                            <span suppressHydrationWarning>{formatarData(agendamento.data)}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Clock className="w-4 h-4" />
                            <span>{agendamento.horario} ({agendamento.duracao}min)</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <DollarSign className="w-4 h-4" />
                            <span>R$ {agendamento.preco.toFixed(2)}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <Badge variant="outline" className="text-xs">
                            {getRecorrenciaLabel(agendamento.recorrencia)}
                          </Badge>
                          {agendamento.notificacoes && (
                            <Badge variant="outline" className="text-xs flex items-center gap-1">
                              <Bell className="w-3 h-3" />
                              Notificações Ativas
                            </Badge>
                          )}
                        </div>
                      </div>

                      {agendamento.status === "agendado" && (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleReagendar(agendamento)}
                            className="flex items-center gap-2"
                          >
                            <Edit className="w-4 h-4" />
                            Reagendar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDuplicate(agendamento)}
                            className="flex items-center gap-2"
                          >
                            <Copy className="w-4 h-4" />
                            Duplicar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDelete(agendamento.id)}
                            className="flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                            Cancelar
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
