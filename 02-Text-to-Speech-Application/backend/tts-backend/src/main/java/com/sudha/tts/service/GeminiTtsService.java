package com.sudha.tts.service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import org.springframework.stereotype.Service;

@Service
public class GeminiTtsService {

    private static final String MODEL = System.getenv("GEMINI_TTS_MODEL") != null
            ? System.getenv("GEMINI_TTS_MODEL")
            : "gemini-3.8-flash-tts";

    private static final String API_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/"
                    + MODEL + ":generateContent";

    private static final String STORY_STYLE =
            "Warm, expressive storytelling with natural pacing, "
            + "clear pronunciation, and a pleasant, friendly tone.";

    private static final HttpClient HTTP_CLIENT = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(20))
            .build();

    private final JsonMapper objectMapper;
    private final String apiKey;

    public GeminiTtsService(JsonMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.apiKey = System.getenv("GEMINI_API_KEY");
    }

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    public byte[] generateSpeech(
            String text,
            String language,
            String requestedVoice
    ) throws IOException, InterruptedException {

        if (!isConfigured()) {
            throw new IOException("Gemini API key is not configured.");
        }

        String voiceId = resolveVoice(language, requestedVoice);

        Map<String, Object> textPart = Map.of(
                "text", text,
                "speechMetadata", Map.of("style", STORY_STYLE)
        );

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of(
                                "role", "user",
                                "parts", List.of(textPart)
                        )
                ),
                "generationConfig", Map.of(
                        "responseModalities", List.of("AUDIO"),
                        "speechConfig", Map.of(
                                "voiceConfig", Map.of("voice", voiceId)
                        )
                )
        );

        String json = objectMapper.writeValueAsString(requestBody);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(API_URL))
                .timeout(Duration.ofSeconds(90))
                .header("x-goog-api-key", apiKey)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json))
                .build();

        HttpResponse<String> response = HTTP_CLIENT.send(
                request,
                HttpResponse.BodyHandlers.ofString()
        );

        JsonNode root = objectMapper.readTree(response.body());

        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            String message = root.path("error")
                    .path("message")
                    .asText("Gemini TTS request failed.");

            throw new IOException(
                    "Gemini API error (" + response.statusCode() + "): " + message
            );
        }

        JsonNode parts = root.path("candidates")
                .path(0)
                .path("content")
                .path("parts");

        for (JsonNode part : parts) {
            String encodedAudio = part.path("inlineData")
                    .path("data")
                    .asText(null);

            if (encodedAudio != null && !encodedAudio.isBlank()) {
                byte[] audio = Base64.getDecoder().decode(encodedAudio);

                if (audio.length < 44
                        || audio[0] != 'R'
                        || audio[1] != 'I'
                        || audio[2] != 'F'
                        || audio[3] != 'F') {
                    throw new IOException(
                            "Gemini returned audio that is not a valid WAV file."
                    );
                }

                return audio;
            }
        }

        throw new IOException("Gemini returned no audio data.");
    }

    private String resolveVoice(String language, String requestedVoice) {
        if (language == null || language.isBlank()) {
            throw new IllegalArgumentException("Please select a language.");
        }

        if (requestedVoice == null || requestedVoice.isBlank()) {
            throw new IllegalArgumentException("Please select a voice style.");
        }

        boolean female = switch (requestedVoice.toLowerCase(Locale.ROOT)) {
            case "female" -> true;
            case "male" -> false;
            default -> throw new IllegalArgumentException(
                    "Unsupported voice style: " + requestedVoice
            );
        };

        return switch (language) {
            case "en-US" -> female ? "achernar" : "achird";
            case "en-IN" -> female
                    ? "en-in-storyteller-1" : "en-in-storyteller-2";
            case "hi-IN" -> female
                    ? "hi-in-storyteller-2" : "hi-in-storyteller-1";
            case "gu-IN" -> female
                    ? "gu-in-techagent-1" : "gu-in-concierge-1";
            case "mr-IN" -> female
                    ? "mr-in-assistant-1" : "mr-in-assistant-2";
            case "es-ES" -> female
                    ? "es-es-tutor-12" : "es-es-training-3";
            case "kn-IN" -> female
                    ? "kn-in-tutor-1" : "kn-in-advisor-1";
            default -> throw new IllegalArgumentException(
                    "Unsupported language: " + language
            );
        };
    }
}