
package com.sudha.tts.controller;

import com.sudha.tts.dto.TtsRequest;
import com.sudha.tts.service.TtsService;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5174")
public class TtsController {

    private final TtsService ttsService;

    public TtsController(TtsService ttsService) {
        this.ttsService = ttsService;
    }

    @PostMapping("/tts")
    public ResponseEntity<byte[]> generateSpeech(
            @RequestBody TtsRequest request) {

        if (request.text() == null || request.text().isBlank()) {
            return errorResponse(HttpStatus.BAD_REQUEST,
                    "Please enter some text");
        }

        if (request.text().length() > 500) {
            return errorResponse(HttpStatus.BAD_REQUEST,
                    "Text cannot exceed 500 characters");
        }

        if (request.language() == null || request.language().isBlank()) {
            return errorResponse(HttpStatus.BAD_REQUEST,
                    "Please select a language");
        }

        try {
            byte[] audio = ttsService.generateSpeech(
                    request.text(),
                    request.language()
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.parseMediaType("audio/wav"));
            headers.setContentDisposition(
                    ContentDisposition.inline()
                            .filename("speech.wav")
                            .build()
            );

            return new ResponseEntity<>(
                    audio, headers, HttpStatus.OK
            );

        } catch (IllegalArgumentException e) {
            return errorResponse(HttpStatus.BAD_REQUEST, e.getMessage());

        } catch (IOException e) {
            return errorResponse(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Could not generate audio. Check eSpeak NG installation.");

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return errorResponse(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Speech generation was interrupted.");
        }
    }

    private ResponseEntity<byte[]> errorResponse(
            HttpStatus status, String message) {

        return ResponseEntity.status(status)
                .contentType(MediaType.TEXT_PLAIN)
                .body(message.getBytes(StandardCharsets.UTF_8));
    }
}
