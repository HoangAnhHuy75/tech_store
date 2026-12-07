package com.techstore.techstore_backend.modules.user.dto.response;

import com.techstore.techstore_backend.modules.user.enums.UserVoucherStatus;
import com.techstore.techstore_backend.modules.voucher.dto.response.VoucherResponse;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Builder
@Data
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UserVoucherResponse {
    Integer id;
    VoucherResponse voucher;
    LocalDateTime collectedAt;
    UserVoucherStatus status;
}
