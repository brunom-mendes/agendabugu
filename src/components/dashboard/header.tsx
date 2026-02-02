"use client"

import { useState } from "react"
import { signOut } from "@/lib/actions/auth"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { RefreshCw, LogOut, Menu, X } from "lucide-react"
import { SyncButton } from "./sync-button"

interface HeaderProps {
  user: {
    id: string
    email: string
    name: string | null
    avatar_url: string | null
  } | null
}

export function Header({ user }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || "U"

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
      {/* Mobile menu button */}
      <button
        type="button"
        className="-m-2.5 p-2.5 text-gray-700 lg:hidden"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        <span className="sr-only">Abrir menu</span>
        {mobileMenuOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <Menu className="h-6 w-6" />
        )}
      </button>

      {/* Separator */}
      <div className="h-6 w-px bg-gray-200 lg:hidden" />

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        <div className="flex flex-1 items-center">
          {/* Search could go here */}
        </div>

        <div className="flex items-center gap-x-4 lg:gap-x-6">
          {/* Sync button */}
          <SyncButton />

          {/* Separator */}
          <div className="hidden lg:block lg:h-6 lg:w-px lg:bg-gray-200" />

          {/* Profile dropdown */}
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              {user?.avatar_url && <AvatarImage src={user.avatar_url} alt={user.name || ""} />}
              <AvatarFallback className="bg-amber-100 text-amber-700 text-sm">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="hidden lg:block">
              <p className="text-sm font-semibold text-gray-900">{user?.name || user?.email}</p>
            </div>
            <form action={signOut}>
              <Button variant="ghost" size="icon" type="submit" title="Sair">
                <LogOut className="h-5 w-5 text-gray-500" />
              </Button>
            </form>
          </div>
        </div>
      </div>
    </header>
  )
}
