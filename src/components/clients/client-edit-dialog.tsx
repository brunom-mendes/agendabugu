"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { Edit, X, Trash2 } from "lucide-react"
import { updateClient, deleteClient } from "@/lib/actions/clients"
import type { Client, RelationshipStage } from "@/types"

const stageOptions = [
  { value: "new", label: "Novo" },
  { value: "active", label: "Ativo" },
  { value: "nurturing", label: "Em Nutrição" },
  { value: "dormant", label: "Dormindo" },
  { value: "vip", label: "VIP" },
]

interface ClientEditDialogProps {
  client: Client
}

export function ClientEditDialog({ client }: ClientEditDialogProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string || undefined,
      phone: formData.get("phone") as string || undefined,
      notes: formData.get("notes") as string || undefined,
      relationship_stage: formData.get("relationship_stage") as RelationshipStage,
    }

    try {
      await updateClient(client.id, data)
      setOpen(false)
      router.refresh()
    } catch (err) {
      setError("Erro ao atualizar cliente. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm("Tem certeza que deseja excluir este cliente? Esta ação não pode ser desfeita.")) {
      return
    }

    setDeleting(true)
    try {
      await deleteClient(client.id)
      router.push("/clientes")
    } catch (err) {
      setError("Erro ao excluir cliente.")
      setDeleting(false)
    }
  }

  if (!open) {
    return (
      <Button variant="outline" onClick={() => setOpen(true)} className="gap-2">
        <Edit className="h-4 w-4" />
        Editar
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
          <h2 className="text-xl font-semibold">Editar Cliente</h2>
          <button
            onClick={() => setOpen(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Nome *</Label>
            <Input
              id="name"
              name="name"
              required
              defaultValue={client.name}
              placeholder="Nome do cliente"
            />
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={client.email || ""}
              placeholder="email@exemplo.com"
            />
          </div>

          <div>
            <Label htmlFor="phone">Telefone</Label>
            <Input
              id="phone"
              name="phone"
              defaultValue={client.phone || ""}
              placeholder="(11) 99999-9999"
            />
          </div>

          <div>
            <Label htmlFor="relationship_stage">Estágio do Relacionamento</Label>
            <Select
              name="relationship_stage"
              options={stageOptions}
              defaultValue={client.relationship_stage}
            />
          </div>

          <div>
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              name="notes"
              defaultValue={client.notes || ""}
              placeholder="Informações importantes sobre o cliente..."
              rows={3}
            />
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              {deleting ? "Excluindo..." : "Excluir"}
            </Button>
            <div className="flex-1" />
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
