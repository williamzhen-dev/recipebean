<script setup lang="ts">
definePageMeta({ layout: false })

const clerk = useClerk()
const route = useRoute()

/** Clerk may return an absolute URL; a same-origin one becomes a path, so it routes inside the SPA. */
function resolveTarget(url: string) {
  const resolved = new URL(url, window.location.origin)

  return resolved.origin === window.location.origin
    ? { to: `${resolved.pathname}${resolved.search}${resolved.hash}`, external: false }
    : { to: resolved.href, external: true }
}

onMounted(async () => {
  try {
    await until(() => clerk.value).toBeTruthy()

    // /login forwards its `?r=` here.
    const afterAuth = safeRedirectPath(route.query.r)

    // Clerk does the final redirect itself, so the hook below sees only
    // intermediate steps (a first factor, a sign-up that needs more details).
    // Navigate after `handleRedirectCallback` resolves, never from inside it.
    let target = afterAuth

    await clerk.value!.handleRedirectCallback(
      {
        signInForceRedirectUrl: afterAuth,
        signUpForceRedirectUrl: afterAuth,
      },
      async (to) => {
        target = to
      },
    )

    const { to, external } = resolveTarget(target)

    if (to !== route.fullPath)
      await navigateTo(to, { external })
  }
  catch (e: any) {
    await navigateTo(`/login?error=${encodeURIComponent(e?.message ?? 'sso_failed')}`)
  }
})
</script>

<template>
  <div class="flex flex-col items-center justify-center h-screen">
    <h1 class="font-serif font-medium text-4xl -tracking-[0.015em] leading-[1.1]">
      Signing you <span class="text-primary italic">in</span>…
    </h1>
    <p class="text-muted-foreground">
      Hang tight — we're finishing up your sign in.
    </p>

    <div class="flex justify-center py-4">
      <div class="h-8 w-8 rounded-full border-2 border-border border-t-primary animate-spin" />
    </div>
  </div>
</template>
