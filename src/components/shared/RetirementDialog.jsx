import {useState} from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'

/**
 * Asked when a result is saved with an unfinished score: only a retirement explains it. As in the ITF rules, the
 * player who retires loses and the score stays as played, followed by "ret.". `onConfirm(side)` gets the side
 * (1 or 2) of the player who retired; cancelling goes back to the score.
 */
export default function RetirementDialog({ players, score, onConfirm, onCancel }) {
  const [retired, setRetired] = useState(null)

  return (
    <AlertDialog open onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent className="max-w-md" data-testid="retirement-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>Placar incompleto: houve desistência?</AlertDialogTitle>
          <AlertDialogDescription>
            O placar <b className="tabular-nums">{score}</b> não fecha a partida. Se um jogador abandonou o jogo, diga quem:
            o outro vence e o placar fica registrado como jogado, com “ret.”.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium leading-none mb-2">Quem desistiu?</legend>
          {players.map((name, index) => (
            <label key={index} className="flex min-h-[44px] items-center gap-2 rounded-xl border border-border px-3 text-sm">
              <input type="radio" name="retired-player" checked={retired === index + 1} onChange={() => setRetired(index + 1)}
                     data-testid={`retirement-player-${index + 1}`} />
              <span>{name}</span>
            </label>
          ))}
        </fieldset>
        {retired && (
          <p className="text-sm text-stone-700" data-testid="retirement-winner">Vencedor: <strong>{players[2 - retired]}</strong></p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel data-testid="retirement-cancel">Não, corrigir placar</AlertDialogCancel>
          <AlertDialogAction disabled={!retired} onClick={() => onConfirm(retired)} data-testid="retirement-confirm"
                             className="disabled:pointer-events-none disabled:opacity-50">
            Confirmar desistência
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
