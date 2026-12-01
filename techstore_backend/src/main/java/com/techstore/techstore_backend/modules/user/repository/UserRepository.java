package com.techstore.techstore_backend.modules.user.repository;

import com.techstore.techstore_backend.modules.user.entity.User;

import com.techstore.techstore_backend.modules.user.enums.UserType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User,Integer> {
    public boolean existsByUsername(String username);
    public Optional<User> findByUsername(String username);

    @Query("""
            SELECT u FROM User u
            WHERE (:username = '' OR LOWER(u.username) LIKE LOWER(CONCAT('%', :username, '%')))
            AND (:userType IS NULL OR u.userType = :userType)
            """)
    List<User> findAllFiltered(@Param("username") String username, @Param("userType") UserType userType);

    @Query("SELECT u FROM User u JOIN u.roles r WHERE r.name = 'ADMIN' ORDER BY u.id ASC")
    List<User> findAdministrators();

}
