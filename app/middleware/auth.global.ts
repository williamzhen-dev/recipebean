const isProtectedRoute = createRouteMatcher(['/dashboard(.*)'])
const isAuthRoute = createRouteMatcher(['/login', '/forgot-password', '/sign-up(.*)', '/sso-callback'])

// Only the first client navigation may wait for `isLoaded`. It is also false
// while `signOut()` awaits its own redirect, and that redirect runs this
// middleware, so waiting then would deadlock.
//
// Module scope is safe: the handler returns before this is read on the server.
let clerkHasLoaded = false

export default defineNuxtRouteMiddleware(async (to) => {
  // Clerk never loads during the prerender of `/`, so `until(isLoaded)` would
  // block. Every other route is `ssr: false`.
  if (import.meta.server)
    return

  const { isSignedIn, isLoaded } = useAuth()

  if (!clerkHasLoaded) {
    if (!isLoaded.value)
      await until(isLoaded).toBe(true)

    clerkHasLoaded = true
  }

  // Clerk's own redirect, from `signOut()` or `setActive()`. Clerk blanks the
  // session until the navigation resolves, so a post-OAuth redirect to
  // /dashboard looks signed out here and must not be bounced to /login.
  if (!isLoaded.value)
    return

  if (isProtectedRoute(to) && !isSignedIn.value) {
    return navigateTo(`/login?r=${encodeURIComponent(to.fullPath)}`)
  }

  if (isAuthRoute(to) && isSignedIn.value) {
    return navigateTo('/dashboard')
  }
})
