export function createFollowService({ roster, notifications, capacity }) {
  return {
    follow(rabbit, follower) {
      const { followers, waitlist } = roster.get(rabbit)
      if (followers.has(follower)) return 'following'
      if (waitlist.has(follower)) return 'waiting'

      if (followers.size >= capacity) {
        waitlist.add(follower)
        return 'waiting'
      }

      followers.add(follower)
      notifications.enqueue({ type: 'follow-accepted', rabbit, follower })
      return 'following'
    },

    unfollow(rabbit, follower) {
      const { followers, waitlist } = roster.get(rabbit)
      waitlist.delete(follower)
      if (!followers.delete(follower)) return

      const next = waitlist.values().next()
      if (next.done) return

      waitlist.delete(next.value)
      followers.add(next.value)
      notifications.enqueue({ type: 'follow-promoted', rabbit, follower: next.value })
    },
  }
}
