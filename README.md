# Ornamaa Smart Safety Ring Website

This project is a premium, interactive website for the Ornamaa Smart Safety Ring, featuring a functional SOS tracking demo, 3D ring simulation, and high-fidelity animations.

## Deployment on Vercel

To deploy this project on Vercel, follow these steps:

1.  **Export the Project**: Use the "Export to GitHub" or "Download ZIP" option in AI Studio.
2.  **Connect to Vercel**:
    *   If using GitHub: Log in to [Vercel](https://vercel.com), click "Add New" -> "Project", and select the repository.
    *   If using ZIP: Install the Vercel CLI (`npm i -g vercel`) and run `vercel` in the project root.
3.  **Configure Build Settings**:
    *   **Framework Preset**: Vite (should be auto-detected).
    *   **Build Command**: `npm run build`.
    *   **Output Directory**: `dist`.
4.  **Environment Variables**: If you have any API keys (like `GEMINI_API_KEY`), add them in the Vercel project settings.
5.  **Deploy**: Click "Deploy". Vercel will automatically handle HTTPS, which is required for the Geolocation API to work.

## Features

*   **SOS Tracking Demo**: Real-time GPS tracking simulation with map integration.
*   **3D Ring Simulation**: Interactive 3D model using Three.js.
*   **GSAP Animations**: Smooth scroll-triggered reveals and magnetic interactions.
*   **Responsive Design**: Fully optimized for mobile and desktop.
*   **Location Permission Guide**: User-friendly UI to help users enable GPS access.

## Tech Stack

*   React 19
*   Vite
*   Tailwind CSS
*   GSAP
*   Framer Motion
*   Three.js
*   Lucide React
