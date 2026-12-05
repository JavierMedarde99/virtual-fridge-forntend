import { Check, Copy, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  useCreateInvite,
  useJoinHousehold,
  useMembers,
} from '@/features/households/queries';

export function SettingsPage() {
  const { data, isLoading, error } = useMembers();
  const createInvite = useCreateInvite();
  const joinHousehold = useJoinHousehold();

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [invite, setInvite] = useState<{ token: string; expiresAt: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const [joinToken, setJoinToken] = useState('');
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);

  async function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setInviteError(null);
    setCopied(false);

    if (!inviteEmail.trim()) {
      setInviteError('Escribe el email de la persona a invitar');
      return;
    }

    try {
      const response = await createInvite.mutateAsync(inviteEmail.trim());
      setInvite(response);
      setInviteEmail('');
    } catch {
      setInviteError('No se pudo generar la invitación. Inténtalo de nuevo.');
    }
  }

  async function handleJoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setJoinError(null);
    setJoined(false);

    if (!joinToken.trim()) {
      setJoinError('Escribe el token de invitación');
      return;
    }

    try {
      await joinHousehold.mutateAsync(joinToken.trim());
      setJoinToken('');
      setJoined(true);
    } catch {
      setJoinError('No se pudo unir al hogar. Revisa el token e inténtalo de nuevo.');
    }
  }

  async function copyToken() {
    if (!invite) return;
    try {
      await navigator.clipboard.writeText(invite.token);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  if (isLoading) {
    return (
      <p role="status" className="py-8 text-center text-sm text-neutral-600">
        Cargando ajustes…
      </p>
    );
  }

  if (error) {
    return (
      <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
        No se pudieron cargar los ajustes. Recarga la página para intentarlo de nuevo.
      </p>
    );
  }

  const members = data?.members ?? [];

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-bold text-neutral-900">Ajustes del hogar</h1>

      <section aria-labelledby="settings-members">
        <h2 id="settings-members" className="mb-2 text-base font-semibold text-neutral-900">
          Miembros
        </h2>
        <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
          {members.map((member) => (
            <li key={member.userId} className="flex items-center justify-between gap-3 px-3 py-2.5">
              <span className="truncate text-sm text-neutral-900">{member.email}</span>
              <Badge
                className={
                  member.role === 'owner'
                    ? 'bg-green-100 text-green-900'
                    : 'bg-neutral-100 text-neutral-700'
                }
              >
                {member.role === 'owner' ? 'Propietario' : 'Miembro'}
              </Badge>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="settings-invite">
        <h2 id="settings-invite" className="mb-2 text-base font-semibold text-neutral-900">
          Invitar a alguien
        </h2>
        <form onSubmit={handleInvite} className="space-y-3" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="invite-email">Email del invitado</Label>
            <Input
              id="invite-email"
              type="email"
              value={inviteEmail}
              onChange={(event) => setInviteEmail(event.target.value)}
              placeholder="persona@example.com"
            />
          </div>

          {inviteError ? (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
              {inviteError}
            </p>
          ) : null}

          <Button type="submit" disabled={createInvite.isPending}>
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {createInvite.isPending ? 'Generando…' : 'Generar invitación'}
          </Button>
        </form>

        {invite ? (
          <div className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3">
            <p className="text-sm text-green-900">
              Comparte este token con la persona invitada:
            </p>
            <div className="mt-2 flex items-center gap-2">
              <code className="min-w-0 flex-1 break-all rounded bg-white px-2 py-1 text-sm text-neutral-900">
                {invite.token}
              </code>
              <Button type="button" variant="outline" size="sm" onClick={copyToken}>
                {copied ? (
                  <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                Copiar token
              </Button>
            </div>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="settings-join">
        <h2 id="settings-join" className="mb-2 text-base font-semibold text-neutral-900">
          Unirme a otro hogar
        </h2>
        <form onSubmit={handleJoin} className="space-y-3" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="join-token">Token de invitación</Label>
            <Input
              id="join-token"
              value={joinToken}
              onChange={(event) => setJoinToken(event.target.value)}
              placeholder="Pega aquí el token"
            />
          </div>

          {joinError ? (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
              {joinError}
            </p>
          ) : null}

          {joined ? (
            <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-900">
              Te has unido al hogar
            </p>
          ) : null}

          <Button type="submit" disabled={joinHousehold.isPending}>
            {joinHousehold.isPending ? 'Uniéndome…' : 'Unirme al hogar'}
          </Button>
        </form>
      </section>
    </div>
  );
}
