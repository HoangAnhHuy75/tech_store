package com.techstore.techstore_backend.modules.payment.controller;

import com.techstore.techstore_backend.modules.payment.dto.request.SepayWebhookRequest;
import com.techstore.techstore_backend.modules.order.service.OrderService;
import com.techstore.techstore_backend.modules.payment.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/payments/sepay")
public class SepayWebhookController {
    private static final Pattern ORDER_CODE_PATTERN = Pattern.compile("(?i)DH(\\d+)");

    private final PaymentService paymentService;

    @Value("${sepay.webhook.api-key:}")
    private String webhookApiKey;

    @PostMapping("/webhook")
    public ResponseEntity<Map<String, Boolean>> receivePayment(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody SepayWebhookRequest payload) {
        if (webhookApiKey == null || webhookApiKey.isBlank()) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of("success", false));
        }
        String expected = "Apikey " + webhookApiKey;
        if (authorization == null || !MessageDigest.isEqual(
                expected.getBytes(StandardCharsets.UTF_8),
                authorization.getBytes(StandardCharsets.UTF_8))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("success", false));
        }

        if (payload.getTransferType() == null
                || !"in".equalsIgnoreCase(payload.getTransferType())
                || payload.getTransferAmount() == null
                || payload.getContent() == null) {
            return ResponseEntity.ok(Map.of("success", true));
        }

        Matcher matcher = ORDER_CODE_PATTERN.matcher(payload.getContent());
        if (matcher.find()) {
            Integer orderId = Integer.valueOf(matcher.group(1));
            paymentService.confirmSepayPayment(orderId, payload.getTransferAmount());
        }

        // Acknowledge authenticated notifications, including unrelated transfers,
        // so SePay does not retry transactions that cannot confirm an order.
        return ResponseEntity.ok(Map.of("success", true));
    }
}
