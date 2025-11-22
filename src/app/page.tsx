"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, CheckCircle2, Users, Calendar, CreditCard, ShoppingBag, MessageSquare, BarChart3, MapPin, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { signUp, signIn } from "@/lib/supabase"

type Screen = "onboarding" | "login" | "signup" | "plans"

export default function StationClean() {
  const router = useRouter()
  const [currentScreen, setCurrentScreen] = useState<Screen>("onboarding")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [companyName, setCompanyName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const { data, error: signUpError } = await signUp(email, password, companyName)
      
      if (signUpError) {
        setError(signUpError.message)
        setLoading(false)
      } else {
        // Redirecionar para dashboard
        router.push("/dashboard")
      }
    } catch (err) {
      setError("Erro ao criar conta. Tente novamente.")
      setLoading(false)
    }
  }

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const { data, error: signInError } = await signIn(email, password)
      
      if (signInError) {
        setError(signInError.message)
        setLoading(false)
      } else {
        // Redirecionar para dashboard
        router.push("/dashboard")
      }
    } catch (err) {
      setError("Erro ao fazer login. Tente novamente.")
      setLoading(false)
    }
  }

  // Onboarding Screen
  if (currentScreen === "onboarding") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex flex-col">
        {/* Header */}
        <header className="p-4 sm:p-6">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">Station Clean</span>
          </div>
        </header>

        {/* Hero Section */}
        <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pb-20">
          <div className="max-w-2xl mx-auto text-center space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                Gerencie sua empresa de limpeza em um só lugar
              </h1>
              <p className="text-lg sm:text-xl text-gray-600 max-w-xl mx-auto">
                Clientes, equipes, agendamentos, pagamentos e muito mais. Tudo integrado e profissional.
              </p>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-12">
              {[
                { icon: Users, label: "CRM Completo" },
                { icon: Calendar, label: "Agenda Inteligente" },
                { icon: MapPin, label: "Check-in GPS" },
                { icon: CreditCard, label: "Pagamentos" },
                { icon: ShoppingBag, label: "Loja Integrada" },
                { icon: BarChart3, label: "Relatórios" },
              ].map((feature, idx) => (
                <Card key={idx} className="p-4 bg-white/80 backdrop-blur-sm border-gray-200 hover:shadow-lg transition-all duration-300">
                  <feature.icon className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">{feature.label}</p>
                </Card>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
              <Button 
                size="lg" 
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all"
                onClick={() => setCurrentScreen("signup")}
              >
                Começar Agora
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-2 border-gray-300 px-8 py-6 text-lg rounded-xl hover:bg-white transition-all"
                onClick={() => setCurrentScreen("login")}
              >
                Já tenho conta
              </Button>
            </div>

            {/* Trust Badge */}
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mt-8">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span>Teste grátis por 14 dias • Sem cartão de crédito</span>
            </div>
          </div>
        </main>
      </div>
    )
  }

  // Login Screen
  if (currentScreen === "login") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex flex-col">
        <header className="p-4 sm:p-6">
          <button 
            onClick={() => setCurrentScreen("onboarding")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowRight className="w-5 h-5 rotate-180" />
            <span>Voltar</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 sm:px-6">
          <Card className="w-full max-w-md p-8 bg-white shadow-xl">
            <form onSubmit={handleSignIn} className="space-y-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mx-auto">
                  <Shield className="w-7 h-7 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Bem-vindo de volta</h2>
                <p className="text-gray-600">Entre na sua conta Station Clean</p>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email"
                    type="email" 
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <Input 
                    id="password"
                    type="password" 
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12"
                    required
                  />
                </div>

                <button type="button" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                  Esqueceu a senha?
                </button>
              </div>

              <Button 
                type="submit"
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
                disabled={loading}
              >
                {loading ? "Entrando..." : "Entrar"}
              </Button>

              <p className="text-center text-sm text-gray-600">
                Não tem conta?{" "}
                <button 
                  type="button"
                  onClick={() => setCurrentScreen("signup")}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Criar conta
                </button>
              </p>
            </form>
          </Card>
        </main>
      </div>
    )
  }

  // Signup Screen
  if (currentScreen === "signup") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex flex-col">
        <header className="p-4 sm:p-6">
          <button 
            onClick={() => setCurrentScreen("onboarding")}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowRight className="w-5 h-5 rotate-180" />
            <span>Voltar</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
          <Card className="w-full max-w-md p-8 bg-white shadow-xl">
            <form onSubmit={handleSignUp} className="space-y-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mx-auto">
                  <Shield className="w-7 h-7 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Criar conta</h2>
                <p className="text-gray-600">Comece seu teste grátis de 14 dias</p>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="company">Nome da Empresa</Label>
                  <Input 
                    id="company"
                    type="text" 
                    placeholder="Limpeza Premium Ltda"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="h-12"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input 
                    id="signup-email"
                    type="email" 
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-password">Senha</Label>
                  <Input 
                    id="signup-password"
                    type="password" 
                    placeholder="Mínimo 8 caracteres"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12"
                    required
                    minLength={8}
                  />
                </div>
              </div>

              <Button 
                type="submit"
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
                disabled={loading}
              >
                {loading ? "Criando conta..." : "Criar Conta"}
              </Button>

              <p className="text-center text-sm text-gray-600">
                Já tem conta?{" "}
                <button 
                  type="button"
                  onClick={() => setCurrentScreen("login")}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Fazer login
                </button>
              </p>

              <p className="text-xs text-center text-gray-500">
                Ao criar uma conta, você concorda com nossos{" "}
                <a href="#" className="text-blue-600 hover:underline">Termos de Serviço</a>
                {" "}e{" "}
                <a href="#" className="text-blue-600 hover:underline">Política de Privacidade</a>
              </p>
            </form>
          </Card>
        </main>
      </div>
    )
  }

  return null
}
