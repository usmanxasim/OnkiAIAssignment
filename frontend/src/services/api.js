export async function askWineQuestion(question, context = null) {
  const response = await fetch("/api/ask", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ question, context })
  });

  if (!response.ok) {
    throw new Error("Unable to get a response from the wine service.");
  }

  return response.json();
}

export async function fetchSpeechAudio(text) {
  const response = await fetch("/api/speak", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ text })
  });

  if (!response.ok) {
    let message = "Unable to generate spoken audio.";

    try {
      const payload = await response.json();
      if (payload?.error) {
        message = payload.error;
      }
    } catch {
      // Ignore JSON parsing errors and keep the fallback message.
    }

    throw new Error(message);
  }

  return response.blob();
}

export async function fetchWineCount() {
  const response = await fetch("/api/wines");

  if (!response.ok) {
    throw new Error("Unable to load the wine dataset.");
  }

  return response.json();
}
