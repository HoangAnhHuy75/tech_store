package com.techstore.techstore_backend.modules.ai.service;

import com.techstore.techstore_backend.modules.ai.dto.request.AiChatRequest;
import com.techstore.techstore_backend.modules.ai.dto.response.AiChatResponse;
import com.techstore.techstore_backend.modules.product.dto.response.ProductResponse;
import com.techstore.techstore_backend.modules.product.entity.Product;
import com.techstore.techstore_backend.modules.product.service.ProductService;
import com.techstore.techstore_backend.shared.exception.AppException;
import com.techstore.techstore_backend.shared.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AiChatService {
    public record PriceRange(BigDecimal min, BigDecimal max) {}

    private static final String SYSTEM_PROMPT = """
            Bạn là trợ lý AI của TechStore.
            Trả lời bằng tiếng Việt, ngắn gọn, thân thiện và hữu ích.
            Hiện tại bạn chưa được kết nối với dữ liệu sản phẩm, giá hoặc tồn kho của cửa hàng.
            Không được bịa hoặc khẳng định thông tin cụ thể về sản phẩm TechStore.
            Nếu người dùng hỏi về sản phẩm, hãy hỏi thêm nhu cầu/ngân sách hoặc hướng dẫn họ xem danh mục trên website.
            """;

    private final ChatClient.Builder chatClientBuilder;
    private final ProductService productService;

    @Value("${spring.ai.openai.api-key}")
    private String apiKey;

    public AiChatResponse chat(AiChatRequest request) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new AppException(ErrorCode.AI_NOT_CONFIGURED);
        }
        String systemPrompt = SYSTEM_PROMPT + "\n" + buildContextProductCheapest() + "\n" + buildContextMinToMax(request.getMessage());


        String answer = chatClientBuilder.build()
                .prompt()
                .system(systemPrompt)
                .user(request.getMessage())
                .call()
                .content();

        return AiChatResponse.builder()
                .answer(answer)
                .build();
    }

    public String buildContextProductCheapest() {
        ProductResponse pCheapest = findProductCheapest();
        if (pCheapest == null) {
            return "Ngữ cảnh sản phẩm: Hiện chưa có dữ liệu sản phẩm khả dụng.";
        }
        return """
                Ngữ cảnh sản phẩm tham khảo rẻ nhất hiện tại : 
                - Tên: %s
                - Giá: %s
                - Loại: %s
                """.formatted(pCheapest.getName(), pCheapest.getPrice(), pCheapest.getCategory().getName());
    }

    public String buildContextMinToMax(String message) {
        PriceRange range = extractPriceRange(message);
        if (range == null) {
            return "";
        }
        List<ProductResponse> matches = findProductsByPriceRange(range.min(), range.max());
        if (matches.isEmpty()) {
            return """
                    Ngữ cảnh sản phẩm: Không có sản phẩm nào trong khoảng giá từ %s đến %s.
                    """.formatted(range.min(), range.max());
        }

        String items = matches.stream()
                .map(p -> {
                    String category = p.getCategory() != null ? p.getCategory().getName() : "Không rõ";
                    return "- %s | Giá: %s | Loại: %s".formatted(p.getName(), p.getPrice(), category);
                })
                .collect(Collectors.joining("\n"));

        return """
                Ngữ cảnh sản phẩm phù hợp khoảng giá (%s - %s):
                %s
                """.formatted(range.min(), range.max(), items);
    }

    public ProductResponse findProductMinToMax() {
        List<ProductResponse> responses = productService.findAll();
        if (responses == null || responses.isEmpty()) {
            return null;
        }
        BigDecimal min = BigDecimal.valueOf(100000000);
        ProductResponse productMostCheap = null;
        for (ProductResponse p : responses) {
            if (p.getPrice().compareTo(min) < 0) {
                min = p.getPrice();
                productMostCheap = p;
            }
        }
        return productMostCheap;
    }

    public ProductResponse findProductCheapest() {
        List<ProductResponse> responses = productService.findAll();
        if (responses == null || responses.isEmpty()) {
            return null;
        }
        BigDecimal min = BigDecimal.valueOf(100000000);
        ProductResponse productMostCheap = null;
        for (ProductResponse p : responses) {
            if (p.getPrice().compareTo(min) < 0) {
                min = p.getPrice();
                productMostCheap = p;
            }
        }
        return productMostCheap;
    }

    public PriceRange extractPriceRange(String message) {
        if (message == null || message.isBlank()) {
            return null;
        }

        String normalized = message.toLowerCase(Locale.ROOT);
        // Bắt các mẫu phổ biến: "5 đến 10 triệu", "5-10tr", "5tr - 10tr", "từ 5 tới 10 triệu"
        Matcher rangeMatcher = Pattern
                .compile("(?:từ\\s*)?(\\d+(?:[.,]\\d+)?)\\s*(?:tr|triệu)?\\s*(?:đến|tới|-|~|–)\\s*(\\d+(?:[.,]\\d+)?)\\s*(?:tr|triệu)")
                .matcher(normalized);

        if (rangeMatcher.find()) {
            BigDecimal min = parseVndAmount(rangeMatcher.group(1), true);
            BigDecimal max = parseVndAmount(rangeMatcher.group(2), true);
            if (min != null && max != null && min.compareTo(max) > 0) {
                BigDecimal temp = min;
                min = max;
                max = temp;
            }
            return new PriceRange(min, max);
        }

        return null;
    }

    private BigDecimal parseVndAmount(String raw, boolean isMillion) {
        try {
            BigDecimal value = new BigDecimal(raw.replace(",", "."));
            return isMillion ? value.multiply(BigDecimal.valueOf(1_000_000L)) : value;
        } catch (NumberFormatException ex) {
            return null;
        }
    }

    public List<ProductResponse> findProductsByPriceRange(BigDecimal min, BigDecimal max) {
        List<ProductResponse> responses = productService.findAll();
        if (responses == null || responses.isEmpty()) {
            return List.of();
        }
        return responses.stream()
                .filter(p -> p.getPrice() != null)
                .filter(p -> min == null || p.getPrice().compareTo(min) >= 0)
                .filter(p -> max == null || p.getPrice().compareTo(max) <= 0)
                .sorted(Comparator.comparing(ProductResponse::getPrice))
                .limit(10) // Tránh bơm quá nhiều token vào prompt
                .toList();
    }
}
