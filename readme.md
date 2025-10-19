# SkillAura E-Learning Platform

A comprehensive e-learning platform built with Next.js 13+, TypeScript, Tailwind CSS, and Firebase.

## 🚀 Features

- **Multi-role Authentication**: Admin, Tutor, and Student roles
- **Course Management**: Create, edit, and manage courses
- **Video Streaming**: Upload and stream educational videos
- **Quiz System**: Interactive quizzes with scoring
- **Real-time Notifications**: Live updates and announcements
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **TypeScript**: Full type safety throughout the application
- **Firebase Integration**: Authentication, Firestore, and Storage

## 📋 Prerequisites

- Node.js (version 16 or higher)
- npm or yarn
- Firebase project

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SkillAura
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   
   Create a `.env.local` file in the root directory:
   ```env
   # Firebase Configuration
   NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key_here
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id

   # NextAuth Configuration
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your_nextauth_secret_here

   # Database URL (if using external database)
   DATABASE_URL=your_database_url_here
   ```

4. **Firebase Setup**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project or select an existing one
   - Enable Authentication, Firestore Database, and Storage
   - Get your Firebase configuration from Project Settings
   - Update the environment variables with your Firebase config

5. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
E-Learning/
├── app/                    # Next.js 13+ app directory
│   ├── (auth)/            # Authentication pages
│   ├── (root)/            # Root layout
│   ├── courses/           # Course-related pages
│   ├── dashboard/         # Dashboard pages for different roles
│   └── globals.css        # Global styles
├── components/            # Reusable UI components
│   ├── forms/            # Form components
│   ├── layouts/          # Layout components
│   ├── notifications/    # Notification components
│   └── ui/               # Shadcn/ui components
├── hooks/                # Custom React hooks
├── lib/                  # Utility functions and configurations
│   └── firebase/         # Firebase configuration
├── types/                # TypeScript type definitions
└── public/               # Static assets
```

## 🎯 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🔧 Technologies Used

- **Frontend**: Next.js 13+, React 18, TypeScript
- **Styling**: Tailwind CSS, Shadcn/ui components
- **Backend**: Firebase (Authentication, Firestore, Storage)
- **Authentication**: NextAuth.js
- **Forms**: React Hook Form with Zod validation
- **State Management**: React hooks and context
- **Icons**: Lucide React, React Icons
- **Animations**: Framer Motion

## 🔐 Security Notes

The project has some known vulnerabilities in dependencies. To address them:

```bash
# Fix non-breaking vulnerabilities
npm audit fix

# Fix all vulnerabilities (may include breaking changes)
npm audit fix --force
```

## 📝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, please check the documentation or create an issue in the repository.
