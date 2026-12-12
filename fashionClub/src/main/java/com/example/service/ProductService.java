

package com.example.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import com.example.pro1.Product;
import com.example.pro1.ProductImage;
import com.example.pro1.ProductSize;
import com.example.pro1.ProductImportRequest;

import com.example.repository.ProductRepository;
import com.example.repository.ProductSizeRepository;
import com.example.repository.ProductImageRepository;


@Service
public class ProductService {

    private final ProductRepository repository;
    private final ProductSizeRepository sizeRepository;
    private final ProductImageRepository imageRepository;

    public ProductService(ProductRepository repository,
                          ProductSizeRepository sizeRepository,
                          ProductImageRepository imageRepository) {
        this.repository = repository;
        this.sizeRepository = sizeRepository;
        this.imageRepository = imageRepository;
    }

    public Product saveProduct(Product product) {
        product.setIsActive(true);
        return repository.save(product);
    }

    @Transactional
    public List<Product> importExistingProducts(List<ProductImportRequest> requests) {

        List<Product> importedProducts = new ArrayList<>();

        for (ProductImportRequest request : requests) {

            if (request.getProductName() == null ||
                request.getCategory() == null ||
                request.getImage() == null ||
                request.getImage().isBlank()) {
                continue;
            }

            if (repository.findByImageIgnoreCase(request.getImage()).isPresent()) {
                continue;
            }

            Product product = new Product();
            product.setProductName(request.getProductName());
            product.setCategory(request.getCategory());
            product.setBrand(request.getBrand());
            product.setPrice(request.getPrice());
            product.setImage(request.getImage());
            product.setStock(0);
            product.setIsActive(true);

            Product savedProduct = repository.save(product);

            if (request.getSizes() != null) {
                for (ProductImportRequest.SizeStock item : request.getSizes()) {

                    if (item.getSize() == null || item.getSize().isBlank()) {
                        continue;
                    }

                    ProductSize productSize = new ProductSize();
                    productSize.setProduct(savedProduct);
                    productSize.setSize(item.getSize());
                    productSize.setStock(
                        item.getStock() == null ? 0 : item.getStock()
                    );

                    sizeRepository.save(productSize);
                }
            }

            if (request.getImages() != null) {
                for (String imageName : request.getImages()) {

                    if (imageName == null || imageName.isBlank() ||
                        imageName.equalsIgnoreCase(request.getImage())) {
                        continue;
                    }

                    imageRepository.save(new ProductImage(imageName, savedProduct));
                }
            }

            importedProducts.add(savedProduct);
        }

        return importedProducts;
    }

    public List<Product> getAllProducts() {
        return repository.findByIsActiveTrue();
    }

    public List<Product> getAllProductsForAdmin() {
        return repository.findByIsActiveTrue();
    }

    public Product getProductById(Integer productId) {
        return repository.findById(productId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Product not found"
            ));
    }

    public Product updateProduct(Integer productId, Product updatedProduct) {

        Product product = getProductById(productId);

        product.setProductName(updatedProduct.getProductName());
        product.setCategory(updatedProduct.getCategory());
        product.setBrand(updatedProduct.getBrand());
        product.setPrice(updatedProduct.getPrice());

        if (updatedProduct.getImage() != null &&
            !updatedProduct.getImage().isBlank()) {
            product.setImage(updatedProduct.getImage());
        }

        return repository.save(product);
    }

    public List<ProductImage> saveProductImages(
            Integer productId, List<String> imageNames) {

        Product product = getProductById(productId);
        List<ProductImage> savedImages = new ArrayList<>();

        for (String imageName : imageNames) {
            if (imageName != null && !imageName.isBlank()) {
                savedImages.add(
                    imageRepository.save(new ProductImage(imageName, product))
                );
            }
        }

        return savedImages;
    }

    public List<ProductImage> getProductImages(Integer productId) {
        return imageRepository.findByProductProductId(productId);
    }

    public void deleteProduct(Integer productId) {
        Product product = getProductById(productId);
        product.setIsActive(false);
        repository.save(product);
    }
}
