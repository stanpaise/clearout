import { Subscription, DuplicateMatch } from './types'

export function detectDuplicates(
  newSubscription: {
    name: string
    cost: number
  },
  existingSubscriptions: Subscription[]
): DuplicateMatch[] {
  const matches: DuplicateMatch[] = []
  const newNameLower = newSubscription.name.toLowerCase().trim()
  const newCost = newSubscription.cost

  for (const existing of existingSubscriptions) {
    if (existing.status === 'cancelled') continue

    const existingNameLower = existing.name.toLowerCase().trim()
    const costDiff = Math.abs(existing.cost - newCost)
    const costTolerance = existing.cost * 0.1

    let matchScore = 0
    let reason = ''

    if (existingNameLower === newNameLower) {
      matchScore = 1.0
      reason = 'Exact name match'
    } else if (existingNameLower.includes(newNameLower) || newNameLower.includes(existingNameLower)) {
      matchScore = 0.8
      reason = 'Name contains match'
    } else if (fuzzyMatch(newNameLower, existingNameLower)) {
      matchScore = 0.6
      reason = 'Similar name (fuzzy match)'
    }

    if (matchScore > 0 && costDiff <= costTolerance) {
      matchScore = Math.min(matchScore + 0.2, 1.0)
      reason += ' and similar cost'

      matches.push({
        existingId: existing.id,
        existingName: existing.name,
        matchScore,
        reason,
      })
    }
  }

  return matches.sort((a, b) => b.matchScore - a.matchScore)
}

function fuzzyMatch(str1: string, str2: string): boolean {
  const distance = levenshteinDistance(str1, str2)
  const maxLength = Math.max(str1.length, str2.length)
  const similarity = 1 - distance / maxLength
  return similarity > 0.7
}

function levenshteinDistance(str1: string, str2: string): number {
  const m = str1.length
  const n = str2.length
  const dp: number[][] = Array(m + 1)
    .fill(null)
    .map(() => Array(n + 1).fill(0))

  for (let i = 0; i <= m; i++) dp[i][0] = i
  for (let j = 0; j <= n; j++) dp[0][j] = j

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (str1[i - 1] === str2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1]
      } else {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + 1
        )
      }
    }
  }

  return dp[m][n]
}
