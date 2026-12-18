import { NextResponse } from 'next/server'

const IMENA_KUK_SESSII = [
  'authjs.session-token',
  '__Secure-authjs.session-token',
  'next-auth.session-token',
  '__Secure-next-auth.session-token',
]

export function proxy(request) {
  const estSessiya = IMENA_KUK_SESSII.some((imya) =>
    request.cookies.has(imya),
  )

  if (estSessiya) {
    return NextResponse.next()
  }

  const adresVhoda = new URL('/vhod', request.url)
  adresVhoda.searchParams.set(
    'callbackUrl',
    request.nextUrl.pathname + request.nextUrl.search,
  )

  return NextResponse.redirect(adresVhoda)
}

export const config = {
  matcher: [
    '/korziny/dobavit',
    '/korziny/dobavit/:path*',
    '/korziny/:id/izmenit',
    '/korziny/:id/izmenit/:path*',
  ],
}
