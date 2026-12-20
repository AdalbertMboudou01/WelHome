"use client"

import { useState } from "react"
import { CheckCircle2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { isSessionExpired, updateProfile, type UserProfile } from "@/lib/api"

type Props = {
  /** Profil déjà chargé : sans lui, le formulaire ne doit pas être affiché. */
  profile: UserProfile
  onSessionExpired: () => void
}

type Status = { kind: "idle" | "saving" | "saved" } | { kind: "failed"; message: string }

/** Longueur maximale acceptée par auth-service. */
const MAX_LENGTH = 100

export function ProfileForm({ profile, onSessionExpired }: Props) {
  const [firstName, setFirstName] = useState(profile.firstName ?? "")
  const [lastName, setLastName] = useState(profile.lastName ?? "")
  const [status, setStatus] = useState<Status>({ kind: "idle" })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus({ kind: "saving" })
    try {
      const saved = await updateProfile({ firstName, lastName })
      setFirstName(saved.firstName ?? "")
      setLastName(saved.lastName ?? "")
      setStatus({ kind: "saved" })
    } catch (error) {
      if (isSessionExpired(error)) {
        onSessionExpired()
        return
      }
      setStatus({
        kind: "failed",
        message: "Vos modifications n’ont pas été enregistrées. Vérifiez votre connexion, puis réessayez.",
      })
    }
  }

  const saving = status.kind === "saving"

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="firstName">Prénom</FieldLabel>
          <Input
            id="firstName"
            type="text"
            autoComplete="given-name"
            maxLength={MAX_LENGTH}
            value={firstName}
            onChange={(e) => {
              setFirstName(e.target.value)
              setStatus({ kind: "idle" })
            }}
            disabled={saving}
            placeholder="Optionnel"
            className="h-12"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="lastName">Nom</FieldLabel>
          <Input
            id="lastName"
            type="text"
            autoComplete="family-name"
            maxLength={MAX_LENGTH}
            value={lastName}
            onChange={(e) => {
              setLastName(e.target.value)
              setStatus({ kind: "idle" })
            }}
            disabled={saving}
            placeholder="Optionnel"
            className="h-12"
          />
        </Field>
      </FieldGroup>

      {status.kind === "failed" && (
        <p
          role="alert"
          className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {status.message}
        </p>
      )}
      <p role="status" className="flex items-center gap-2 text-sm text-foreground empty:hidden">
        {status.kind === "saved" && (
          <>
            <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden />
            Profil enregistré.
          </>
        )}
      </p>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving} className="h-12 w-full sm:w-auto">
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Enregistrement…
            </>
          ) : (
            "Enregistrer"
          )}
        </Button>
      </div>
    </form>
  )
}
