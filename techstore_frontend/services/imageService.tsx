import apiClient from "@/lib/axios"

export interface ImageResponse {
    id: number,
    urlImage: string
}

export const createImages = async (data: FormData) => {
    const response = await apiClient.post("/images", data, {
        headers: { "Content-Type": "multipart/form-data" }
    });
    return response.data;
}

export const deleteImage = async (id: number) => {
    const response = await apiClient.delete(`/images/${id}`)
    return response.data;
}

export const getImageByProductId = async (productId: number) => {
    const response = await apiClient.get(`/images/${productId}`);
    return response.data.result as ImageResponse[];
}