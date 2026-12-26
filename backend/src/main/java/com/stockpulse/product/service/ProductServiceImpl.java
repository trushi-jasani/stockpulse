package com.stockpulse.product.service;
import com.stockpulse.common.ConflictException;
import com.stockpulse.common.ResourceNotFoundException;
import com.stockpulse.product.dto.*;
import com.stockpulse.product.entity.*;
import com.stockpulse.product.repository.*;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductServiceImpl(
            ProductRepository productRepository,
            CategoryRepository categoryRepository) {

        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    @Override
    public ProductResponse createProduct(
            ProductRequest request) {

        String sku = request.sku().trim().toUpperCase(
                java.util.Locale.ROOT
        );

        if (productRepository.existsBySkuIgnoreCase(sku)) {
            throw new ConflictException(
                    "Product SKU already exists"
            );
        }

        Category category = getActiveCategory(
                request.categoryId()
        );

        Product product = new Product();

        product.setSku(sku);
        product.setName(request.name().trim());
        product.setDescription(request.description());
        product.setCategory(category);
        product.setUnit(request.unit());
        product.setReorderThreshold(
                request.reorderThreshold()
        );
        product.setActive(true);

        Product saved = productRepository.save(product);

        return toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long id) {

        return toResponse(getProduct(id));
    }

    @Override
    public ProductResponse updateProduct(
            Long id, ProductRequest request) {

        Product product = getProduct(id);

        String sku = request.sku().trim().toUpperCase(
                java.util.Locale.ROOT
        );

        if (productRepository
                .existsBySkuIgnoreCaseAndIdNot(sku, id)) {

            throw new ConflictException(
                    "SKU belongs to another product"
            );
        }

        Category category = getActiveCategory(
                request.categoryId()
        );

        product.setSku(sku);
        product.setName(request.name().trim());
        product.setDescription(request.description());
        product.setCategory(category);
        product.setUnit(request.unit());
        product.setReorderThreshold(
                request.reorderThreshold()
        );

        return toResponse(productRepository.save(product));
    }

    @Override
    public ProductResponse updateStatus(
            Long id, boolean active) {

        Product product = getProduct(id);

        if (active && !product.getCategory().isActive()) {
            throw new IllegalArgumentException(
                    "Cannot activate product in inactive category"
            );
        }

        product.setActive(active);

        return toResponse(productRepository.save(product));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getProducts(
            String search,
            Long categoryId,
            Boolean active,
            Pageable pageable) {

        Specification<Product> spec =
                (root, query, cb) -> cb.conjunction();

        if (search != null && !search.isBlank()) {
            String pattern = "%" + search.trim()
                    .toLowerCase(java.util.Locale.ROOT) + "%";

            spec = spec.and((root, query, cb) ->
                    cb.or(
                            cb.like(cb.lower(root.get("name")), pattern),
                            cb.like(cb.lower(root.get("sku")), pattern)
                    )
            );
        }

        if (categoryId != null) {
            spec = spec.and((root, query, cb) ->
                    cb.equal(
                            root.get("category").get("id"),
                            categoryId
                    )
            );
        }

        if (active != null) {
            spec = spec.and((root, query, cb) ->
                    cb.equal(root.get("active"), active)
            );
        }

        return productRepository.findAll(spec, pageable)
                .map(this::toResponse);
    }
    private Product getProduct(Long id) {

        return productRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Product not found: " + id
                        )
                );
    }

    private Category getActiveCategory(Long id) {

        Category category = categoryRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Category not found: " + id
                        )
                );

        if (!category.isActive()) {
            throw new IllegalArgumentException(
                    "Category is inactive"
            );
        }

        return category;
    }

    private ProductResponse toResponse(Product p) {

        return new ProductResponse(
                p.getId(),
                p.getSku(),
                p.getName(),
                p.getDescription(),
                p.getCategory().getId(),
                p.getCategory().getName(),
                p.getUnit(),
                p.getReorderThreshold(),
                p.isActive(),
                p.getCreatedAt(),
                p.getUpdatedAt()
        );
    }
}