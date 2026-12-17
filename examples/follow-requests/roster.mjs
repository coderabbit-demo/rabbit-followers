export function createRoster() {
  const rabbits = new Map()

  return {
    get(rabbit) {
      if (!rabbits.has(rabbit)) {
        rabbits.set(rabbit, { followers: new Set(), waitlist: new Set() })
      }
      return rabbits.get(rabbit)
    },
  }
}
