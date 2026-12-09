import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import "./App.css";

// const API_BASE_URL = (
//   import.meta.env.VITE_TTS_API_URL || "http://localhost:8082"
// ).replace(/\/$/, "");
//ready for render deployment
const API_BASE_URL = (
  import.meta.env.VITE_TTS_API_URL ||
  (import.meta.env.DEV ? "http://localhost:8082" : "")
).replace(/\/$/, "");

const LANGUAGES = [
  { value: "en-US", label: "English (United States)", short: "English" },
  { value: "en-IN", label: "English (India)", short: "English · India" },
  { value: "hi-IN", label: "Hindi (India)", short: "हिन्दी" },
  { value: "gu-IN", label: "Gujarati (India)", short: "ગુજરાતી" },
  { value: "mr-IN", label: "Marathi (India)", short: "मराठी" },
  { value: "es-ES", label: "Spanish (Spain)", short: "Español" },
  { value: "kn-IN", label: "Kannada (India)", short: "ಕನ್ನಡ" },
];

const STEPS = [
  { number: 1, title: "Write", subtitle: "Your story begins" },
  { number: 2, title: "Choose", subtitle: "Pick a voice" },
  { number: 3, title: "Listen", subtitle: "Bring it to life" },
];

const pageTransition = {
  type: "spring",
  stiffness: 260,
  damping: 26,
  mass: 0.8,
};

