import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtDecode } from 'jwt-decode';

// Các đường dẫn công khai (không cần token)
const publicPaths = ['/sign-in', '/sign-up', '/recover'];

interface DecodedToken {
    userId: string;
    role: string;
}

export async function proxy(request: NextRequest) {
    const token = request.cookies.get('token');
    const pathname = request.nextUrl.pathname;

    // Nếu đã đăng nhập (có token) và đang cố truy cập public paths → redirect về home
    if (token && publicPaths.includes(pathname)) {
        return NextResponse.redirect(new URL('/', request.url));
    }

    // Nếu chưa đăng nhập (không token) và đang cố truy cập protected paths (bất kỳ path nào ngoài public) → redirect về /sign-in
    // Điều này bảo vệ TẤT CẢ các đường dẫn khác (/ , /admin, /profile, v.v.)
    if (!token && !publicPaths.includes(pathname)) {
        return NextResponse.redirect(new URL('/sign-in', request.url));
    }

    // Nếu có token, kiểm tra token hợp lệ và role-based access (cho /admin)
    if (token) {
        try {
            const decoded = jwtDecode<DecodedToken>(token.value);

            // Chỉ admin mới được vào /admin (và sub-paths)
            if (pathname.startsWith('/admin')) {
                if (decoded.role !== 'admin') {
                    return NextResponse.redirect(new URL('/', request.url));
                }
            }
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (error) {
            // Token invalid/expired → coi như chưa đăng nhập, redirect /sign-in
            return NextResponse.redirect(new URL('/sign-in', request.url));
        }
    }

    // Tất cả OK → cho phép tiếp tục
    return NextResponse.next();
}

// Matcher: Áp dụng middleware cho TẤT CẢ các route động (trừ API, static files để tối ưu)
export const config = {
    matcher: [
        // Pattern chung: Match mọi path trừ API và static assets
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
