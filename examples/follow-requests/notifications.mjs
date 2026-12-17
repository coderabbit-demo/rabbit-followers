export function createNotifications(deliver) {
  const pending = []

  return {
    enqueue(event) {
      pending.push(event)
    },
    flush() {
      while (pending.length > 0) {
        deliver(pending[0])
        pending.shift()
      }
    },
  }
}
