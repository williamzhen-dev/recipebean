/** Rate-limits a "Resend code" button. `remaining` is in seconds; 0 means ready. */
export function useResendCooldown(seconds = 30) {
  const remaining = ref(0)
  let timer: ReturnType<typeof setInterval> | null = null

  function stop() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  function start() {
    stop()
    remaining.value = seconds
    timer = setInterval(() => {
      remaining.value -= 1
      if (remaining.value <= 0)
        stop()
    }, 1000)
  }

  onBeforeUnmount(stop)

  return { remaining, start }
}
