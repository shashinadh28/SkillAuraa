import NextAuth, { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase/config'

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        try {
          // Sign in with Firebase Auth
          const userCredential = await signInWithEmailAndPassword(
            auth,
            credentials.email,
            credentials.password
          )
          
          const user = userCredential.user
          
          // Get user data from Firestore
          const userDoc = await getDoc(doc(db, 'users', user.uid))
          const userData = userDoc.data()
          
          if (!userData) {
            return null
          }
          
          return {
            id: user.uid,
            email: user.email,
            name: userData.name || user.displayName,
            role: userData.role || 'student',
            image: userData.profileImage || user.photoURL
          }
        } catch (error) {
          console.error('Authentication error:', error)
          return null
        }
      }
    })
  ],
  session: {
    strategy: 'jwt'
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google') {
        try {
          // Check if user exists in Firestore
          const userDoc = await getDoc(doc(db, 'users', user.id))
          
          if (!userDoc.exists()) {
            // Create new user record for Google sign-up
            await setDoc(doc(db, 'users', user.id), {
              name: user.name,
              email: user.email,
              role: 'student', // Default role
              status: 'active',
              profilePhoto: user.image,
              avatar: user.image,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
              registrationSource: 'google',
              emailVerified: true, // Google accounts are pre-verified
              // Mark as needing profile completion
              profileCompleted: false
            })
          }
          return true
        } catch (error) {
          console.error('Error creating Google user:', error)
          return false
        }
      }
      return true
    },
    async jwt({ token, user, account }) {
      if (account?.provider === 'google' && user) {
        // For Google users, get data from Firestore
        const userDoc = await getDoc(doc(db, 'users', user.id))
        const userData = userDoc.data()
        
        token.role = userData?.role || 'student'
        token.profileCompleted = userData?.profileCompleted ?? false
      } else if (user) {
        // For credentials users, also check Firestore for profileCompleted status
        const userDoc = await getDoc(doc(db, 'users', user.id))
        const userData = userDoc.data()
        
        token.role = user.role
        token.profileCompleted = userData?.profileCompleted ?? false
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub as string
        session.user.role = token.role as string
        // Add profileCompleted to session for client-side checks
        session.user.profileCompleted = token.profileCompleted as boolean
      }
      return session
    },
    async redirect({ url, baseUrl }) {
      // If user is signing in, redirect to their respective dashboard
      if (url === baseUrl || url.startsWith(baseUrl + '/auth/')) {
        // Get user session to determine role
        // Since we can't access session here, we'll redirect to a generic dashboard
        // and let the middleware handle role-based routing
        return `${baseUrl}/dashboard`
      }
      // Allow relative callback URLs
      if (url.startsWith('/')) return `${baseUrl}${url}`
      // Allow callback URLs on the same origin
      if (new URL(url).origin === baseUrl) return url
      return baseUrl
    }
  },
  pages: {
    signIn: '/auth/signin',
    signUp: '/auth/signup'
  },
  secret: process.env.NEXTAUTH_SECRET
}

export default NextAuth(authOptions)