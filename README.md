# 3L2W Project

This is a monorepo containing both mobile and web versions of the 3L2W application.

## Project Structure

```
.
├── mobile/          # React Native mobile app (Expo)
├── web/             # Next.js web application
└── README.md        # This file
```

## Mobile App

The mobile directory contains a React Native application built with Expo.

### Getting Started

```bash
cd mobile
npm install
npm start
```

For more information, see [mobile/README.md](./mobile/README.md)

## Web App

The web directory contains a Next.js application with Tailwind CSS and shadcn UI.

### Getting Started

```bash
cd web
npm install
npm run dev
```

For more information, see [web/README.md](./web/README.md)

## Development

Each directory (`mobile/` and `web/`) is an independent project with its own:
- `package.json` and dependencies
- `.gitignore` file
- Configuration files

You can work on them independently or simultaneously.

## Git Setup

This repository uses:
- Root-level `.gitignore` for common files (IDE, OS files, etc.)
- Directory-specific `.gitignore` files in `mobile/` and `web/` for project-specific ignores

