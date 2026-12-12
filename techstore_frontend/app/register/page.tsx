import Link from "next/link";
import RegisterForm from "@/components/auth/registerForm";

export default function RegisterPage() {
  return (
    <div className="h-screen w-screen flex justify-center items-center bg-slate-100">
      <div className="sm:shadow-xl sm:w-100 p-8 bg-white rounded-xl">

        <h1 className="font-semibold flex justify-center text-3xl">Tạo tài khoản</h1>

        <p className="text-sm flex justify-center opacity-50 mt-1">Nhập thông tin bên dưới để tạo tài khoản</p>

        <RegisterForm />

        <p className="text-center text-sm">
          Bạn đã có tài khoản?{" "}
          <Link className="text-indigo-500 hover:underline" href="/login">
            Đăng nhập
          </Link>
        </p>

      </div>
    </div>
  );
}