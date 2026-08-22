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

1. Push this repository to GitHub.
2. Import it into Vercel using the included `vercel.json`. Set `VITE_API_URL` to the Render API URL before deploying.
3. Create a Render Web Service from the same repository. Render can use the included `render.yaml`, or set the build command to `npm install` and start command to `npm run server`.
4. Add `GEMINI_API_KEY` to Render environment variables. Set `FRONTEND_ORIGIN` to the Vercel URL.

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
