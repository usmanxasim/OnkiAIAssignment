# Voice Wine Explorer

Voice Wine Explorer is a small MVP web app that lets a user ask wine questions with their voice, see the best matches, and hear a spoken answer back.

## Features

- React frontend with a clean single-page interface
- Express backend with a modular `answerQuestion(question, wines)` query layer
- Web Speech API for speech-to-text
- Backend-generated AI voice replies for reliable audio playback
- Excel dataset loaded directly from `Assignment wine dataset.xlsx`
- Smart sorting for price, region, rating, and gift-style questions

## Project structure

```text
frontend/
backend/
data/
```

## Expected dataset shape

The backend reads the provided workbook `Assignment wine dataset.xlsx` directly. It uses these explicit columns from the sheet:

- `Name`
- `Retail`
- `Region`
- `Appellation`
- `Country`
- `Producer`
- `Varietal`
- `professional_ratings`

For ranking, the app uses the highest recorded score inside `professional_ratings` when that field is present.

## Run locally

1. Install dependencies:

```bash
npm run install:all
```

2. Configure your environment:

```bash
export OPENAI_API_KEY=your_api_key_here
```

3. Start the backend in one terminal:

```bash
npm run dev:backend
```

4. Start the frontend in a second terminal:

```bash
npm run dev:frontend
```

5. Open the local Vite URL shown in the terminal, usually `http://localhost:5173`.

## Build for production

```bash
npm run build
```

## Deployment notes

### Vercel

- Deploy `frontend` as the main app.
- Deploy `backend` as a Node service or convert `backend/src/index.js` into Vercel serverless functions.
- Include `Assignment wine dataset.xlsx` in the deployed project.
- Add a frontend environment variable or proxy if your backend is hosted separately.

## Notes

- Voice input/output requires a browser with Web Speech API support, such as Chrome.
- Spoken replies now come from the backend TTS endpoint and require `OPENAI_API_KEY`.
- If a question needs information that the sheet does not contain, the app responds with: `I don't have enough information in the dataset to answer that.`
