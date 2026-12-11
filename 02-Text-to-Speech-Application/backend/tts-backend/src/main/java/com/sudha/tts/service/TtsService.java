package com.sudha.tts.service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class TtsService {

    private static final Logger logger =
            LoggerFactory.getLogger(TtsService.class);

    private static final String ESPEAK_EXECUTABLE = resolveExecutable();

    private final GeminiTtsService geminiTtsService;

    public TtsService(GeminiTtsService geminiTtsService) {
        this.geminiTtsService = geminiTtsService;
    }

    private static String resolveExecutable() {
        String configuredPath = System.getenv("ESPEAK_NG_PATH");

        if (configuredPath != null && !configuredPath.isBlank()) {
            return configuredPath;
        }

        boolean isWindows = System.getProperty("os.name")
                .toLowerCase(Locale.ROOT)
                .contains("win");

        return isWindows
                ? "C:\\Program Files\\eSpeak NG\\espeak-ng.exe"
                : "espeak-ng";
    }

    public byte[] generateSpeech(
            String text,
            String language,
            String requestedVoice
    ) throws IOException, InterruptedException {

        if (text == null || text.isBlank()) {
            throw new IllegalArgumentException("Please enter some text.");
        }

        // Primary provider: Gemini natural AI voice.
        if (geminiTtsService.isConfigured()) {
            try {
                logger.info("Generating speech using Gemini TTS.");
                return geminiTtsService.generateSpeech(
                        text, language, requestedVoice
                );
            } catch (IOException exception) {
                logger.warn(
                        "Gemini TTS failed. Switching to eSpeak fallback. Reason: {}",
                        exception.getMessage()
                );
            }
        }

        // Fallback provider: existing eSpeak NG implementation.
        logger.info("Generating speech using eSpeak NG fallback.");

        String languageVoice = resolveLanguage(language);
        String voiceVariant = resolveVoiceVariant(requestedVoice);
        String completeVoice = languageVoice + voiceVariant;

        Path inputFile = Files.createTempFile("wondervoice-input-", ".txt");
        Path outputFile = Files.createTempFile("wondervoice-output-", ".wav");

        try {
            Files.writeString(inputFile, text, StandardCharsets.UTF_8);

            ProcessBuilder processBuilder = new ProcessBuilder(
                    ESPEAK_EXECUTABLE,
                    "-v", completeVoice,
                    "-f", inputFile.toString(),
                    "-w", outputFile.toString()
            );

            processBuilder.redirectErrorStream(true);

            Process process = processBuilder.start();

            String processOutput = new String(
                    process.getInputStream().readAllBytes(),
                    StandardCharsets.UTF_8
            );

            int exitCode = process.waitFor();

            if (exitCode != 0) {
                throw new IOException("eSpeak NG failed: " + processOutput);
            }

            if (!Files.exists(outputFile) || Files.size(outputFile) == 0) {
                throw new IOException(
                        "eSpeak NG did not produce an audio file."
                );
            }

            return Files.readAllBytes(outputFile);

        } finally {
            Files.deleteIfExists(inputFile);
            Files.deleteIfExists(outputFile);
        }
    }

    private String resolveLanguage(String language) {
        if (language == null || language.isBlank()) {
            throw new IllegalArgumentException("Please select a language.");
        }

        return switch (language) {
            case "en-US" -> "en-us";
            case "en-IN" -> "en";
            case "hi-IN" -> "hi";
            case "gu-IN" -> "gu";
            case "mr-IN" -> "mr";
            case "es-ES" -> "es";
            case "kn-IN" -> "kn";
            default -> throw new IllegalArgumentException(
                    "Unsupported language: " + language
            );
        };
    }

    private String resolveVoiceVariant(String requestedVoice) {
        if (requestedVoice == null || requestedVoice.isBlank()) {
            throw new IllegalArgumentException(
                    "Please select a voice style."
            );
        }

        return switch (requestedVoice.toLowerCase(Locale.ROOT)) {
            case "female" -> "+f3";
            case "male" -> "+m3";
            default -> throw new IllegalArgumentException(
                    "Unsupported voice style: " + requestedVoice
            );
        };
    }
}