# PlayStation Game Recommender

A sophisticated, modern web application that provides advanced Playstation game recommendations using OpenAI (gpt-4o) and the LangGraph workflow framework. The app integrates data from RAWG and IGDB APIs to curate tailored lists based on a user's chosen liked games and free-text sentiment, streaming the nuanced recommendations in real time over a WebSocket.

## Architecture

- **Frontend**: React + Vite + TailwindCSS. Uses a sleek, dark-themed 3-pane layout. Connects to the backend via REST for searching and WebSocket for streaming LLM responses.
- **Backend**: FastAPI + LangGraph + OpenAI + httpx. Builds an agentic workflow to parse user sentiments, construct a taste profile, fetch enriched game metadata, and stream reasoned recommendations. 

## Dev Setup Instructions

### 1. Requirements

- Python 3.10+
- Node.js 18+

### 2. Environment Variables & API Keys

You must obtain three sets of API credentials for the backend.

1. **RAWG API Key**:
   - Go to [RAWG API Docs](https://rawg.io/apidocs)
   - Create an account and get a free API key.

2. **IGDB Credentials (Twitch)**:
   - Go to [Twitch Dev Console](https://dev.twitch.tv/console/apps)
   - Register a new application (Category: Application Integration).
   - Get the **Client ID** and generate a **Client Secret**. (The app will handle Bearer token rotation automatically).

3. **OpenAI API Key**:
   - Go to [OpenAI Platform](https://platform.openai.com/api-keys)
   - Generate a new API key.

Create a file named `.env` in the `backend/` directory:

```env
OPENAI_API_KEY=your_openai_api_key_here
RAWG_API_KEY=your_rawg_api_key_here
IGDB_CLIENT_ID=your_twitch_client_id_here
IGDB_CLIENT_SECRET=your_twitch_client_secret_here
```

### 3. Backend Setup

Open a terminal and navigate to the project directory.

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows use `venv\Scripts\activate`

# Install dependencies
pip install fastapi uvicorn langgraph langchain-openai openai python-dotenv httpx websockets

# Start the FastAPI server (Hot-reload enabled)
uvicorn main:app --reload
```
The backend REST endpoints and WebSocket will be available at `http://127.0.0.1:8000`.

### 4. Frontend Setup

Open a **new** terminal and navigate to the project directory.

```bash
cd frontend

# Install Node dependencies
npm install

# Start the Vite development server
npm run dev
```

### 5. Running the Application

Once both servers are running, open your browser and navigate to the Vite local address (typically [http://localhost:5173](http://localhost:5173)). 

Enjoy exploring PlayStation games tailored to your exact taste!
