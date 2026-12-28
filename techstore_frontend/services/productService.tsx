import apiClient from "@/lib/axios";

export interface ProductResponse {
    id: number,
    name: string,
    price: number | null,
    quantity: number,
    isActive: boolean,
    urlImage: string,
    specifications?: ProductSpecificationResponse[],
    category: {
        id: number,
        name: string,
        parent: {id: number, name: string} | null
    };
}

export interface ProductSpecificationResponse {
    id: number;
    name: string;
    value: string;
    unit: string;
}

export interface ProductRequest {
    name: string,
    price: number,
    quantity: number,
    categoryId: number,
    productSpecificationRequests: {
        specificationId: number;
        value: string;
    }[];
}

export const updateProduct = async (id: number, data: ProductRequest) => {
    const response = await apiClient.put(`/products/${id}`, data);
    return response.data;
};

export const deleteProduct = async (id: number) => {
    const response = await apiClient.delete(`/products/${id}`);
    return response.data;
};

export const findAll = async () => {
    const response = await apiClient.get("/products");
    return response.data.result;
};

export const findById = async (id: number) => {
    const response = await apiClient.get(`/products/${id}`);
    return response.data.result;
};

export const createProduct = async (data: ProductRequest) => {
    const response = await apiClient.post("/products",data);
    return response.data;
}
