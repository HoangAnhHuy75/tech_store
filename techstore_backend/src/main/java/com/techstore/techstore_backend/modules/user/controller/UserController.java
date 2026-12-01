package com.techstore.techstore_backend.modules.user.controller;

import com.techstore.techstore_backend.modules.user.dto.request.UserRequest;
import com.techstore.techstore_backend.shared.response.ApiResponse;
import com.techstore.techstore_backend.modules.user.dto.response.UserResponse;
import com.techstore.techstore_backend.modules.user.enums.UserType;
import com.techstore.techstore_backend.modules.user.service.UserService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/v1/users")
public class UserController {
    @Autowired
    private UserService userService;
    @PostMapping
    public ResponseEntity<ApiResponse<UserResponse>> createUser(@RequestBody UserRequest request) {
        UserResponse userResponse = userService.createUser(request);
        return ResponseEntity.ok(ApiResponse.<UserResponse>builder()
                .code(201)
                .message("Thêm người dùng thành công")
                .result(userResponse)
                .build());
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<UserResponse>>> findAll(
            @RequestParam(required = false) String username,
            @RequestParam(required = false) UserType userType) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        log.info("Username {}:",authentication.getName());
        List<UserResponse> listUser = userService.findAll(username, userType);
        return ResponseEntity.ok(ApiResponse.<List<UserResponse>>builder()
                .code(200)
                .message("Lấy danh sách user thành công")
                .result(listUser)
                .build());
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> findCurrentUser(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.<UserResponse>builder()
                .code(200)
                .message("Lấy thông tin người dùng hiện tại thành công")
                .result(userService.findByUsername(authentication.getName()))
                .build());
    }

    @GetMapping("/admin")
    public ResponseEntity<ApiResponse<UserResponse>> findAdministrator() {
        return ResponseEntity.ok(ApiResponse.<UserResponse>builder()
                .code(200)
                .message("Lấy thông tin admin thành công")
                .result(userService.findAdministrator())
                .build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> findById(@PathVariable Integer id) {
        UserResponse userReponse = userService.findById(id);
        return ResponseEntity.ok(ApiResponse.<UserResponse>builder()
                .code(200)
                .message("Tìm kiếm theo ID thành công")
                .result(userReponse)
                .build());
    }


    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<UserResponse>> updateUser(
            @PathVariable Integer id,
            @RequestBody UserRequest request) {

        UserResponse userResponse = userService.updateUser(id, request);
        return ResponseEntity.ok(ApiResponse.<UserResponse>builder()
                .code(200)
                .message("Cập nhật người dùng thành công")
                .result(userResponse)
                .build()
        );
    }

}
