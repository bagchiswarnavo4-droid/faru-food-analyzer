# Platewise

Platewise is a React food-analysis dashboard with local daily macro tracking, camera meal capture, and goal-persona-aware Gemini analysis.

## Local development

```bash
npm install
npm run dev
```

Meal records are stored in the browser under `platewise-meals-v1`. Each record includes an ISO timestamp, so the dashboard total only includes meals logged today.

## Gemini API

The API key stays on the Node server. Start it with:

```bash
GEMINI_API_KEY=your_key npm run server
```

The frontend sends `{ imageDataUrl, persona }` to `POST /api/analyze`. Set `VITE_API_URL` to the deployed API origin when the frontend and backend are hosted separately. The available personas are Keto, Muscle Gain, Diabetic Care, and Weight Loss.

## Deploy

This repository uses a root Vite app; there is no `client/` directory and the API entry point is `server/index.js`.

1. Import `bagchiswarnavo4-droid/faru-food-analyzer` into Vercel. Keep the Root Directory at the repository root, use the Vite preset, and set the build-time variable `VITE_API_URL` to the Render API URL.
2. Create a Render Web Service from the same repository. Use build command `npm install` and start command `npm run server`, or use the included `render.yaml`.
3. Add `GEMINI_API_KEY` to Render environment variables. Render supplies `PORT` automatically; set `FRONTEND_ORIGIN` to the deployed Vercel URL.
4. After both services deploy, test camera capture and **Analyze meal** in the Vercel app. The selected persona is sent to `POST /api/analyze` with the captured image.

Never put `GEMINI_API_KEY` in a `VITE_` variable or commit it to the repository.
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
