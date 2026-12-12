package com.techstore.techstore_backend.modules.payment.dto.request;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class SepayWebhookRequest {
    private Long id;
    private String transferType;
    private BigDecimal transferAmount;
    private String content;
    private String accountNumber;
}
