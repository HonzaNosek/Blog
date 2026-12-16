# Blog

## Database and author accounts

The app uses Neon Postgres through the server-only `DATABASE_URL` variable.
Set `SESSION_SECRET` in Vercel to a random value of at least 32 bytes. Neither
variable belongs in source control; `.env.local` is ignored.

Add `SESSION_SECRET` in Vercel under **Settings → Environment Variables**. You
can generate a value with
`node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`.

For local development, link the project and pull its environment variables:

```bash
npx vercel link
npx vercel env pull .env.local
```

Then create the schema and the two private author accounts:

```bash
npm run db:setup
npm run db:create-user
npm run db:create-user
```

The account script asks for a slot (1 or 2), display name, email, and password.
Passwords are hidden while typing, hashed with bcrypt, and public registration
is not available. Run the schema command once; create each author in a different
slot.

Visitors can read articles without signing in. Only the two author accounts can
create, edit, or delete them. Articles are plain text and each one has a unique
URL slug generated from its title.

A modern, production-ready template for building full-stack React applications using React Router.

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/remix-run/react-router-templates/tree/main/default)

## Features

- 🚀 Server-side rendering
- ⚡️ Hot Module Replacement (HMR)
- 📦 Asset bundling and optimization
- 🔄 Data loading and mutations
- 🔒 TypeScript by default
- 🎉 TailwindCSS for styling
- 📖 [React Router docs](https://reactrouter.com/)

## Getting Started

### Installation

Install the dependencies:

```bash
npm install
```

### Development

Start the development server with HMR:

```bash
npm run dev
```

Your application will be available at `http://localhost:5173`.

## Building for Production

Create a production build:

```bash
npm run build
```

## Deployment

### Docker Deployment

To build and run using Docker:

```bash
docker build -t my-app .

# Run the container
docker run -p 3000:3000 my-app
```

The containerized application can be deployed to any platform that supports Docker, including:

- AWS ECS
- Google Cloud Run
- Azure Container Apps
- Digital Ocean App Platform
- Fly.io
- Railway

### DIY Deployment

If you're familiar with deploying Node applications, the built-in app server is production-ready.

Make sure to deploy the output of `npm run build`

```
├── package.json
├── package-lock.json (or pnpm-lock.yaml, or bun.lockb)
├── build/
│   ├── client/    # Static assets
│   └── server/    # Server-side code
```

## Styling

This template comes with [Tailwind CSS](https://tailwindcss.com/) already configured for a simple default starting experience. You can use whatever CSS framework you prefer.

---

Built with ❤️ using React Router.
