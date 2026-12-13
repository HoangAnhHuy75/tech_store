import { getImageByProductId, ImageResponse } from "@/services/imageService";
import { useCallback, useState } from "react";

export default function useImage() {
    const [images, setImages] = useState<ImageResponse[]>([]);

    const fetchImageByProductId = useCallback(async (productId: number) => {
        try {
            const response = await getImageByProductId(productId);
            setImages(response);
        } catch (error) {
            console.log("Lỗi", error)
        }
    }, [])

    return { images, fetchImageByProductId };
}