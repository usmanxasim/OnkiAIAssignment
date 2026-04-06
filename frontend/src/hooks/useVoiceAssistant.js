import { useEffect, useRef, useState } from "react";

const SpeechRecognitionApi =
  window.SpeechRecognition || window.webkitSpeechRecognition || null;

export function useVoiceAssistant({ onTranscript }) {
  const recognitionRef = useRef(null);
  const [isListening, setIsListening] = useState(false);

  const isSupported = Boolean(SpeechRecognitionApi);

  useEffect(() => {
    if (!SpeechRecognitionApi) {
      return undefined;
    }

    const recognition = new SpeechRecognitionApi();
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? "";
      if (transcript) {
        onTranscript(transcript);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, [onTranscript]);

  const startListening = () => {
    if (!recognitionRef.current) {
      return;
    }

    recognitionRef.current.start();
  };

  return {
    isListening,
    isSupported,
    startListening
  };
}
