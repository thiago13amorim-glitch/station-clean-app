"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { 
  MessageSquare, 
  Send, 
  Image as ImageIcon, 
  Mic, 
  Paperclip, 
  Search, 
  Plus, 
  Users, 
  MoreVertical,
  ArrowLeft,
  Smile,
  Check,
  CheckCheck,
  Circle
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { supabase, getSession } from "@/lib/supabase"

type Conversation = {
  id: string
  name: string
  type: string
  lastMessage?: string
  lastMessageTime?: string
  unreadCount: number
  avatar?: string
}

type Message = {
  id: string
  sender_id: string
  sender_name: string
  message_type: string
  content: string
  file_url?: string
  created_at: string
  is_own: boolean
}

type Employee = {
  id: string
  name: string
  role: string
  status: string
}

export default function ChatPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [companyId, setCompanyId] = useState<string>("")
  
  // Estados do chat
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [employees, setEmployees] = useState<Employee[]>([])
  const [showNewChatModal, setShowNewChatModal] = useState(false)
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>([])
  const [newGroupName, setNewGroupName] = useState("")
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    checkUser()
  }, [])

  useEffect(() => {
    if (companyId) {
      loadConversations()
      loadEmployees()
    }
  }, [companyId])

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id)
      // Configurar realtime para novas mensagens
      const channel = supabase
        .channel(`conversation-${selectedConversation.id}`)
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'chat_messages',
            filter: `conversation_id=eq.${selectedConversation.id}`
          },
          (payload) => {
            const newMsg = payload.new as any
            setMessages(prev => [...prev, {
              id: newMsg.id,
              sender_id: newMsg.sender_id,
              sender_name: newMsg.sender_name,
              message_type: newMsg.message_type,
              content: newMsg.content,
              file_url: newMsg.file_url,
              created_at: newMsg.created_at,
              is_own: newMsg.sender_id === user?.id
            }])
          }
        )
        .subscribe()

      return () => {
        supabase.removeChannel(channel)
      }
    }
  }, [selectedConversation, user])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const checkUser = async () => {
    try {
      const session = await getSession()
      if (!session || !session.user) {
        router.push("/")
      } else {
        setUser(session.user)
        
        // Buscar company_id
        const { data: companyData } = await supabase
          .from("companies")
          .select("id")
          .eq("user_id", session.user.id)
          .single()
        
        if (companyData) {
          setCompanyId(companyData.id)
        }
      }
    } catch (error) {
      console.error('Erro ao verificar usuário:', error)
      router.push("/")
    } finally {
      setLoading(false)
    }
  }

  const loadConversations = async () => {
    try {
      const { data, error } = await supabase
        .from("chat_conversations")
        .select(`
          id,
          name,
          type,
          created_at
        `)
        .eq("company_id", companyId)
        .order("created_at", { ascending: false })

      if (!error && data) {
        const conversationsWithMessages = await Promise.all(
          data.map(async (conv) => {
            // Buscar última mensagem
            const { data: lastMsg } = await supabase
              .from("chat_messages")
              .select("content, created_at")
              .eq("conversation_id", conv.id)
              .order("created_at", { ascending: false })
              .limit(1)
              .single()

            return {
              id: conv.id,
              name: conv.name,
              type: conv.type,
              lastMessage: lastMsg?.content || "Sem mensagens",
              lastMessageTime: lastMsg?.created_at ? formatTime(lastMsg.created_at) : "",
              unreadCount: 0
            }
          })
        )
        
        setConversations(conversationsWithMessages)
      }
    } catch (error) {
      console.error("Erro ao carregar conversas:", error)
    }
  }

  const loadMessages = async (conversationId: string) => {
    try {
      const { data, error } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true })

      if (!error && data) {
        const formattedMessages = data.map((msg) => ({
          id: msg.id,
          sender_id: msg.sender_id,
          sender_name: msg.sender_name,
          message_type: msg.message_type,
          content: msg.content,
          file_url: msg.file_url,
          created_at: msg.created_at,
          is_own: msg.sender_id === user?.id
        }))
        
        setMessages(formattedMessages)
      }
    } catch (error) {
      console.error("Erro ao carregar mensagens:", error)
    }
  }

  const loadEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from("employees")
        .select("id, name, role, status")
        .eq("company_id", companyId)
        .eq("status", "active")

      if (!error && data) {
        setEmployees(data)
      }
    } catch (error) {
      console.error("Erro ao carregar funcionários:", error)
    }
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return

    try {
      const { error } = await supabase
        .from("chat_messages")
        .insert({
          conversation_id: selectedConversation.id,
          sender_id: user.id,
          sender_name: user.user_metadata?.full_name || user.email,
          message_type: "text",
          content: newMessage.trim()
        })

      if (!error) {
        setNewMessage("")
      }
    } catch (error) {
      console.error("Erro ao enviar mensagem:", error)
    }
  }

  const handleCreateConversation = async () => {
    if (!newGroupName.trim() || selectedEmployees.length === 0) return

    try {
      // Criar conversa
      const { data: convData, error: convError } = await supabase
        .from("chat_conversations")
        .insert({
          company_id: companyId,
          name: newGroupName,
          type: selectedEmployees.length === 1 ? "direct" : "group",
          created_by: user.id
        })
        .select()
        .single()

      if (!convError && convData) {
        // Adicionar participantes
        const participants = [
          {
            conversation_id: convData.id,
            user_id: user.id,
            employee_id: null,
            role: "admin"
          },
          ...selectedEmployees.map(empId => ({
            conversation_id: convData.id,
            user_id: user.id, // Temporário - idealmente seria o user_id do funcionário
            employee_id: empId,
            role: "member"
          }))
        ]

        await supabase.from("chat_participants").insert(participants)

        // Recarregar conversas
        await loadConversations()
        
        // Limpar modal
        setShowNewChatModal(false)
        setNewGroupName("")
        setSelectedEmployees([])
      }
    } catch (error) {
      console.error("Erro ao criar conversa:", error)
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !selectedConversation) return

    // Aqui você implementaria o upload para o Supabase Storage
    // Por enquanto, vamos apenas simular
    console.log("Upload de arquivo:", file.name)
  }

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))

    if (hours < 24) {
      return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
    } else {
      return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
    }
  }

  const toggleEmployeeSelection = (employeeId: string) => {
    setSelectedEmployees(prev => 
      prev.includes(employeeId) 
        ? prev.filter(id => id !== employeeId)
        : [...prev, employeeId]
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando chat...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/dashboard")}
          className="sm:hidden"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-3 flex-1">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-gray-900">Chat Interno</h1>
            <p className="text-xs text-gray-500">Comunicação da equipe</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => router.push("/dashboard")}
          className="hidden sm:flex"
        >
          Voltar
        </Button>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar - Lista de Conversas */}
        <div className={`w-full sm:w-80 bg-white border-r border-gray-200 flex flex-col ${selectedConversation ? 'hidden sm:flex' : 'flex'}`}>
          {/* Search */}
          <div className="p-4 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar conversas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* New Chat Button */}
          <div className="p-4 border-b border-gray-200">
            <Button
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              onClick={() => setShowNewChatModal(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Nova Conversa
            </Button>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="p-8 text-center">
                <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">Nenhuma conversa ainda</p>
                <p className="text-gray-400 text-xs mt-1">Crie uma nova conversa para começar</p>
              </div>
            ) : (
              conversations
                .filter(conv => conv.name.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv)}
                    className={`w-full p-4 flex items-center gap-3 hover:bg-gray-50 transition-colors border-b border-gray-100 ${
                      selectedConversation?.id === conv.id ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-semibold">
                        {conv.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-semibold text-gray-900 truncate">{conv.name}</p>
                        {conv.lastMessageTime && (
                          <span className="text-xs text-gray-500">{conv.lastMessageTime}</span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 truncate">{conv.lastMessage}</p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                        <span className="text-xs text-white font-bold">{conv.unreadCount}</span>
                      </div>
                    )}
                  </button>
                ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`flex-1 flex flex-col ${selectedConversation ? 'flex' : 'hidden sm:flex'}`}>
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedConversation(null)}
                    className="sm:hidden"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </Button>
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold">
                      {selectedConversation.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{selectedConversation.name}</p>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Circle className="w-2 h-2 fill-green-500 text-green-500" />
                      <span>Online</span>
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="w-5 h-5" />
                </Button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center">
                      <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">Nenhuma mensagem ainda</p>
                      <p className="text-gray-400 text-sm mt-1">Envie a primeira mensagem!</p>
                    </div>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.is_own ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[70%] ${msg.is_own ? 'order-2' : 'order-1'}`}>
                        {!msg.is_own && (
                          <p className="text-xs text-gray-500 mb-1 px-3">{msg.sender_name}</p>
                        )}
                        <div
                          className={`rounded-2xl px-4 py-2 ${
                            msg.is_own
                              ? 'bg-blue-600 text-white'
                              : 'bg-white text-gray-900 border border-gray-200'
                          }`}
                        >
                          {msg.message_type === 'text' && (
                            <p className="text-sm">{msg.content}</p>
                          )}
                          {msg.message_type === 'image' && msg.file_url && (
                            <div>
                              <img
                                src={msg.file_url}
                                alt="Imagem"
                                className="rounded-lg max-w-full"
                              />
                              {msg.content && <p className="text-sm mt-2">{msg.content}</p>}
                            </div>
                          )}
                          {msg.message_type === 'audio' && msg.file_url && (
                            <div className="flex items-center gap-2">
                              <Mic className="w-4 h-4" />
                              <audio controls src={msg.file_url} className="max-w-full" />
                            </div>
                          )}
                        </div>
                        <div className={`flex items-center gap-1 mt-1 px-3 ${msg.is_own ? 'justify-end' : 'justify-start'}`}>
                          <span className="text-xs text-gray-500">
                            {formatTime(msg.created_at)}
                          </span>
                          {msg.is_own && (
                            <CheckCheck className="w-4 h-4 text-blue-600" />
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="bg-white border-t border-gray-200 p-4">
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                    accept="image/*,audio/*"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Paperclip className="w-5 h-5 text-gray-600" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <ImageIcon className="w-5 h-5 text-gray-600" />
                  </Button>
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      placeholder="Digite uma mensagem..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute right-1 top-1/2 -translate-y-1/2"
                    >
                      <Smile className="w-5 h-5 text-gray-600" />
                    </Button>
                  </div>
                  <Button
                    className="bg-blue-600 hover:bg-blue-700 text-white rounded-full w-10 h-10 p-0"
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim()}
                  >
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <div className="text-center">
                <MessageSquare className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Selecione uma conversa
                </h3>
                <p className="text-gray-500">
                  Escolha uma conversa da lista ou crie uma nova
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal - Nova Conversa */}
      {showNewChatModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md bg-white p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Nova Conversa</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome da Conversa
                </label>
                <input
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="Ex: Equipe de Limpeza"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Selecionar Participantes
                </label>
                <div className="max-h-48 overflow-y-auto border border-gray-300 rounded-lg">
                  {employees.map((emp) => (
                    <button
                      key={emp.id}
                      onClick={() => toggleEmployeeSelection(emp.id)}
                      className={`w-full p-3 flex items-center gap-3 hover:bg-gray-50 transition-colors border-b border-gray-100 ${
                        selectedEmployees.includes(emp.id) ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                        selectedEmployees.includes(emp.id) 
                          ? 'bg-blue-600 border-blue-600' 
                          : 'border-gray-300'
                      }`}>
                        {selectedEmployees.includes(emp.id) && (
                          <Check className="w-3 h-3 text-white" />
                        )}
                      </div>
                      <div className="flex-1 text-left">
                        <p className="font-medium text-gray-900">{emp.name}</p>
                        <p className="text-xs text-gray-500">{emp.role}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setShowNewChatModal(false)
                    setNewGroupName("")
                    setSelectedEmployees([])
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={handleCreateConversation}
                  disabled={!newGroupName.trim() || selectedEmployees.length === 0}
                >
                  Criar
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
