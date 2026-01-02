# FreshCart Pro - E-commerce Platform

## Project Overview

FreshCart Pro is a modern e-commerce platform built for online grocery shopping with features including product management, order processing, payment integration, and admin dashboard.

## Getting Started

### Prerequisites

- Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

### Installation

Follow these steps to set up the project locally:

```sh
# Step 1: Clone the repository
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory
cd freshcart-pro

# Step 3: Install the necessary dependencies
npm i

# Step 4: Start the development server
npm run dev
```

### Development

The development server will start on `http://localhost:8080` with hot module replacement enabled.

## Technologies Used

This project is built with:

- **Vite** - Build tool and development server
- **TypeScript** - Type-safe JavaScript
- **React** - UI library
- **shadcn-ui** - Component library
- **Tailwind CSS** - Styling framework
- **React Router** - Routing
- **Supabase** - Backend and database
- **Stripe** - Payment processing

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Deployment

Build the project for production:

```sh
npm run build
```

The built files will be in the `dist` directory, ready to be deployed to your hosting provider.
