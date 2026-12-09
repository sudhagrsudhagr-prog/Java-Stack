
import { useState } from "react";
import "./App.css";

function App() {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("en-US");
  const [voice, setVoice] = useState("female");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState("");

  const wordCount = text.trim()
    ? text.trim().split(/\s+/).length
    : 0;

  // Generate speech using Java Spring Boot backend
  const handleGenerate = async () => {
    if (!text.trim()) {
      setMessage("Please enter some text");
      return;
    }

    try {
      setIsLoading(true);
      setMessage("");

      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }

      setAudioUrl("");

      const response = await fetch("http://localhost:8082/api/tts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text,
          language,
          voice,
        }),
      });

      if (!response.ok) {
        const errorMessage = await response.text();
        throw new Error(errorMessage || "Speech generation failed");
      }

      const audioBlob = await response.blob();
      const generatedUrl = URL.createObjectURL(audioBlob);

      setAudioUrl(generatedUrl);
      setMessage("Speech generated successfully!");

    } catch (error) {
      setMessage(error.message || "Unable to generate speech");
    } finally {
      setIsLoading(false);
    }
  };

  // Clear entered text and generated audio
  function handleClear() {
    setText("");
    setMessage("");

    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }

    setAudioUrl("");
  }

  return (
    <div className="app-container">

      <header className="app-header">
        <div className="brand">VOICE STUDIO</div>
        <h1>Text to Speech Converter</h1>
        <p>Convert your written text into natural-sounding speech.</p>
      </header>

      <main className="main-content">

        <section className="input-card">

          <div className="section-heading">
            <h2>Enter Your Text</h2>

            <button
              type="button"
              className="clear-button"
              onClick={handleClear}
            >
              Clear
            </button>
          </div>

          <textarea
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setMessage("");
            }}
            placeholder="Type or paste your text here..."
            maxLength={500}
          />

          <div className="text-information">
            <span>Words: {wordCount}</span>
            <span>{text.length} / 500 characters</span>
          </div>

          <div className="form-group">
            <label htmlFor="language">Select Language</label>

            <select
              id="language"
              value={language}
              onChange={(event) => {
                setLanguage(event.target.value);
                setVoice("female");
                setMessage("");
              }}
            >
              <option value="en-US">English (United States)</option>
              <option value="en-IN">English (India)</option>
              <option value="hi-IN">Hindi (India)</option>
              <option value="gu-IN">Gujarati (India)</option>
              <option value="mr-IN">Marathi (India)</option>
              <option value="es-ES">Spanish (Spain)</option>
              <option value="kn-IN">Kannada (ಕನ್ನಡ)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="voice">Select Voice</label>

            <select
              id="voice"
              value={voice}
              onChange={(event) => setVoice(event.target.value)}
            >
              <option value="female">Female Voice</option>
              <option value="male">Male Voice</option>
            </select>
          </div>

          <button
            type="button"
            className="generate-button"
            onClick={handleGenerate}
            disabled={isLoading}
          >
            {isLoading ? "Processing..." : "Generate Speech"}
          </button>

          {message && (
            <p className="status-message" role="status">
              {message}
            </p>
          )}

        </section>

        <section className="audio-card">

          <h2>Generated Audio</h2>

          {audioUrl ? (
            <>
              <div className="audio-player">
                <audio controls src={audioUrl}>
                  Your browser does not support audio playback.
                </audio>
              </div>

              <a
                href={audioUrl}
                download="speech.wav"
                className="download-button"
              >
                Download Audio
              </a>
            </>
          ) : (
            <>
              <div className="audio-placeholder">
                <div className="audio-icon">♫</div>
                <h3>Your audio will appear here</h3>
                <p>Enter your text and generate speech to listen.</p>
              </div>

              <button
                type="button"
                className="download-button"
                disabled
              >
                Download Audio
              </button>
            </>
          )}

        </section>

      </main>

      <footer>
        Text to Speech Application | Java Spring Boot Project
      </footer>

    </div>
  );
}

export default App;
