"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Calendar,
  Users,
  LayoutDashboard,
  Heart,
  Settings,
  RefreshCw,
} from "lucide-react"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Eventos", href: "/eventos", icon: Calendar },
  { name: "Clientes", href: "/clientes", icon: Users },
  { name: "Rituais", href: "/rituais", icon: Heart },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
      <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6 pb-4">
        {/* Logo */}
        <div className="flex h-16 shrink-0 items-center gap-2">
          <div className="w-10 h-10 bg-amber-600 rounded-lg flex items-center justify-center">
            <Calendar className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold text-amber-900">AgendaBugu</span>
            <p className="text-xs text-gray-500">Mapa de Relacionamento</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex flex-1 flex-col">
          <ul role="list" className="flex flex-1 flex-col gap-y-7">
            <li>
              <ul role="list" className="-mx-2 space-y-1">
                {navigation.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
                  return (
                    <li key={item.name}>
                      <Link
                        href={item.href}
                        className={cn(
                          "group flex gap-x-3 rounded-md p-2 text-sm font-semibold leading-6",
                          isActive
                            ? "bg-amber-50 text-amber-700"
                            : "text-gray-700 hover:bg-gray-50 hover:text-amber-600"
                        )}
                      >
                        <item.icon
                          className={cn(
                            "h-6 w-6 shrink-0",
                            isActive
                              ? "text-amber-600"
                              : "text-gray-400 group-hover:text-amber-600"
                          )}
                        />
                        {item.name}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </li>

            {/* Sync button */}
            <li className="mt-auto">
              <Link
                href="/configuracoes"
                className="group -mx-2 flex gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 text-gray-700 hover:bg-gray-50 hover:text-amber-600"
              >
                <Settings className="h-6 w-6 shrink-0 text-gray-400 group-hover:text-amber-600" />
                Configurações
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </aside>
  )
}
