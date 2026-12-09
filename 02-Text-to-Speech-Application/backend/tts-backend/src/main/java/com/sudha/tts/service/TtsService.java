package com.sudha.tts.service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;

import org.springframework.stereotype.Service;

@Service
public class TtsService {

    // Windows uses the installed executable path. Linux uses the executable
    // installed on PATH (for example, in a Render Docker image).
    private static final String ESPEAK_EXECUTABLE = resolveExecutable();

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

    public byte[] generateSpeech(String text, String language, String requestedVoice)
            throws IOException, InterruptedException {

        if (text == null || text.isBlank()) {
            throw new IllegalArgumentException("Please enter some text.");
        }

        String languageVoice = resolveLanguage(language);
        String voiceVariant = resolveVoiceVariant(requestedVoice);
        String completeVoice = languageVoice + voiceVariant;

        Path inputFile = Files.createTempFile("wondervoice-input-", ".txt");
        Path outputFile = Files.createTempFile("wondervoice-output-", ".wav");

        try {
            // UTF-8 preserves Kannada, Hindi, Gujarati, Marathi and other scripts.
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
                throw new IOException("eSpeak NG did not produce an audio file.");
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
            throw new IllegalArgumentException("Please select a voice style.");
        }

        return switch (requestedVoice.toLowerCase(Locale.ROOT)) {
            // eSpeak NG voice variants alter pitch/timbre. They are synthetic
            // presets, not separately recorded human voices.
            case "female" -> "+f3";
            case "male" -> "+m3";
            default -> throw new IllegalArgumentException(
                    "Unsupported voice style: " + requestedVoice
            );
        };
    }
}
