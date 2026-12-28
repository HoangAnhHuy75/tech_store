import { useCallback, useState } from "react";
import { findAll, findById, type ProductResponse } from "@/services/productService";

export default function useProduct() {
    const [products, setProducts] = useState<ProductResponse[]>([]);
    const [product, setProduct] = useState<ProductResponse | null>(null);
    const [isLoadingProduct, setIsLoadingProduct] = useState(false);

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
        try {
            const response = await findById(id);
            setProduct(response);
        } catch (err) {
            console.log("Lỗi", err)
        } finally {
            setIsLoadingProduct(false);
        }
    }, []);

    return { products, fetchProducts, product, isLoadingProduct, fetchProductById };
}
