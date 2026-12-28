package com.techstore.techstore_backend.modules.image.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@Service
public class CloudinaryService {
    @Autowired
    private Cloudinary cloudinary;

    public String uploadFile (MultipartFile file) throws Exception{
        Map uploadResult =cloudinary.uploader().upload(file.getBytes(),
                ObjectUtils.asMap("folder","tech_store"));
        return (String) uploadResult.get("secure_url");
    }

    public void deleteFile(String url) throws Exception {
        if (url == null || url.isBlank()) {
            return;
        }

        int uploadIndex = url.indexOf("/upload/");
        if (uploadIndex < 0) {
            return;
        }

        String publicId = url.substring(uploadIndex + 8)
                .replaceFirst("^v[0-9]+/", "")
                .replaceFirst("\\.[^.]+$", "");

        cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
    }
}
