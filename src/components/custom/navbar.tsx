"use client"

import { Shield, Menu, X, Bell, User, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

interface NavbarProps {
  companyName?: string
  onMenuClick?: () => void
  showMobileMenu?: boolean
}

export function Navbar({ companyName, onMenuClick, showMobileMenu }: NavbarProps) {
  const [showNotifications, setShowNotifications] = useState(false)

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between">
          {/* Logo e Nome */}
          <div className="flex items-center gap-3">
            {/* Mobile Menu Button */}
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {showMobileMenu ? (
                <X className="w-6 h-6 text-gray-700" />
              ) : (
                <Menu className="w-6 h-6 text-gray-700" />
              )}
            </button>

            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="font-bold text-gray-900 text-lg">Station Clean</h1>
                {companyName && (
                  <p className="text-xs text-gray-500">{companyName}</p>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Notifications */}
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                className="relative"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <Bell className="w-5 h-5 text-gray-600" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </Button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 p-4 z-50">
                  <h3 className="font-semibold text-gray-900 mb-3">Notificações</h3>
                  <div className="space-y-3">
                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                      <p className="text-sm font-medium text-gray-900">Novo serviço agendado</p>
                      <p className="text-xs text-gray-600 mt-1">Cliente: Maria Silva - Hoje às 14h</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                      <p className="text-sm font-medium text-gray-900">Pagamento recebido</p>
                      <p className="text-xs text-gray-600 mt-1">R$ 250,00 - João Santos</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Settings */}
            <Button variant="ghost" size="sm">
              <Settings className="w-5 h-5 text-gray-600" />
            </Button>

            {/* User Profile */}
            <Button variant="ghost" size="sm" className="gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <span className="hidden md:inline text-sm font-medium text-gray-700">Perfil</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}
