import {useCallback, useState} from 'react'
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card'
import {Button} from '@/components/ui/button'
import {useToast} from '@/contexts/ToastContext'
import ScoreGrid from './ScoreGrid'
import RetirementDialog from './RetirementDialog'
import {emptyGrid, needsSuperTiebreak, readScore, scoreFromGrid} from '@/utils/scoreGrid'

const MatchResultForm = ({ match, onSubmit, onCancel }) => {
  const [grid, setGrid] = useState(emptyGrid)
  const [askRetirement, setAskRetirement] = useState(false)
  const { toast } = useToast()
  const players = [match.player1_name, match.player2_name]

  const changeScore = useCallback((key, index, value) => {
    setGrid((current) => ({ ...current, [key]: current[key].map((cell, i) => (i === index ? value : cell)) }))
  }, [])

  const submit = (winner, retired = false) => onSubmit({
    score: retired ? `${scoreFromGrid(grid)} ret.` : scoreFromGrid(grid),
    winner_id: winner === 1 ? match.player1_id : match.player2_id,
    winner_name: players[winner - 1],
  })

  const handleSubmit = () => {
    const result = readScore(grid)
    if (result.status === 'empty') {
      toast({ title: 'Preencha o placar', variant: 'destructive' })
    } else if (result.status === 'invalid') {
      toast({ title: result.message, variant: 'destructive' })
    } else if (result.status === 'unfinished') {
      setAskRetirement(true)
    } else {
      submit(result.winner)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registrar Resultado</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ScoreGrid
          players={players}
          grid={grid}
          onChange={changeScore}
          stbEnabled={needsSuperTiebreak(grid)}
        />

        <div className="flex gap-2">
          <Button onClick={handleSubmit}>Salvar</Button>
          <Button variant="outline" onClick={onCancel}>Cancelar</Button>
        </div>

        {askRetirement && (
          <RetirementDialog
            players={players}
            score={scoreFromGrid(grid)}
            onConfirm={(retiredSide) => submit(3 - retiredSide, true)}
            onCancel={() => setAskRetirement(false)}
          />
        )}
      </CardContent>
    </Card>
  )
}

export default MatchResultForm
