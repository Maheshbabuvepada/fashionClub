
package com.example.controller;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import jakarta.annotation.PostConstruct;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class ImageUploadController {

    @Value("${app.upload.dir:uploads/images}")
    private String uploadDirectory;

    private Path uploadPath;

    @PostConstruct
    public void init() throws IOException {
        uploadPath = Paths.get(uploadDirectory)
                .toAbsolutePath()
                .normalize();

        Files.createDirectories(uploadPath);

        System.out.println("IMAGE FOLDER: " + uploadPath);
    }

    // NEW: Upload all product images in one request
    @PostMapping("/upload-product-images")
    public synchronized Map<String, List<String>> uploadProductImages(
            @RequestParam("productName") String productName,
            @RequestParam("files") List<MultipartFile> files
    ) throws IOException {

        if (productName == null || productName.isBlank()) {
            throw new IllegalArgumentException("Product name is required");
        }

        if (files == null || files.isEmpty()) {
            throw new IllegalArgumentException("Please select images");
        }

        String baseName = productName.trim()
                .replaceAll("[\\\\/:*?\"<>|]", "")
                .replaceAll("\\s+", " ");

        if (baseName.isBlank()) {
            throw new IllegalArgumentException("Invalid product name");
        }

        // Validate all files before saving any file
        List<String> extensions = new ArrayList<>();

        for (MultipartFile file : files) {
            extensions.add(getImageExtension(file));
        }

        // Find a free filename group.
        // Example: Product, Product-1, Product-2...
        int groupNumber = 0;
        List<String> fileNames;

        while (true) {
            String groupName = groupNumber == 0
                    ? baseName
                    : baseName + "-" + groupNumber;

            fileNames = new ArrayList<>();

            // First file = Main Image
            fileNames.add(groupName + extensions.get(0));

            // Remaining files = Slider Images
            for (int i = 1; i < files.size(); i++) {
                fileNames.add(
                        groupName + "." + i + extensions.get(i)
                );
            }

            boolean nameExists = false;

            for (String fileName : fileNames) {
                if (Files.exists(uploadPath.resolve(fileName))) {
                    nameExists = true;
                    break;
                }
            }

            if (!nameExists) {
                break;
            }

            groupNumber++;
        }

        // Save all files
        List<Path> savedPaths = new ArrayList<>();

        try {
            for (int i = 0; i < files.size(); i++) {
                Path targetPath = uploadPath
                        .resolve(fileNames.get(i))
                        .normalize();

                if (!targetPath.startsWith(uploadPath)) {
                    throw new IllegalArgumentException("Invalid file path");
                }

                try (InputStream inputStream = files.get(i).getInputStream()) {
                    Files.copy(inputStream, targetPath);
                }

                savedPaths.add(targetPath);
            }

        } catch (IOException | RuntimeException error) {

            // If upload fails midway, remove files saved in this request
            for (Path savedPath : savedPaths) {
                try {
                    Files.deleteIfExists(savedPath);
                } catch (IOException cleanupError) {
                    cleanupError.printStackTrace();
                }
            }

            throw error;
        }

        System.out.println("UPLOADED PRODUCT IMAGES: " + fileNames);

        // First filename is Main Image
        return Map.of("images", fileNames);
    }

    // Existing single-image endpoint
    @PostMapping("/upload-image")
    public Map<String, String> uploadImage(
            @RequestParam("file") MultipartFile file
    ) throws IOException {

        String fileName = saveImage(file);

        return Map.of("image", fileName);
    }

    // Existing multiple-image endpoint
    @PostMapping("/upload-images")
    public Map<String, List<String>> uploadMultipleImages(
            @RequestParam("files") List<MultipartFile> files
    ) throws IOException {

        if (files == null || files.isEmpty()) {
            throw new IllegalArgumentException("Please select images");
        }

        List<String> imageNames = new ArrayList<>();

        for (MultipartFile file : files) {
            imageNames.add(saveImage(file));
        }

        return Map.of("images", imageNames);
    }

    // Validate image and return extension
    private String getImageExtension(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Image cannot be empty");
        }

        String contentType = file.getContentType();

        if (contentType != null &&
                !contentType.toLowerCase().startsWith("image/")) {
            throw new IllegalArgumentException("Only image files allowed");
        }

        String originalName = file.getOriginalFilename();

        if (originalName == null || originalName.isBlank()) {
            throw new IllegalArgumentException("Invalid image name");
        }

        String fileName = Paths.get(
                originalName.replace("\\", "/")
        ).getFileName().toString();

        int dotIndex = fileName.lastIndexOf(".");

        if (dotIndex < 0) {
            throw new IllegalArgumentException("Image extension missing");
        }

        String extension = fileName.substring(dotIndex).toLowerCase();

        List<String> allowedExtensions = List.of(
                ".png", ".jpg", ".jpeg",
                ".webp", ".avif", ".gif"
        );

        if (!allowedExtensions.contains(extension)) {
            throw new IllegalArgumentException("Unsupported image format");
        }

        return extension;
    }

    // Existing save method
    private String saveImage(MultipartFile file) throws IOException {

        String originalName = Paths.get(
                file.getOriginalFilename().replace("\\", "/")
        ).getFileName().toString();

        String fileName = originalName;

        Path targetPath = uploadPath.resolve(fileName).normalize();

        if (!targetPath.startsWith(uploadPath)) {
            throw new IllegalArgumentException("Invalid file path");
        }

        if (Files.exists(targetPath)) {
            throw new IllegalArgumentException(
                    "Image with this name already exists: " + fileName
            );
        }

        try (InputStream inputStream = file.getInputStream()) {
            Files.copy(inputStream, targetPath);
        }

        return fileName;
    }

    // Display uploaded images
    @GetMapping("/images/{fileName:.+}")
    public ResponseEntity<Resource> getImage(
            @PathVariable String fileName
    ) throws IOException {

        Path filePath = uploadPath.resolve(fileName).normalize();

        if (!filePath.startsWith(uploadPath)
                || !Files.exists(filePath)
                || !Files.isRegularFile(filePath)) {

            return ResponseEntity.notFound().build();
        }

        Resource resource = new UrlResource(filePath.toUri());

        String contentType = Files.probeContentType(filePath);

        if (fileName.toLowerCase().endsWith(".avif")) {
            contentType = "image/avif";
        } else if (contentType == null
                || !contentType.startsWith("image/")) {
            contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
        }

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .body(resource);
    }
}
