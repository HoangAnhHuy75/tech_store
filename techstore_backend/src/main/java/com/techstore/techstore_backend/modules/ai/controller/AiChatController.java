package com.techstore.techstore_backend.modules.ai.controller;

import com.techstore.techstore_backend.modules.ai.dto.request.AiChatRequest;
import com.techstore.techstore_backend.modules.ai.dto.response.AiChatResponse;
import com.techstore.techstore_backend.modules.ai.service.AiChatService;
import com.techstore.techstore_backend.shared.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
public class AiChatController {
    private final AiChatService aiChatService;

    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<AiChatResponse>> chat(@Valid @RequestBody AiChatRequest request) {
        AiChatResponse response = aiChatService.chat(request);

        return ResponseEntity.ok(ApiResponse.<AiChatResponse>builder()
                .code(200)
                .message("AI trả lời thành công")
                .result(response)
                .build());
    }
}
