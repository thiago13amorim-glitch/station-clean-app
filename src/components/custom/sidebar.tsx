"use client"

import { 
  BarChart3, 
  Users, 
  Calendar, 
  CreditCard, 
  ShoppingBag, 
  MessageSquare, 
  MapPin,
  FileText,
  Settings,
  LogOut
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface SidebarProps {
  isOpen?: boolean
  onClose?: () => void
}

export function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const menuItems = [
    { icon: BarChart3, label: "Dashboard", active: true },
    { icon: Users, label: "Clientes", active: false },
    { icon: Calendar, label: "Agenda", active: false },
    { icon: MapPin, label: "Check-in/out", active: false },
    { icon: CreditCard, label: "Pagamentos", active: false },
    { icon: ShoppingBag, label: "Loja", active: false },
    { icon: MessageSquare, label: "Chat", active: false },
    { icon: FileText, label: "Relatórios", active: false },
  ]

  return (
    <>
      {/* Overlay para mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:sticky top-0 left-0 h-screen bg-white border-r border-gray-200 z-50
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          w-64 flex flex-col
        `}
      >
        {/* Menu Items */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item, idx) => (
            <Button
              key={idx}
              variant={item.active ? "default" : "ghost"}
              className={`
                w-full justify-start gap-3 h-11
                ${item.active 
                  ? 'bg-blue-600 text-white hover:bg-blue-700' 
                  : 'text-gray-700 hover:bg-gray-100'
                }
              `}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Button>
          ))}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-gray-200 space-y-2">
          <Button variant="ghost" className="w-full justify-start gap-3 text-gray-700">
            <Settings className="w-5 h-5" />
            <span>Configurações</span>
          </Button>
          <Button variant="ghost" className="w-full justify-start gap-3 text-red-600 hover:bg-red-50">
            <LogOut className="w-5 h-5" />
            <span>Sair</span>
          </Button>
        </div>
      </aside>
    </>
  )
}
