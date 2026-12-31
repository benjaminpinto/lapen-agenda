import {useState} from 'react'
import {useLocation} from 'react-router-dom'
import {useAuth} from '@/contexts/AuthContext'
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from '@/components/ui/dialog'
import {Button} from '@/components/ui/button'
import {isGmail} from '@/lib/quadralivre'

const APP_URL = 'https://app.quadralivre.club'

/** Tells approved members, the ones whose accounts were taken to QuadraLivre, how to get in there.
 * Closing it lasts until the app is opened again. */
export default function QuadraLivreNotice() {
  const { user, canBookCourts } = useAuth()
  const { pathname } = useLocation()
  const [closedFor, setClosedFor] = useState(null)

  // The live board is left on a screen for everyone to see.
  const open = !!canBookCourts && closedFor !== user.id && !pathname.endsWith('/ao-vivo')
  if (!open) return null

  const gmail = isGmail(user.email)
  const close = () => setClosedFor(user.id)

  return (
    <Dialog open onOpenChange={close}>
      <DialogContent
        className="w-full max-w-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quadralivre-title"
        data-testid="quadralivre-notice"
      >
        <DialogHeader>
          <DialogTitle id="quadralivre-title" className="!leading-tight">O LAPEN agora está no QuadraLivre</DialogTitle>
          <DialogDescription>
            Reserve por lá: aqui ficou só para consulta. Suas reservas, jogos e ranking já estão lá, e você já tem conta.
          </DialogDescription>
        </DialogHeader>

        <p className="text-sm">Seu e-mail cadastrado:</p>
        <p className="mb-4 font-semibold break-all" data-testid="quadralivre-email">{user.email}</p>

        {gmail ? (
          <>
            <p className="text-sm mb-3">
              Toque em <strong>Continuar com o Google</strong> e escolha a conta desse e-mail. Não precisa criar senha.
            </p>
            <img
              src="/quadralivre-google.jpg"
              alt="Tela de entrada do QuadraLivre com o botão Continuar com o Google em destaque"
              width="560"
              height="610"
              className="mx-auto h-auto w-full max-w-[240px] rounded-xl border"
            />
          </>
        ) : (
          <ol className="list-decimal space-y-1 pl-5 text-sm">
            <li>Abra o QuadraLivre em <strong>Esqueci a senha</strong>, pelo botão abaixo.</li>
            <li>Digite o e-mail acima.</li>
            <li>Abra o link que chegar no seu e-mail e crie sua senha.</li>
          </ol>
        )}

        <div className="mt-5 flex flex-col gap-2">
          <a
            href={`${APP_URL}${gmail ? '/entrar' : '/esqueci-a-senha'}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            data-testid="quadralivre-open"
          >
            {gmail ? 'Abrir o QuadraLivre' : 'Criar minha senha'}
          </a>
          <Button variant="ghost" className="min-h-11" onClick={close} data-testid="quadralivre-close">
            Agora não
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
