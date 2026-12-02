// Score grid: one row per player, one column per set. Shared by the ranking and the tournament result forms.

// When a set is over, given the winner's and the loser's games (the super tiebreak depends on its points, see setEnds)
const regularSetEnds = (hi, lo) => (hi === 6 && lo <= 4) || (hi === 7 && (lo === 5 || lo === 6))

export const SCORE_COLUMNS = {
  best_of_3_super_tb: [
    { key: 'set1', label: '1º Set', max: 7, ends: regularSetEnds },
    { key: 'set2', label: '2º Set', max: 7, ends: regularSetEnds },
    { key: 'stb', label: 'STB', max: 99 },
  ],
  pro_set_8: [{ key: 'set1', label: 'Set', max: 9, ends: (hi, lo) => (hi === 8 && lo <= 6) || (hi === 9 && lo === 8) }],
  single_set_6: [{ key: 'set1', label: 'Set', max: 7, ends: regularSetEnds }],
}

const KEYS = ['set1', 'set2', 'stb']

export const emptyGrid = () => ({ set1: ['', ''], set2: ['', ''], stb: ['', ''] })

export const isFilled = (pair) => pair[0] !== '' && pair[1] !== ''

const games = (pair) => [parseInt(pair[0], 10) || 0, parseInt(pair[1], 10) || 0]

const setEnds = (column, pair, stbPoints = 10) => {
  const [first, second] = games(pair)
  const hi = Math.max(first, second), lo = Math.min(first, second)
  return column.key === 'stb' ? hi >= stbPoints && hi - lo >= 2 : column.ends(hi, lo)
}

/** '6-4, 3-6, 10-8' (optionally ending in 'ret.') -> grid. */
export const gridFromScore = (score) => {
  const grid = emptyGrid()
  String(score || '').replace(/\s*ret\.$/, '').split(',').map((part) => part.trim()).filter(Boolean).slice(0, KEYS.length)
    .forEach((part, index) => {
      const [first = '', second = ''] = part.split('-').map((value) => value.trim())
      grid[KEYS[index]] = [first, second]
    })
  return grid
}

/** Grid -> '6-4, 3-6, 10-8': only the sets of the format that have both numbers. */
export const scoreFromGrid = (grid, columns = SCORE_COLUMNS.best_of_3_super_tb) =>
  columns.filter((column) => isFilled(grid[column.key]))
    .map((column) => games(grid[column.key]).join('-'))
    .join(', ')

/** Sets won by each side. A set counts when both numbers are filled and the games differ (the super tiebreak counts as a set). */
export const setsWon = (grid, columns = SCORE_COLUMNS.best_of_3_super_tb) => {
  const won = [0, 0]
  for (const column of columns) {
    if (!isFilled(grid[column.key])) continue
    const [first, second] = games(grid[column.key])
    if (first > second) won[0] += 1
    else if (second > first) won[1] += 1
  }
  return won
}

/** The super tiebreak is only played when the two regular sets are over and split 1-1. */
export const needsSuperTiebreak = (grid) => {
  const regular = SCORE_COLUMNS.best_of_3_super_tb.slice(0, 2)
  if (!regular.every((column) => isFilled(grid[column.key]) && setEnds(column, grid[column.key]))) return false
  const [first, second] = setsWon(grid, regular)
  return first === 1 && second === 1
}

/**
 * Reads the grid as a match result:
 * - { status: 'empty' }: nothing typed
 * - { status: 'invalid', message }: a score that cannot happen
 * - { status: 'decided', winner: 1 | 2 }: a finished match
 * - { status: 'unfinished' }: the match stopped before the end (finished sets, then at most one unfinished set).
 *   Only a retirement explains it (ITF: score as played, followed by "ret.").
 */
export const readScore = (grid, columns = SCORE_COLUMNS.best_of_3_super_tb, stbPoints = 10) => {
  const invalid = (message) => ({ status: 'invalid', message })
  const typed = columns.filter((column) => grid[column.key].some((cell) => cell !== ''))
  if (typed.length === 0) return { status: 'empty' }
  const half = typed.find((column) => !isFilled(grid[column.key]))
  if (half) return invalid(`Preencha o ${half.label} dos dois jogadores`)
  if (typed.some((column, index) => column !== columns[index])) return invalid('Preencha os sets em ordem, sem pular nenhum')

  const won = [0, 0]
  const needed = columns.length === 1 ? 1 : 2
  for (const [index, column] of typed.entries()) {
    if (Math.max(...won) >= needed) return invalid(`${column.label} informado, mas a partida já tinha vencedor`)
    const [first, second] = games(grid[column.key])
    if (first === 0 && second === 0) return invalid(`${column.label} não pode ser 0-0 (deixe em branco se não começou)`)
    if (!setEnds(column, grid[column.key], stbPoints)) {
      if (Math.max(first, second) >= column.max) return invalid(`${column.label} inválido: ${first}-${second}`)
      if (index < typed.length - 1) return invalid(`Só o último set pode ficar incompleto: ${column.label} ${first}-${second}`)
      return { status: 'unfinished' }
    }
    won[first > second ? 0 : 1] += 1
  }
  return Math.max(...won) >= needed ? { status: 'decided', winner: won[0] > won[1] ? 1 : 2 } : { status: 'unfinished' }
}

/** 1 or 2 once the score decides the match (one set in one-set formats, two sets in best of 3), otherwise null. */
export const winnerSide = (grid, columns = SCORE_COLUMNS.best_of_3_super_tb, stbPoints = 10) => {
  const result = readScore(grid, columns, stbPoints)
  return result.status === 'decided' ? result.winner : null
}
