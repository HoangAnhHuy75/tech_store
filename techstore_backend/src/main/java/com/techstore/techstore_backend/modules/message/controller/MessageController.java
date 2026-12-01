package com.techstore.techstore_backend.modules.message.controller;

import com.techstore.techstore_backend.modules.message.dto.request.MessageRequest;
import com.techstore.techstore_backend.modules.message.dto.response.MessageResponse;
import com.techstore.techstore_backend.modules.message.service.MessageService;
import com.techstore.techstore_backend.modules.user.dto.response.UserResponse;
import com.techstore.techstore_backend.shared.response.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/messages")
@RequiredArgsConstructor
public class MessageController {
    private final MessageService messageService;
    private final SimpMessagingTemplate simpMessagingTemplate;
    @MessageMapping("/chat")
    public void processMessage(@Payload MessageRequest request) {
        MessageResponse savedMessage = messageService.createMessage(request);
        simpMessagingTemplate.convertAndSendToUser(
                String.valueOf(request.getReceiverId()),
                "/queue/messages",
                savedMessage
        );
        simpMessagingTemplate.convertAndSendToUser(
                String.valueOf(request.getSenderId()),
                "/queue/messages",
                savedMessage
        );
    }
    @GetMapping("/conversation")
    ResponseEntity<ApiResponse<List<MessageResponse>>> getConversation(@RequestParam int senderId,@RequestParam int receiverId){
        List<MessageResponse> result = messageService.getTwoMessage(receiverId,senderId);
        return ResponseEntity.ok(
                ApiResponse.<List<MessageResponse>>builder()
                        .message("Success")
                        .result(result)
                        .build()
        );
    }

    @GetMapping("/{userId}")
    ResponseEntity<ApiResponse<List<UserResponse>>> getConversationUsers(@PathVariable int userId, @RequestParam(required = false) String key){
        List<UserResponse> messageList = messageService.getConversationUsers(userId,key);
        return ResponseEntity.ok(
                ApiResponse.<List<UserResponse>>builder()
                        .message("Success")
                        .result(messageList)
                        .build()
        );
    }
}
