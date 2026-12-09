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
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5174")
public class TtsController {

    private final TtsService ttsService;

    public TtsController(TtsService ttsService) {
        this.ttsService = ttsService;
    }

    @PostMapping("/tts")
    public ResponseEntity<byte[]> generateSpeech(@RequestBody TtsRequest request) {
        if (request.text() == null || request.text().isBlank()) {
            return errorResponse(HttpStatus.BAD_REQUEST, "Please enter some text.");
        }

        if (request.text().length() > 500) {
            return errorResponse(HttpStatus.BAD_REQUEST,
                    "Text cannot exceed 500 characters.");
        }

        if (request.language() == null || request.language().isBlank()) {
            return errorResponse(HttpStatus.BAD_REQUEST, "Please select a language.");
        }

        if (request.voice() == null || request.voice().isBlank()) {
            return errorResponse(HttpStatus.BAD_REQUEST, "Please select a voice style.");
        }

        try {
            byte[] audio = ttsService.generateSpeech(
                    request.text(),
                    request.language(),
                    request.voice()
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.parseMediaType("audio/wav"));
            headers.setContentDisposition(
                    ContentDisposition.attachment()
                            .filename("wondervoice-story.wav")
                            .build()
            );

            return new ResponseEntity<>(audio, headers, HttpStatus.OK);

        } catch (IllegalArgumentException exception) {
            return errorResponse(HttpStatus.BAD_REQUEST, exception.getMessage());

        } catch (IOException exception) {
            return errorResponse(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Audio generation failed. Check that eSpeak NG is installed and available.");

        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            return errorResponse(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Audio generation was interrupted.");
        }
    }

    private ResponseEntity<byte[]> errorResponse(HttpStatus status, String message) {
        return ResponseEntity.status(status)
                .contentType(MediaType.TEXT_PLAIN)
                .body(message.getBytes(StandardCharsets.UTF_8));
    }
}
