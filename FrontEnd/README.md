# Inverse Social Network - Frontend

A modern, responsive web application for connecting people with different backgrounds but shared interests. Built with Next.js 14, TypeScript, and Tailwind CSS.

## 🚀 Features

- **Intelligent Matching**: AI-powered algorithm connects users with different backgrounds but shared interests
- **Gradual Disclosure**: Demographic differences revealed gradually after positive interactions
- **Activity-Based Connections**: Connect through shared activities and experiences
- **Privacy-First Design**: Granular privacy controls and secure data handling
- **Real-Time Communication**: Seamless messaging with typing indicators and notifications
- **Global Community**: Connect with people from around the world
- **Modern UI/UX**: Glassmorphism effects, smooth animations, and responsive design

## 🛠️ Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: shadcn/ui with Radix UI primitives
- **State Management**: Zustand for client state, TanStack Query for server state
- **Forms**: React Hook Form with Zod validation
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Theme**: next-themes for dark/light mode

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd FrontEnd
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Update the environment variables with your configuration.

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── auth/              # Authentication pages
│   ├── dashboard/          # User dashboard
│   ├── matches/           # Matching interface
│   ├── messages/           # Chat interface
│   └── activities/         # Activity management
├── components/             # Reusable components
│   ├── ui/                # Base UI components
│   ├── auth/              # Authentication components
│   ├── landing/           # Landing page components
│   └── layout/            # Layout components
├── hooks/                 # Custom React hooks
├── lib/                   # Utility functions
├── store/                 # Zustand stores
├── types/                 # TypeScript type definitions
└── styles/                # Global styles
```

## 🎨 Design System

### Colors
- **Primary**: Blue gradient for main actions
- **Diversity**: Purple gradient for diversity features
- **Harmony**: Pink gradient for harmony features
- **Connection**: Green gradient for connection features

### Typography
- **Sans**: Inter for body text
- **Display**: Outfit for headings
- **Mono**: JetBrains Mono for code

### Components
- **Glassmorphism**: Backdrop blur effects for cards and modals
- **Neumorphism**: Soft shadows for depth
- **Animations**: Spring physics for smooth transitions

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your repository to Vercel
2. Configure environment variables
3. Deploy automatically on push

### Other Platforms
1. Build the application:
   ```bash
   npm run build
   ```
2. Start the production server:
   ```bash
   npm start
   ```

## 🧪 Testing

### Unit Tests
```bash
npm test
```

### E2E Tests
```bash
npm run test:e2e
```

### Storybook
```bash
npm run storybook
```

## 📱 Responsive Design

- **Desktop**: Primary experience with multi-column layouts
- **Tablet**: Optimized touch interface
- **Mobile**: Simplified navigation and touch-friendly interactions

## ♿ Accessibility

- WCAG 2.1 AA compliance
- Keyboard navigation support
- Screen reader optimization
- High contrast mode support
- Focus management

## 🔧 Development

### Code Quality
- ESLint for code linting
- Prettier for code formatting
- TypeScript for type safety
- Husky for git hooks

### Performance
- Bundle analysis with webpack-bundle-analyzer
- Image optimization with Next.js Image
- Code splitting and lazy loading
- Service worker for caching

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For support, email support@inversesocial.com or join our Discord community.

---

Built with ❤️ by the Inverse Social Network team
