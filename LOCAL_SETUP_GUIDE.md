# E-Learning Platform - Local Setup Guide

This comprehensive guide will help you set up the E-Learning platform on your local machine.

## Prerequisites

Before starting, ensure you have the following installed:

- **Node.js** (version 18 or higher) - [Download here](https://nodejs.org/)
- **npm** or **yarn** package manager
- **Git** - [Download here](https://git-scm.com/)
- A **Firebase** account - [Create here](https://firebase.google.com/)
- A **Google Cloud Console** account - [Access here](https://console.cloud.google.com/)
- A **Bunny.net** account (for video streaming) - [Create here](https://bunny.net/)

## Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd E-Learning
```

## Step 2: Install Dependencies

```bash
npm install
# or
yarn install
```

## Step 3: Environment Configuration

### 3.1 Copy Environment Template

```bash
cp env.template .env.local
```

### 3.2 Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable **Authentication** and **Firestore Database**
4. In Authentication, enable **Email/Password** and **Google** sign-in methods
5. Go to Project Settings > General > Your apps
6. Add a web app and copy the configuration
7. Update your `.env.local` with Firebase config:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef123456
```

8. For Firebase Admin SDK:
   - Go to Project Settings > Service Accounts
   - Generate a new private key
   - Download the JSON file
   - Extract the values and add to `.env.local`:

```env
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@your_project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour_private_key\n-----END PRIVATE KEY-----\n"
```

### 3.3 Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select your Firebase project
3. Enable the **Google+ API**
4. Go to **Credentials** > **Create Credentials** > **OAuth 2.0 Client IDs**
5. Set **Application type** to "Web application"
6. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://yourdomain.com/api/auth/callback/google` (for production)
7. Copy the Client ID and Client Secret to `.env.local`:

```env
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### 3.4 NextAuth Configuration

```env
NEXTAUTH_SECRET=your_random_secret_key_here
NEXTAUTH_URL=http://localhost:3000
```

Generate a secure secret:
```bash
openssl rand -base64 32
```

### 3.5 Bunny.net Video Streaming Setup

1. Create an account at [Bunny.net](https://bunny.net/)
2. Go to **Stream** > **Video Libraries**
3. Create a new **Stream Video Library** (not regular storage)
4. Copy the Library ID and Access Key:

```env
BUNNY_STREAM_ACCESS_KEY=your_stream_access_key
BUNNY_STREAM_LIBRARY_ID=your_library_id
NEXT_PUBLIC_BUNNY_STREAM_LIBRARY_ID=your_library_id
```

## Step 4: Database Setup

### 4.1 Firestore Security Rules

In Firebase Console > Firestore Database > Rules, update with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Courses are readable by authenticated users
    match /courses/{courseId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        (resource.data.tutorId == request.auth.uid || 
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    }
    
    // Enrollments
    match /enrollments/{enrollmentId} {
      allow read, write: if request.auth != null && 
        (resource.data.studentId == request.auth.uid || 
         resource.data.tutorId == request.auth.uid ||
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    }
  }
}
```

### 4.2 Initial Data Setup

Create an admin user in Firestore:

1. Go to Firestore Database > Data
2. Create a collection called `users`
3. Add a document with the following structure:

```json
{
  "email": "admin@example.com",
  "name": "Admin User",
  "role": "admin",
  "profileCompleted": true,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

## Step 5: Run the Application

### 5.1 Development Mode

```bash
npm run dev
# or
yarn dev
```

The application will be available at `http://localhost:3000`

### 5.2 Build for Production

```bash
npm run build
npm start
# or
yarn build
yarn start
```

## Step 6: Testing the Setup

### 6.1 Test Authentication

1. Visit `http://localhost:3000`
2. Try signing up with email/password
3. Try signing in with Google
4. Verify profile completion flow for Google users

### 6.2 Test Admin Features

1. Sign in as admin user
2. Access admin dashboard at `/dashboard/admin`
3. Test user management features

### 6.3 Test Course Features

1. Create a tutor account
2. Create a test course
3. Upload a video (test Bunny.net integration)
4. Test course enrollment as a student

## Troubleshooting

### Common Issues

1. **Firebase Connection Issues**
   - Verify all Firebase config values are correct
   - Check Firebase project settings
   - Ensure Firestore and Authentication are enabled

2. **Google OAuth Not Working**
   - Verify Google Client ID and Secret
   - Check authorized redirect URIs
   - Ensure Google+ API is enabled

3. **Video Upload Issues**
   - Verify Bunny.net credentials
   - Check if Stream Video Library is created (not regular storage)
   - Ensure file size limits are respected

4. **NextAuth Issues**
   - Verify NEXTAUTH_SECRET is set
   - Check NEXTAUTH_URL matches your domain
   - Clear browser cookies and try again

### Environment Variables Checklist

Ensure all these variables are set in `.env.local`:

- [ ] `NEXT_PUBLIC_FIREBASE_API_KEY`
- [ ] `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- [ ] `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- [ ] `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- [ ] `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- [ ] `NEXT_PUBLIC_FIREBASE_APP_ID`
- [ ] `FIREBASE_PROJECT_ID`
- [ ] `FIREBASE_CLIENT_EMAIL`
- [ ] `FIREBASE_PRIVATE_KEY`
- [ ] `NEXTAUTH_SECRET`
- [ ] `NEXTAUTH_URL`
- [ ] `GOOGLE_CLIENT_ID`
- [ ] `GOOGLE_CLIENT_SECRET`
- [ ] `BUNNY_STREAM_ACCESS_KEY`
- [ ] `BUNNY_STREAM_LIBRARY_ID`
- [ ] `NEXT_PUBLIC_BUNNY_STREAM_LIBRARY_ID`

## Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Firebase Documentation](https://firebase.google.com/docs)
- [NextAuth.js Documentation](https://next-auth.js.org/)
- [Bunny.net Stream Documentation](https://docs.bunny.net/docs/stream)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## Support

If you encounter any issues during setup, please:

1. Check the troubleshooting section above
2. Verify all environment variables are correctly set
3. Check the browser console for error messages
4. Review the server logs in your terminal

For additional help, please refer to the project documentation or contact the development team.