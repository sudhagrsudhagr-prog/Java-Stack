package com.sudha.tts.dto;

public record TtsRequest(
        String text,
        String language,
        String voice
) {
}