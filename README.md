# Nova AI Chatbox

A responsive AI chat application made with **HTML, CSS, JavaScript, and Node.js**. The browser talks to a small Express server, and the server securely calls the OpenAI API. Your API key is never placed in frontend JavaScript.

## Requirements

- Node.js 18 or newer
- An OpenAI API key with API access

## Run locally

1. Extract the ZIP and open the `ai-chatbox` folder in VS Code.
2. Open a terminal in that folder and install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to a new file named `.env`.
4. Open `.env` and replace `your_api_key_here` with your own API key.
5. Start the app:

   ```bash
   npm start
   ```

6. Open **http://localhost:3000** in your browser.

## Project structure

```text
ai-chatbox/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## Features

- Responsive chat interface for desktop and mobile
- OpenAI-powered answers
- Suggested starter prompts
- Enter to send; Shift+Enter for a new line
- New chat / clear chat controls
- Typing indicator and readable error messages
- Safe text rendering for AI responses
- API key stored server-side in `.env`

## Troubleshooting

- **AI is not configured:** make sure `.env` exists in the project root and contains `OPENAI_API_KEY=...`, then restart the server.
- **Invalid API key / quota error:** check your key and API account billing/usage.
- **Cannot connect:** keep `npm start` running and open `http://localhost:3000`, not the HTML file directly.
- **Port already in use:** set a different `PORT` value in `.env`, then restart.

Never upload your `.env` file or share your API key publicly.
