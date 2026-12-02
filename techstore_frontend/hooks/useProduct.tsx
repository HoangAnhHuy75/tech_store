import { useCallback, useState } from "react";
import { findAll, findById, type Product } from "@/services/productService";

export default function useProduct() {
    const [products, setProducts] = useState<Product[]>([]);
    const [product, setProduct] = useState<Product | null>(null);
    const [isLoadingProduct, setIsLoadingProduct] = useState(false);
    const [productError, setProductError] = useState<string | null>(null);

    const fetchProducts = useCallback(async () => {
        try {
            const response = await findAll();
            setProducts(response);
        } catch (error) {
            console.error("Lỗi khi lấy danh sách sản phẩm:", error);
        }
    }, []);

    const fetchProductById = useCallback(async (id: number) => {
        setIsLoadingProduct(true);
        setProductError(null);
        try {
            const response = await findById(id);
            setProduct(response);
            return response;
        } catch (detailError) {
            // Older backend deployments may not yet expose GET /products/{id}.
            // Fall back to the list endpoint so the product page remains usable.
            try {
                const allProducts = await findAll();
                const foundProduct = allProducts.find((item: Product) => item.id === id) ?? null;
                setProduct(foundProduct);
                if (!foundProduct) setProductError("Không tìm thấy sản phẩm.");
                return foundProduct;
            } catch (listError) {
                console.error("Không thể tải chi tiết sản phẩm:", detailError, listError);
                setProduct(null);
                setProductError("Không thể tải thông tin sản phẩm. Vui lòng thử lại.");
                return null;
            }
        } finally {
            setIsLoadingProduct(false);
        }
    }, []);

    return { products, fetchProducts, product, isLoadingProduct, productError, fetchProductById };
}
