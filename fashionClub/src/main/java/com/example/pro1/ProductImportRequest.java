package com.example.pro1;

import java.math.BigDecimal;
import java.util.List;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ProductImportRequest {

    private String productName;
    private String category;
    private String brand;
    private BigDecimal price;
    private String image;
    private List<String> images;
    private List<SizeStock> sizes;

    @Getter
    @Setter
    public static class SizeStock {
        private String size;
        private Integer stock;
    }
}
