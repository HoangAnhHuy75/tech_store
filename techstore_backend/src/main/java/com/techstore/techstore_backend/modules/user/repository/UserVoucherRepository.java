package com.techstore.techstore_backend.modules.user.repository;

import com.techstore.techstore_backend.modules.user.entity.UserVoucher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserVoucherRepository extends JpaRepository<UserVoucher, Integer> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select uv from UserVoucher uv where uv.user.id = :userId and uv.voucher.id = :voucherId")
    Optional<UserVoucher> findByUserIdAndVoucherIdForUpdate(@Param("userId") Integer userId, @Param("voucherId") Integer voucherId);
    public boolean existsByUserIdAndVoucherId(Integer userId, Integer voucherId);
    public Optional<UserVoucher> findByUserIdAndVoucherId(Integer userId, Integer voucherId);
    public List<UserVoucher> findByUserId(Integer userId);
}
