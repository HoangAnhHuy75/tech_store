"use client";
import { useEffect, useState } from "react";
import { Label } from "../ui/label";
import Image from "next/image";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { createProduct, updateProduct, ProductResponse } from "@/services/productService";
import useCategory from "@/hooks/useCategory";
import useSpecification from "@/hooks/useSpecification";
import { productSchema } from "@/lib/validations/product";
import z from "zod";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createImages, deleteImage, ImageResponse } from "@/services/imageService";
import useImage from "@/hooks/useImage";
import { toast } from "sonner";

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductFormProps {
    product: ProductResponse | null;
    onSubmit?: () => void;
}

export default function ProductForm({ onSubmit, product }: ProductFormProps) {
    const { categoriesParent, fetchCategoriesParent, categoriesChildren, setCategoriesChildren, fetchCategoriesChildren } = useCategory();
    const { categorySpecifications, setCategorySpecifications, fetchCategorySpecifications } = useSpecification();
    const [imagesUpload, setImagesUpload] = useState<File[]>([]);
    const { images, fetchImageByProductId } = useImage();
    const [deletedImageIds, setDeletedImageIds] = useState<number[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);
    const [selectedParentId, setSelectedParentId] = useState("");

    useEffect(() => {
        if (product) {
            fetchImageByProductId(product.id);
        }
    }, [fetchImageByProductId, product])

    const { register, handleSubmit, reset, setValue, control, formState: { errors, isSubmitting } } = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            name: "",
            price: "",
            quantity: "",
            categoryId: "",
            productSpecificationRequests: [],
        }
    });

    useEffect(() => {
        fetchCategoriesParent();
    }, [fetchCategoriesParent]);

    useEffect(() => {
        if (!product) {
            reset({ name: "", price: "", quantity: "", categoryId: "", productSpecificationRequests: [] });
            // The modal can switch between edit and create while this form stays mounted.
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setSelectedParentId("");
            setCategoriesChildren([]);
            setCategorySpecifications([]);
            setImagesUpload([]);
            setPreviews([]);
            setDeletedImageIds([]);
            return;
        }

        const parentId = product.category.parent?.id;
        setSelectedParentId(parentId?.toString() ?? "");
        reset({
            name: product.name,
            price: product.price?.toString() ?? "",
            quantity: product.quantity.toString(),
            categoryId: product.category.id.toString(),
            productSpecificationRequests: (product.specifications ?? []).map((specification) => ({
                specificationId: specification.id,
                value: specification.value ?? "",
            })),
        });
        setImagesUpload([]);
        setPreviews([]);
        setDeletedImageIds([]);
        if (parentId) {
            void fetchCategoriesChildren(parentId);
            void fetchCategorySpecifications(parentId);
        }
        // These hook methods are recreated on render; adding them would retrigger this product load.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [product, reset, setCategoriesChildren, setCategorySpecifications]);

    useEffect(() => {
        if (!product || !categoriesChildren.some((category) => category.id === product.category.id)) return;
        // The saved value may have been reset before the child options finished loading.
        setValue("categoryId", product.category.id.toString());
    }, [categoriesChildren, product, setValue]);

    // Ẩn ảnh cũ trên UI, lưu ID để khi submit mới xóa thật
    const handleRemoveExistingImage = (imageId: number) => {
        setDeletedImageIds((prev) => [...prev, imageId]);
    };

    // Xóa ảnh mới vừa chọn (chưa upload)
    const handleRemoveNewImage = (index: number) => {
        setImagesUpload((prev) => prev.filter((_, i) => i !== index));
        setPreviews((prev) => {
            URL.revokeObjectURL(prev[index]);
            return prev.filter((_, i) => i !== index);
        });
    };

    useEffect(() => {
        const existingValues = new Map((product?.specifications ?? []).map((specification) => [specification.id, specification.value]));
        setValue("productSpecificationRequests", categorySpecifications.map((specification) => ({
            specificationId: specification.id,
            value: product && selectedParentId === product.category.parent?.id.toString()
                ? existingValues.get(specification.id) ?? ""
                : "",
        })));
    }, [categorySpecifications, product, selectedParentId, setValue]);

    const selectedCategoryId = useWatch({ control, name: "categoryId" });

    const uploadImages = async (files: File[], productId: number) => {
        const formData = new FormData();
        files.forEach((file) => {
            formData.append("files", file);
        });
        formData.append("productId", productId.toString());
        return await createImages(formData);
    };

    const saveProductData = async (data: ProductFormValues) => {
        const productData = {
            name: data.name,
            price: Number(data.price),
            quantity: Number(data.quantity),
            categoryId: Number(data.categoryId),
            productSpecificationRequests: data.productSpecificationRequests.map((specification) => ({
                specificationId: specification.specificationId,
                value: specification.value,
            })
            ),
        };
        return product ? updateProduct(product.id, productData) : createProduct(productData);
    };

    const handleOnSubmit = async (data: ProductFormValues) => {
        if (!product && imagesUpload.length === 0) {
            alert("Vui lòng chọn hình ảnh sản phẩm");
            return;
        }
        const productResponse = await saveProductData(data);
        const expectedCode = product ? 200 : 201;
        if (productResponse?.code !== expectedCode) {
            alert(product ? "Cập nhật sản phẩm thất bại" : "Tạo sản phẩm thất bại");
            return;
        }
        const productId = product?.id ?? productResponse.result.id;

        // Xóa từng ảnh cũ đã bấm × (chỉ chạy khi bấm Cập nhật)
        let deleteFailed = false;
        if (product && deletedImageIds.length > 0) {
            try {
                await Promise.all(deletedImageIds.map((id) => deleteImage(id)));
            } catch (error) {
                console.error("Lỗi khi xóa ảnh cũ:", error);
                deleteFailed = true;
            }
        }

        // Upload các ảnh mới (nếu có)
        let uploadFailed = false;
        if (imagesUpload.length > 0) {
            const imageResponse = await uploadImages(imagesUpload, productId);
            uploadFailed = imageResponse?.code !== 201;
        }

        if (deleteFailed || uploadFailed) {
            toast.error(`${product ? "Cập nhật" : "Tạo"} sản phẩm thất bại`)
        } else {
            toast.success(`${product ? "Cập nhật" : "Tạo"} sản phẩm thành công`);
        }
        onSubmit?.();
    };


    const onChangeSelectParent = (id: number) => {
        setSelectedParentId(id ? id.toString() : "");
        setValue("categoryId", "");
        if (id) {
            fetchCategoriesChildren(id);
            fetchCategorySpecifications(id)
        } else {
            setCategoriesChildren([]);
            setCategorySpecifications([]);
        }
    };

    const onChangeImages = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newFiles = Array.from(e.target.files || []);
        setImagesUpload((prev) => {
            return [...prev, ...newFiles]
        });
        const newPreviews = newFiles.map((file) => URL.createObjectURL(file));
        setPreviews((prev) => [...prev, ...newPreviews]);
    };


    return (
        <form className="scroll-auto" onSubmit={handleSubmit(handleOnSubmit)}>
            <div className="grid grid-cols-1 gap-6 p-4 lg:grid-cols-3">

                <div className="px-2">
                    <h1 className="text-gray-900 flex justify-center pb-4 pt-2 font-bold">THÔNG TIN SẢN PHẨM</h1>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Tên sản phẩm</Label>
                            <Input {...register("name")} />

                            {
                                errors.name && (
                                    <p className="text-red-600 text-sm">{errors.name.message}</p>
                                )
                            }
                        </div>

                        <div className="space-y-2">
                            <Label>Giá sản phẩm</Label>
                            <Input {...register("price")} />
                            {
                                errors.price && (
                                    <p className="text-red-500 text-sm">{errors.price.message}</p>
                                )
                            }
                        </div>

                        <div className="space-y-2">
                            <Label>Danh mục cha</Label>
                            <select value={selectedParentId} onChange={(e) => onChangeSelectParent(Number(e.target.value))} className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm">
                                <option value="">Chọn danh mục cha</option>
                                {categoriesParent.map((category) => (
                                    <option key={category.id} value={category.id}>{category.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <Label>Danh mục con</Label>
                            <select {...register("categoryId")} value={selectedCategoryId} className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm">
                                <option value="">Chọn danh mục con</option>
                                {categoriesChildren.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                            {errors.categoryId && (
                                <p className="text-sm text-red-500">
                                    {errors.categoryId.message}
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label>Số lượng</Label>

                            <Input type="number" {...register("quantity")} />

                            {errors.quantity && (
                                <p className="text-sm text-red-500">
                                    {errors.quantity.message}
                                </p>
                            )}
                        </div>

                    </div>
                </div>

                <div className="px-2 border-t-2 lg:border-t-0 lg:border-l-2">
                    <h1 className="text-gray-900 flex justify-center pb-4 pt-2 font-bold">
                        THÔNG SỐ KỸ THUẬT
                    </h1>

                    <div className="space-y-4">
                        {categorySpecifications.length === 0 && (
                            <p className="text-center">Hãy chọn danh mục cha để thêm thông số kỹ thuật cho sản phẩm</p>
                        )}
                        {categorySpecifications.map((specification, index) => (
                            <div key={specification.id} className="grid grid-cols-3 items-center gap-4">
                                <Label>
                                    {specification.name}
                                </Label>

                                <div className="col-span-2 flex items-center gap-2">
                                    <Input {...register(`productSpecificationRequests.${index}.value`)} />

                                    {specification.unit && (
                                        <span className="text-sm text-gray-500">
                                            {specification.unit}
                                        </span>
                                    )}
                                </div>
                                {errors.productSpecificationRequests?.[index]?.value && (
                                    <p className="col-span-3 text-sm text-red-500">
                                        {errors.productSpecificationRequests[index].value.message}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="px-2 border-t-2 lg:border-t-0 lg:border-l-2">
                    <h1 className="text-gray-900 flex justify-center pb-4 pt-2 font-bold">
                        HÌNH ẢNH SẢN PHẨM
                    </h1>

                    <div className="flex justify-center">
                        <Label htmlFor="product-images" className="cursor-pointer">
                            <Button type="button" asChild>
                                <span>Chọn hình ảnh</span>
                            </Button>
                        </Label>

                        <Input
                            id="product-images"
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={(e) => onChangeImages(e)}
                        />
                    </div>
                    {/* Ảnh cũ từ database (chỉ hiện khi đang chỉnh sửa) */}
                    {/* Ảnh cũ từ database (ẩn các ảnh đã bấm ×) */}
                    {product && images.filter((img) => !deletedImageIds.includes(img.id)).length > 0 && (
                        <div className="mt-4 mx-3">
                            <p className="text-sm font-medium text-gray-600 mb-2">Ảnh hiện tại</p>
                            <div className="grid grid-cols-3 gap-3">
                                {images
                                    .filter((img) => !deletedImageIds.includes(img.id))
                                    .map((img) => (
                                        <div
                                            key={img.id}
                                            className="relative overflow-hidden rounded-xl border border-gray-200 shadow-sm"
                                        >
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveExistingImage(img.id)}
                                                className="absolute top-1 right-1 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-red-500/80 text-xs font-bold text-white hover:bg-red-600"
                                            >
                                                ×
                                            </button>
                                            <Image
                                                width={300}
                                                height={128}
                                                src={img.urlImage}
                                                alt={`product-image-${img.id}`}
                                                className="w-full h-32 object-cover hover:scale-105 transition-transform duration-300"
                                            />
                                        </div>
                                    ))}
                            </div>
                        </div>
                    )}

                    {/* Preview ảnh mới */}
                    {previews.length > 0 && (
                        <div className="mt-4 mx-3">
                            <p className="text-sm font-medium text-gray-600 mb-2">
                                {product ? "Ảnh mới sẽ thêm" : "Ảnh đã chọn"}
                            </p>
                            <div className="grid grid-cols-3 gap-3">
                                {previews.map((url, idx) => (
                                    <div
                                        key={idx}
                                        className="relative overflow-hidden rounded-xl border border-gray-200 shadow-sm"
                                    >
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveNewImage(idx)}
                                            className="absolute top-1 right-1 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-red-500/80 text-xs font-bold text-white hover:bg-red-600"
                                        >
                                            ×
                                        </button>
                                        <Image
                                            width={300}
                                            height={128}
                                            src={url}
                                            alt={`preview-${idx}`}
                                            className="w-full h-32 object-cover hover:scale-105 transition-transform duration-300"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Ảnh mới vừa chọn (preview)
                    {previews.length > 0 && (
                        <div className="mt-4 mx-3">
                            <p className="text-sm font-medium text-gray-600 mb-2">
                                {product ? "Ảnh mới sẽ thêm" : "Ảnh đã chọn"}
                            </p>
                            <div className="grid grid-cols-3 gap-3">
                                {previews.map((url, idx) => (
                                    <div
                                        key={idx}
                                        className="relative overflow-hidden rounded-xl border border-gray-200 shadow-sm"
                                    >
                                        <Image
                                            width={300}
                                            height={128}
                                            src={url}
                                            alt={`preview-${idx}`}
                                            className="w-full h-32 object-cover hover:scale-105 transition-transform duration-300"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )} */}

                    {/* Preview */}
                    {/* {previews.length > 0 && (
                        <div className="grid grid-cols-3 gap-3 mt-3 mx-3">
                            {previews.map((url, idx) => (
                                <div key={idx} className="relative overflow-hidden rounded-xl border border-gray-200 shadow-sm">
                                    <Image width={300} height={50} src={url} alt={`preview-${idx}`} className="w-full h-32 object-cover hover:scale-105 transition-transform duration-300" />
                                </div>
                            ))}
                        </div>
                    )} */}
                </div>
            </div>
            <div className="flex justify-center mt-4">
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Đang lưu..." : product ? "Cập nhật sản phẩm" : "Tạo sản phẩm"}
                </Button>
            </div>
        </form>
    );
}
