import 'server-only'

import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { okruzhenie } from '@/lib/okruzhenie'
import {
  naitiPolzovatelyaPoEmail,
  proveritParol,
} from '@/lib/polzovateli'
import { shemaVhoda } from '@/lib/shemy'

export const { handlers, signIn, signOut, auth } = NextAuth({
  secret: okruzhenie.AUTH_SECRET,
  trustHost: true,
  session: {
    strategy: 'jwt',
    maxAge: 60 * 60 * 8,
  },
  pages: {
    signIn: '/vhod',
  },
  providers: [
    Credentials({
      name: 'Email и пароль',
      credentials: {
        login: { label: 'Email', type: 'email' },
        parol: { label: 'Пароль', type: 'password' },
      },
      authorize: async (credentials) => {
        const proverka = shemaVhoda.safeParse(credentials)

        if (!proverka.success) {
          return null
        }

        const polzovatel = naitiPolzovatelyaPoEmail(proverka.data.login)

        if (!polzovatel) {
          return null
        }

        const parolVeren = await proveritParol(
          polzovatel,
          proverka.data.parol,
        )

        if (!parolVeren) {
          return null
        }

        return {
          id: polzovatel.id,
          name: polzovatel.name,
          email: polzovatel.email,
          role: polzovatel.role,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role
      }

      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id
        session.user.role = token.role
      }

      return session
    },
  },
})
