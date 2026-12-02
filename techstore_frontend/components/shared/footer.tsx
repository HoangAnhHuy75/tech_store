import Link from "next/link";
import { Label } from "../ui/label";

export default function Footer() {
    return (
        <footer className="bg-blue-950 text-gray-400">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

                    {/* Logo */}
                    <div>
                        <Label className="text-2xl font-bold text-white">
                            Tech <span className="text-blue-400">Store</span>
                        </Label>

                        <p className="mt-4 max-w-xs text-sm leading-6">
                            Cung cấp các sản phẩm công nghệ chính hãng,
                            giúp bạn lựa chọn thiết bị phù hợp với nhu cầu.
                        </p>
                    </div>

                    {/* Danh mục sản phẩm */}
                    <div>
                        <h3 className="mb-4 font-semibold text-white">
                            Danh mục sản phẩm
                        </h3>

                        <div className="flex flex-col gap-3 text-sm">
                            <Link href="/products" className="hover:text-blue-400">
                                Laptop
                            </Link>
                            <Link href="/products" className="hover:text-blue-400">
                                Chuột máy tính
                            </Link>
                            <Link href="/products" className="hover:text-blue-400">
                                Tai nghe
                            </Link>
                            <Link href="/products" className="hover:text-blue-400">
                                Màn hình
                            </Link>
                        </div>
                    </div>

                    {/* Hỗ trợ */}
                    <div>
                        <h3 className="mb-4 font-semibold text-white">
                            Hỗ trợ khách hàng
                        </h3>

                        <div className="flex flex-col gap-3 text-sm">
                            <Link href="/products" className="hover:text-blue-400">
                                Mua sắm
                            </Link>
                            <span>Hướng dẫn đặt hàng</span>
                            <span>Chính sách giao hàng</span>
                            <span>Chính sách đổi trả</span>
                        </div>
                    </div>

                    {/* Thông tin cửa hàng */}
                    <div>
                        <h3 className="mb-4 font-semibold text-white">
                            Về TechStore
                        </h3>

                        <div className="flex flex-col gap-3 text-sm">
                            <span>Giới thiệu cửa hàng</span>
                            <span>Thông tin liên hệ</span>
                            <span>Chính sách bảo mật</span>
                            <span>Điều khoản sử dụng</span>
                        </div>
                    </div>
                </div>

                <div className="mt-10 border-t border-slate-800 pt-6 text-center text-sm">
                    <p>
                        © {new Date().getFullYear()} TechStore. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}