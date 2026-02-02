"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { X, Link2, Search, Plus } from "lucide-react"
import { linkEventToClient } from "@/lib/actions/events"
import { searchClients, createClient } from "@/lib/actions/clients"
import type { Client } from "@/types"

interface EventLinkClientDialogProps {
  eventId: string
}

export function EventLinkClientDialog({ eventId }: EventLinkClientDialogProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)
  const router = useRouter()

  useEffect(() => {
    if (search.length >= 2) {
      const timer = setTimeout(async () => {
        const results = await searchClients(search)
        setClients(results)
      }, 300)
      return () => clearTimeout(timer)
    } else {
      setClients([])
    }
  }, [search])

  const handleSelectClient = async (clientId: string) => {
    setLoading(true)
    try {
      await linkEventToClient(eventId, clientId)
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Erro ao vincular cliente:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAndLink = async () => {
    if (!search.trim()) return
    
    setCreating(true)
    try {
      const newClient = await createClient({ name: search.trim() })
      await linkEventToClient(eventId, newClient.id)
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Erro ao criar cliente:", error)
    } finally {
      setCreating(false)
    }
  }

  if (!open) {
    return (
      <Button variant="outline" onClick={() => setOpen(true)} className="gap-2">
        <Link2 className="h-4 w-4" />
        Vincular Cliente
      </Button>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50"
        onClick={() => setOpen(false)}
      />

      {/* Dialog */}
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Vincular Cliente</h2>
          <button
            onClick={() => setOpen(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar cliente por nome..."
              className="pl-10"
              autoFocus
            />
          </div>

          {/* Results */}
          {clients.length > 0 ? (
            <div className="max-h-60 overflow-y-auto border rounded-lg divide-y">
              {clients.map((client) => (
                <button
                  key={client.id}
                  onClick={() => handleSelectClient(client.id)}
                  disabled={loading}
                  className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors text-left"
                >
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-lg font-bold text-green-700">
                      {client.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{client.name}</p>
                    <p className="text-sm text-gray-500">
                      {client.email || client.phone || "Sem contato"}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : search.length >= 2 ? (
            <div className="text-center py-6">
              <p className="text-gray-500 mb-3">Nenhum cliente encontrado</p>
              <Button
                onClick={handleCreateAndLink}
                disabled={creating}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                {creating ? "Criando..." : `Criar "${search}" e vincular`}
              </Button>
            </div>
          ) : (
            <p className="text-center text-gray-500 py-6">
              Digite pelo menos 2 caracteres para buscar
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
