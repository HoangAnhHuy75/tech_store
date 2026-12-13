package com.techstore.techstore_backend.modules.image.repository;

import com.techstore.techstore_backend.modules.image.entity.Image;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ImageRepository extends JpaRepository<Image, Integer>{

    Optional<Image> findFirstByProductIdOrderByIdDesc(Integer productId);

    List<Image> findByProductId(Integer productId);
}
