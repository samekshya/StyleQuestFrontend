StyleQuest Frontend

StyleQuest is an AI-powered wardrobe styling web application that helps users create outfit combinations from clothes they already own. This repository contains the frontend, built with Next.js 14 and TypeScript.

This project was developed for the module ST6012CEM User Experience Design at Softwarica College of IT and E-Commerce, in collaboration with Coventry University.

Overview

StyleQuest is not a shopping application. Its purpose is to help users make better daily outfit decisions using their existing wardrobe, reducing decision fatigue rather than encouraging new purchases. The frontend provides the full user experience, from onboarding and wardrobe management to AI-generated outfit suggestions, along with a complete administrative panel.

The backend for this project lives in a separate repository, StyleQuestBackend.

Key Features
Eight-step personalised onboarding flow capturing body profile, style preferences, colour preferences, lifestyle, style goals, budget, and fit preferences
Digital wardrobe management with image upload
AI-generated daily outfit suggestions with written reasoning and a confidence score
Conversational AI stylist grounded in the user's real wardrobe data
Weather-aware outfit planning for the next day
Wardrobe gap analysis ranked by outfit combinations unlocked
Style DNA profile with colour distribution and personalised insights
Weekly style reports
Saved outfits, feedback, colour profile, body profile, shopping assistant, calendar, and packing assistant
Full privacy control centre with data export and account deletion
Administrative panel with eleven pages for platform oversight
Technology Stack
Framework: Next.js 14 (App Router)
Language: TypeScript
Styling: Tailwind CSS
HTTP client: Axios
Forms and validation: React Hook Form with Zod
Charts: Recharts
Icons: Lucide React
Notifications: React Hot Toast
Fonts: DM Serif Display (headings) and Sora (interface text)
Design System

StyleQuest uses a semantic gemstone colour palette, where each colour carries one fixed meaning and is never used decoratively.

Colour	Hex	Meaning
Obsidian	
#0D0D0B	Sidebar, dark panels, primary buttons
Emerald	
#0F7B6F	Single accent per screen, active states, links
Sapphire	
#1E56A0	AI features only
Ruby	
#C4314B	Favourites and destructive actions only
Teal	
#14B8A6	Success and acceptance states
Ivory	
#F7F5F0	Page backgrounds
Parchment	
#E5E3DC	Borders and dividers
Stone	
#888780	Secondary text

Typography pairs DM Serif Display in italic for all headings with Sora for all interface text, creating an editorial register.

Components follow atomic design, organised into atoms, molecules, and organisms.

Prerequisites
Node.js version 18 or higher
npm
A running instance of the StyleQuestBackend API
Getting Started
Clone the repository.
bash
git clone https://github.com/YOUR_USERNAME/StyleQuestFrontend.git
cd StyleQuestFrontend
Install dependencies.
bash
npm install
Create a .env.local file in the project root with the following variable, pointing at your running backend.
NEXT_PUBLIC_API_URL=http://localhost:5000/api
Start the development server.
bash
npm run dev
Open the application in your browser. The development server usually runs on http://localhost:3000, but if that port is occupied it will use the next available port, such as 3001 or 3003. Check your terminal output for the exact address. If you are running the backend, make sure the backend's CORS configuration includes whichever port the frontend is using.
Available Scripts
Script	Description
npm run dev	Start the development server
npm run build	Create an optimised production build
npm start	Run the production build
npm run lint	Run the linter
Project Structure
src/
  app/                 Next.js App Router pages
    (app)/             Authenticated user pages
    admin/             Administrative panel pages
    login/             Authentication pages
    signup/
    onboarding/
  components/          Reusable UI components
    ui/                Atoms and molecules (Button, Input, Card, etc.)
    layout/            Sidebar, TopBar, layouts
    features/          Feature components (OutfitCard, ChatBubble, etc.)
  context/             React context providers (AuthContext)
  hooks/               Custom hooks (useWardrobe, useOutfits)
  lib/                 API client and utilities
  types/               TypeScript type definitions
Demo Accounts

If the backend seeder has been run, the following accounts are available for testing.

Regular user: demo@stylequest.com, password Demo1234!, prepopulated with a sample wardrobe
Administrator: admin@stylequest.com, password Admin1234!, accessible at /admin/login
Known Limitations
Some pages fall back to placeholder data when the backend returns no data
Responsive coverage is strongest in the core application shell
The Google sign-in option is not fully implemented
No automated test suite is currently included for the pages, though the component and hook layer includes tests
Author

Samikshya Baniya Student ID 230360 Softwarica College of IT and E-Commerce, in collaboration with Coventry University Module ST6012CEM User Experience Design
