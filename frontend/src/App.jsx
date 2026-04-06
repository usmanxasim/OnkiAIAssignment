import { useEffect, useRef, useState } from "react";
import WineCard from "./components/WineCard";
import { useVoiceAssistant } from "./hooks/useVoiceAssistant";
import { askWineQuestion, fetchSpeechAudio, fetchWineCount } from "./services/api";

const starterPrompts = [
  "best wines under $50",
  "wines from Burgundy",
  "most expensive wine",
  "top wines from Champagne"
];

export default function App() {
  const [transcript, setTranscript] = useState("");
  const [responseText, setResponseText] = useState("Ask about price, region, appellation, or top-rated wines to explore the dataset.");
  const [results, setResults] = useState([]);
  const [datasetCount, setDatasetCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [queryContext, setQueryContext] = useState(null);
  const [audioStatus, setAudioStatus] = useState("idle");
  const [audioError, setAudioError] = useState("");
  const audioRef = useRef(null);
  const audioUrlRef = useRef("");

  const playAnswerAudio = async (text) => {
    if (!text) {
      return;
    }

    setAudioStatus("loading");
    setAudioError("");

    try {
      if (audioRef.current) {
        audioRef.current.pause();
      }

      const audioBlob = await fetchSpeechAudio(text);
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }

      const objectUrl = URL.createObjectURL(audioBlob);
      audioUrlRef.current = objectUrl;

      if (audioRef.current) {
        audioRef.current.src = objectUrl;
        await audioRef.current.play();
      }

      setAudioStatus("playing");
    } catch (playbackError) {
      setAudioStatus("error");
      setAudioError(playbackError.message);
    }
  };

  const handleTranscript = async (question) => {
    setTranscript(question);
    setIsLoading(true);
    setError("");
    setResponseText("Thinking...");
    setAudioError("");

    try {
      const payload = await askWineQuestion(question, queryContext);
      setResponseText(payload.answer);
      setResults(payload.results);
      setQueryContext(payload.context ?? null);
      await playAnswerAudio(payload.answer);
    } catch (requestError) {
      setError(requestError.message);
      setResponseText("I hit a problem while searching the wine dataset.");
      setResults([]);
      setAudioStatus("error");
    } finally {
      setIsLoading(false);
    }
  };

  const { isListening, isSupported, startListening } = useVoiceAssistant({
    onTranscript: handleTranscript
  });

  useEffect(() => {
    async function loadDatasetCount() {
      try {
        const payload = await fetchWineCount();
        setDatasetCount(payload.count);
      } catch (countError) {
        setError(countError.message);
      }
    }

    loadDatasetCount();
  }, []);
  
  useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement) {
      return undefined;
    }

    const handleEnded = () => setAudioStatus("ended");
    const handlePlay = () => setAudioStatus("playing");
    const handleError = () => {
      setAudioStatus("error");
      setAudioError("Audio playback failed in the browser.");
    };

    audioElement.addEventListener("ended", handleEnded);
    audioElement.addEventListener("play", handlePlay);
    audioElement.addEventListener("error", handleError);

    return () => {
      audioElement.removeEventListener("ended", handleEnded);
      audioElement.removeEventListener("play", handlePlay);
      audioElement.removeEventListener("error", handleError);
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  return (
    <main className="page-shell">
      <section className="hero-panel">
        <div className="hero-panel__copy">
          <p className="hero-panel__eyebrow">Voice-first wine discovery</p>
          <h1>Voice Wine Explorer</h1>
          <p className="hero-panel__lede">
            Ask a question out loud, review the matching wines on screen, and hear the answer spoken back using only the uploaded wine dataset.
          </p>
          <div className="hero-panel__meta">
            <span>{datasetCount} wines loaded</span>
            <span>{isSupported ? "Voice input ready" : "Voice input not supported in this browser"}</span>
            <span>Audio reply: {audioStatus}</span>
          </div>
          {audioError ? <p className="error-text">Audio reply error: {audioError}</p> : null}
          <p className="transparency-note">All recommendations are strictly based on the provided dataset.</p>
          <p className="transparency-note">Spoken responses use an AI-generated voice.</p>
        </div>

        <div className="control-panel">
          <button
            className={`mic-button ${isListening ? "mic-button--live" : ""}`}
            onClick={startListening}
            disabled={!isSupported || isLoading}
            type="button"
          >
            {isListening ? "Listening..." : "Tap to speak"}
          </button>

          <label className="transcript-panel">
            <span className="transcript-panel__label">Transcript</span>
            <div className="transcript-panel__value">
              {transcript || "Try saying: best wines under $50"}
            </div>
          </label>

          <div className="prompt-chips">
            {starterPrompts.map((prompt) => (
              <button
                key={prompt}
                className="prompt-chip"
                type="button"
                onClick={() => handleTranscript(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="results-panel">
        <div className="results-panel__header">
          <div>
            <p className="section-label">Assistant response</p>
            <h2>Top matches</h2>
          </div>
          <button
            className="secondary-button"
            type="button"
            onClick={() => playAnswerAudio(responseText)}
            disabled={isLoading}
          >
            Replay answer
          </button>
        </div>

        <div className={`response-box ${isLoading ? "response-box--thinking" : ""}`}>
          {isLoading ? (
            <span className="thinking-state">
              <span className="thinking-dot" />
              Thinking...
            </span>
          ) : (
            responseText
          )}
        </div>
        {error ? <p className="error-text">{error}</p> : null}

        <div className="wine-grid">
          {results.map((wine) => (
            <WineCard key={wine.id} wine={wine} />
          ))}
          {!results.length && !isLoading ? (
            <div className="empty-state">
              <p>No wine cards yet.</p>
              <span>Use the microphone or one of the sample prompts to start exploring.</span>
            </div>
          ) : null}
        </div>
      </section>
      <audio ref={audioRef} hidden preload="auto" />
      <footer className="page-footer">All recommendations are strictly based on the provided dataset.</footer>
    </main>
  );
}
