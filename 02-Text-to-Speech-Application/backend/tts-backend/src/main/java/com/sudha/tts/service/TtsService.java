
package com.sudha.tts.service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

import org.springframework.stereotype.Service;

@Service
public class TtsService {

    private static final String ESPEAK_PATH =
            "C:\\Program Files\\eSpeak NG\\espeak-ng.exe";

    public byte[] generateSpeech(String text, String language)
            throws IOException, InterruptedException {

        String voice = resolveVoice(language);

        Path inputFile = Files.createTempFile("tts-input-", ".txt");
        Path outputFile = Files.createTempFile("tts-output-", ".wav");

        try {
            Files.writeString(inputFile, text, StandardCharsets.UTF_8);

            ProcessBuilder processBuilder = new ProcessBuilder(
                    ESPEAK_PATH,
                    "-v", voice,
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
                throw new IOException(
                        "Speech generation failed: " + processOutput
                );
            }

            return Files.readAllBytes(outputFile);

        } finally {
            Files.deleteIfExists(inputFile);
            Files.deleteIfExists(outputFile);
        }
    }

    private String resolveVoice(String language) {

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
}