function App() {
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = Boolean(prefersReducedMotion);

  const [step, setStep] = useState(1);
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("en-US");
  const [voice, setVoice] = useState("female");
  const [audioUrl, setAudioUrl] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const selectedLanguage =
    LANGUAGES.find((item) => item.value === language) || LANGUAGES[0];

  // Revoke old browser audio URLs when a new result replaces them or the page unmounts.
  useEffect(() => {
    if (!audioUrl) return undefined;
    return () => URL.revokeObjectURL(audioUrl);
  }, [audioUrl]);

  function updateText(value) {
    setText(value);
    setMessage("");
    setAudioUrl("");
  }

  function updateLanguage(value) {
    setLanguage(value);
    setMessage("");
    setAudioUrl("");
  }

  function updateVoice(value) {
    setVoice(value);
    setMessage("");
    setAudioUrl("");
  }

  function handleClear() {
    setText("");
    setMessage("");
    setAudioUrl("");
    setStep(1);
  }

  function goForward() {
    if (step === 1 && !text.trim()) {
      setMessage("Add a few words to your story before you continue.");
      return;
    }
    setMessage("");
    setStep((current) => Math.min(current + 1, 3));
  }

  function goBack() {
    setMessage("");
    setStep((current) => Math.max(current - 1, 1));
  }

  async function handleGenerate() {
    if (!text.trim()) {
      setMessage("Your story needs a few words before it can speak.");
      setStep(1);
      return;
    }

    try {
      setIsLoading(true);
      setMessage("");
      setAudioUrl("");

      const response = await fetch(`${API_BASE_URL}/api/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language, voice }),
      });

      if (!response.ok) {
        const errorMessage = await response.text();
        throw new Error(errorMessage || "Speech generation failed.");
      }

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("audio/")) {
        throw new Error("The server response was not an audio file.");
      }

      const audioBlob = await response.blob();
      const generatedUrl = URL.createObjectURL(audioBlob);
      setAudioUrl(generatedUrl);
      setMessage("Your story is ready. Press play and enjoy!");
    } catch (error) {
      setMessage(error.message || "We couldn't create the audio. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  const reducedEnter = reduceMotion
    ? { opacity: 0 }
    : { opacity: 0, x: 34, rotateY: -5, scale: 0.985 };
  const reducedExit = reduceMotion
    ? { opacity: 0 }
    : { opacity: 0, x: -28, rotateY: 4, scale: 0.985 };

  return (
    <div className="story-app">
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <div className="ambient ambient-three" aria-hidden="true" />

      <header className="topbar">
        <a className="brand-lockup" href="#top" aria-label="WonderVoice home">
          <span className="brand-mark">✦</span>
          <span>WonderVoice</span>
        </a>
        <div className="topbar-note">
          <span className="status-dot" />
          A little studio for big imagination
        </div>
        <button className="quiet-button" type="button" onClick={handleClear}>
          Start over <span aria-hidden="true">↗</span>
        </button>
      </header>

      <main id="top" className="page-wrap">
        <section className="hero-section">
          <motion.div
            className="hero-copy"
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="eyebrow"><span>✧</span> YOUR WORDS, REIMAGINED</div>
            <h1>
              Every great adventure
              <span>starts with a little story.</span>
            </h1>
            <p className="hero-description">
              Write a tiny tale, choose the voice that feels just right, and
              watch your words turn into a listening adventure.
            </p>
            <div className="hero-pills">
              <span>♡ Made for imagination</span>
              <span>♫ Ready to listen</span>
              <span>✦ 7 languages</span>
            </div>
          </motion.div>

          <div className="storybook-stage" aria-label="An animated storybook and owl guide">
            <motion.div
              className="orbit orbit-one"
              animate={reduceMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
              aria-hidden="true"
            />
            <motion.div
              className="orbit orbit-two"
              animate={reduceMotion ? undefined : { rotate: -360 }}
              transition={{ duration: 52, repeat: Infinity, ease: "linear" }}
              aria-hidden="true"
            />
            <motion.span
              className="floating-star star-a"
              animate={reduceMotion ? undefined : { y: [0, -12, 0], rotate: [0, 18, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
              aria-hidden="true"
            >✦</motion.span>
            <motion.span
              className="floating-star star-b"
              animate={reduceMotion ? undefined : { y: [0, 10, 0], rotate: [0, -15, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
              aria-hidden="true"
            >✧</motion.span>

            <motion.div
              className="storybook-object"
              animate={reduceMotion ? undefined : { y: [0, -9, 0], rotateZ: [-2, -0.5, -2] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              whileHover={reduceMotion ? undefined : { rotateY: -10, rotateX: 5, scale: 1.035 }}
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="book-back" />
              <div className="book-cover">
                <div className="book-cover-inner">
                  <span className="book-kicker">THE LITTLE BOOK OF</span>
                  <span className="book-title">Wonderful<br />Possibilities</span>
                  <span className="book-sun">☼</span>
                  <span className="book-cover-caption">turn the page · find your voice</span>
                </div>
              </div>
              <div className="book-pages">
                <span className="page-line line-one" />
                <span className="page-line line-two" />
                <span className="page-line line-three" />
                <span className="page-illustration">✿</span>
              </div>
              <div className="book-spine" />
            </motion.div>

            <motion.div
              className="owl-guide"
              animate={reduceMotion ? undefined : { y: [0, -13, 0], rotate: [2, -2, 2] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              whileHover={reduceMotion ? undefined : { scale: 1.08, rotate: 5 }}
            >
              <div className="owl-speech">Psst… your story is waiting!</div>
              <div className="owl-body" role="img" aria-label="Cute owl story guide">
                <span className="owl-ear ear-left" />
                <span className="owl-ear ear-right" />
                <span className="owl-face">🦉</span>
                <span className="owl-wing wing-left" />
                <span className="owl-wing wing-right" />
              </div>
              <span className="owl-label">PIP · YOUR STORY GUIDE</span>
            </motion.div>
            <div className="stage-cloud cloud-left" aria-hidden="true">☁</div>
            <div className="stage-cloud cloud-right" aria-hidden="true">☁</div>
          </div>
        </section>

        <section className="studio-card" aria-labelledby="studio-title">
          <div className="studio-heading">
            <div>
              <div className="eyebrow small-eyebrow">LET'S MAKE SOME MAGIC</div>
              <h2 id="studio-title">Your story studio</h2>
              <p>Three little steps. One lovely listening experience.</p>
            </div>
            <div className="step-count">STEP <strong>{step}</strong> <span>/ 03</span></div>
          </div>

          <div className="stepper" aria-label={`Step ${step} of 3`}>
            {STEPS.map((item, index) => (
              <div className={`stepper-item ${step >= item.number ? "is-active" : ""}`} key={item.number}>
                <div className="stepper-node-wrap">
                  <motion.div
                    className="stepper-node"
                    animate={{ scale: step === item.number ? 1.08 : 1 }}
                    transition={pageTransition}
                  >
                    {step > item.number ? "✓" : item.number}
                  </motion.div>
                </div>
                <div className="stepper-copy">
                  <strong>{item.title}</strong>
                  <span>{item.subtitle}</span>
                </div>
                {index < STEPS.length - 1 && (
                  <div className="stepper-connector">
                    <motion.span
                      initial={false}
                      animate={{ scaleX: step > item.number ? 1 : 0 }}
                      transition={{ duration: 0.45, ease: "easeOut" }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="step-content-frame">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                className="step-panel"
                key={step}
                initial={reducedEnter}
                animate={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
                exit={reducedExit}
                transition={pageTransition}
              >
                {step === 1 && (
                  <div className="write-step">
                    <div className="step-intro">
                      <span className="step-emoji">📝</span>
                      <div>
                        <h3>Once upon a time…</h3>
                        <p>What would you like the world to hear? A bedtime tale, a happy note, or a wonderfully weird idea?</p>
                      </div>
                    </div>

                    <label className="field-label" htmlFor="story-text">YOUR STORY</label>
                    <div className="writing-paper">
                      <textarea
                        id="story-text"
                        value={text}
                        onChange={(event) => updateText(event.target.value)}
                        placeholder="Once upon a time, in a tiny village tucked between the clouds…"
                        maxLength={500}
                      />
                      <div className="paper-footer">
                        <span>{wordCount} words</span>
                        <span>{text.length} / 500 characters</span>
                      </div>
                    </div>

                    <div className="starter-row">
                      <span className="starter-label">NEED A SPARK?</span>
                      <button
                        className="starter-chip"
                        type="button"
                        onClick={() => updateText("Once upon a time, a little star fell into a garden. A curious rabbit found it and helped it shine bright enough to guide everyone home.")}
                      >
                        ✨ Try a story starter
                      </button>
                      <span className="starter-hint">You can change every word.</span>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="choose-step">
                    <div className="step-intro">
                      <span className="step-emoji">🎙️</span>
                      <div>
                        <h3>Give your story a voice</h3>
                        <p>Choose the language and voice style for your narration.</p>
                      </div>
                    </div>

                    <div className="language-block">
                      <label className="field-label" htmlFor="language">STORY LANGUAGE</label>
                      <div className="select-wrap">
                        <select id="language" value={language} onChange={(event) => updateLanguage(event.target.value)}>
                          {LANGUAGES.map((item) => (
                            <option value={item.value} key={item.value}>{item.label}</option>
                          ))}
                        </select>
                        <span aria-hidden="true">⌄</span>
                      </div>
                    </div>

                    <div className="field-label voice-label">CHOOSE YOUR STORYTELLER</div>
                    <div className="voice-grid" role="radiogroup" aria-label="Voice style">
                      <motion.button
                        type="button"
                        className={`voice-card voice-female ${voice === "female" ? "selected" : ""}`}
                        role="radio"
                        aria-checked={voice === "female"}
                        onClick={() => updateVoice("female")}
                        whileHover={reduceMotion ? undefined : { y: -6, rotateX: 3, rotateY: -3 }}
                        whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                        transition={pageTransition}
                      >
                        <span className="voice-art female-art">🌷</span>
                        <span className="voice-name">Female-style</span>
                        <span className="voice-detail">Bright · gentle · expressive</span>
                        <span className="voice-check">{voice === "female" ? "✓ Selected" : "Choose voice"}</span>
                      </motion.button>
                      <motion.button
                        type="button"
                        className={`voice-card voice-male ${voice === "male" ? "selected" : ""}`}
                        role="radio"
                        aria-checked={voice === "male"}
                        onClick={() => updateVoice("male")}
                        whileHover={reduceMotion ? undefined : { y: -6, rotateX: 3, rotateY: 3 }}
                        whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                        transition={pageTransition}
                      >
                        <span className="voice-art male-art">🧢</span>
                        <span className="voice-name">Male-style</span>
                        <span className="voice-detail">Warm · steady · storybook</span>
                        <span className="voice-check">{voice === "male" ? "✓ Selected" : "Choose voice"}</span>
                      </motion.button>
                    </div>
                    <p className="voice-note">Voice styles use eSpeak NG synthesis presets. They are adjustable synthetic voices, not studio-recorded human narrators.</p>
                  </div>
                )}

                {step === 3 && (
                  <div className="listen-step">
                    <div className="step-intro">
                      <span className="step-emoji">🎧</span>
                      <div>
                        <h3>Ready for the first listen?</h3>
                        <p>Your story is all dressed up. Create the audio, then play it or save it for later.</p>
                      </div>
                    </div>

                    <div className="story-summary">
                      <div className="summary-icon">📖</div>
                      <div className="summary-main">
                        <span className="summary-kicker">YOUR STORY SETTINGS</span>
                        <strong>{selectedLanguage.short} · {voice === "female" ? "Female-style voice" : "Male-style voice"}</strong>
                        <span>{wordCount} words · {text.length} characters</span>
                      </div>
                      <button className="edit-story" type="button" onClick={() => setStep(1)}>Edit story</button>
                    </div>

                    {audioUrl ? (
                      <motion.div
                        className="audio-result"
                        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 220, damping: 20 }}
                      >
                        <div className="result-celebration" aria-hidden="true">
                          <span>✦</span><span>✧</span><span>★</span><span>✦</span>
                        </div>
                        <div className="result-title"><span>✨</span> Your story is alive!</div>
                        <audio controls src={audioUrl}>
                          Your browser does not support audio playback.
                        </audio>
                        <a className="download-link" href={audioUrl} download="wondervoice-story.wav">
                          Download your audio <span aria-hidden="true">↓</span>
                        </a>
                      </motion.div>
                    ) : (
                      <div className="ready-card">
                        <div className="ready-orb">♫</div>
                        <div>
                          <strong>Your listening adventure is ready to begin.</strong>
                          <span>Press the button below to create your audio.</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {message && (
            <motion.p
              className={`status-message ${audioUrl ? "success-message" : ""}`}
              role="status"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {message}
            </motion.p>
          )}

          <div className="wizard-actions">
            <button
              className="back-button"
              type="button"
              onClick={goBack}
              disabled={step === 1 || isLoading}
            >
              <span aria-hidden="true">←</span> Back
            </button>

            {step < 3 ? (
              <motion.button
                className="next-button"
                type="button"
                onClick={goForward}
                whileHover={reduceMotion ? undefined : { y: -3, scale: 1.02 }}
                whileTap={reduceMotion ? undefined : { scale: 0.98 }}
              >
                {step === 1 ? "Choose a voice" : "Preview my story"}
                <span aria-hidden="true">→</span>
              </motion.button>
            ) : (
              <motion.button
                className="next-button create-button"
                type="button"
                onClick={handleGenerate}
                disabled={isLoading || !text.trim()}
                whileHover={reduceMotion || isLoading ? undefined : { y: -3, scale: 1.02 }}
                whileTap={reduceMotion || isLoading ? undefined : { scale: 0.98 }}
              >
                {isLoading ? (
                  <><span className="button-spinner" /> Creating your story…</>
                ) : audioUrl ? (
                  <>Create again <span aria-hidden="true">↻</span></>
                ) : (
                  <>Create my audio <span aria-hidden="true">✦</span></>
                )}
              </motion.button>
            )}
          </div>
        </section>

        <section className="bottom-note">
          <span className="bottom-note-icon">✧</span>
          <p><strong>A tiny reminder:</strong> the best stories don't need to be perfect. They just need to be yours.</p>
          <span className="bottom-note-doodle">♡</span>
        </section>
      </main>

      <footer className="site-footer">
        <span>WonderVoice Studio</span>
        <span>Made for stories worth hearing <b>✦</b></span>
      </footer>
    </div>
  );
}

export default App;
