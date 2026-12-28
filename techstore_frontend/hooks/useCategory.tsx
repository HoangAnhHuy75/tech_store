import { useCallback, useState } from "react";
import { findAll, findByParentId } from "@/services/categoryService";
import { findByParentIdIsNull } from "@/services/categoryService";
export interface CategoryOption {
    id: number;
    name: string;
    parent: CategoryOption | null;
}

export default function useCategory() {
    const [categories, setCategories] = useState<CategoryOption[]>([]);
    const [categoriesParent, setCategoriesParent] = useState<CategoryOption[]>([]);
    const [categoriesChildren, setCategoriesChildren] = useState<CategoryOption[]>([]);

    const fetchCategories = useCallback(async () => {
        try {
            const response = await findAll();
            setCategories(response);
        } catch (error) {
            console.error("Lỗi khi lấy danh sách category:", error);
        }
    }, []);

    const fetchCategoriesChildren = useCallback(async (id: number) => {
        try {
            const response = await findByParentId(id);
            setCategoriesChildren(response);
        } catch (error) {
            console.error("Lỗi khi lấy danh sách category:", error);
        }
    }, []);

    const fetchCategoriesParent = useCallback(async () => {
        try {
            const response = await findByParentIdIsNull();
            setCategoriesParent(response);
        } catch (error) {
            console.log("Lỗi không thể lấy", error)
        }
    },[])

    return { categories, fetchCategories, categoriesParent, fetchCategoriesParent, categoriesChildren, setCategoriesChildren, fetchCategoriesChildren};
}
