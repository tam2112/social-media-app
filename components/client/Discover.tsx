'use client';

import { Search, X } from 'lucide-react';
import UserCard from './helper/UserCard';
import { useUserStore } from '@/store/user';
import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { useGlobalLoadingStore } from '@/store/loading';
import Loading from './helper/Loading';
import ScrollToTop from './helper/ScrollToTop';

export default function Discover() {
    const { isLoading: globalLoading } = useGlobalLoadingStore();
    const { users, fetchUsers } = useUserStore();

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const currentUserId = Cookies.get('userId');
    const [searchTerm, setSearchTerm] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [filteredUsers, setFilteredUsers] = useState(users);

    // Cập nhật filteredUsers khi users thay đổi hoặc searchTerm thay đổi
    useEffect(() => {
        if (!users) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setFilteredUsers([]);
            return;
        }

        if (!searchTerm.trim()) {
            // Nếu không có từ khóa → hiển thị tất cả (trừ bản thân)
            setFilteredUsers(users.filter((u) => u.id !== currentUserId));
            return;
        }

        const lowerSearch = searchTerm.toLowerCase().trim();

        const result = users.filter((user) => {
            if (user.id === currentUserId) return false;

            return (
                user.fullName?.toLowerCase().includes(lowerSearch) ||
                user.username?.toLowerCase().includes(lowerSearch) ||
                user.bio?.toLowerCase().includes(lowerSearch) ||
                user.location?.toLowerCase().includes(lowerSearch)
            );
        });

        setFilteredUsers(result);
    }, [users, searchTerm, currentUserId]);

    // Xử lý khi nhấn Enter
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            setSearchTerm(searchInput); // Chỉ lúc này mới cập nhật từ khóa tìm kiếm
        }
    };

    const handleClearSearch = () => {
        setSearchInput('');
        setSearchTerm(''); // Reset kết quả về ban đầu
    };

    return (
        <>
            <div
                id="discover-scroll-container"
                className="relative h-full overflow-y-scroll bg-linear-to-b from-slate-50 to-white"
            >
                <div className="max-w-6xl mx-auto p-6">
                    {/* title */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">Discover People</h1>
                        <p className="text-slate-600">Connect with amazing people and grow your network</p>
                    </div>
                    {/* search */}
                    <div className="mb-8 shadow-md rounded-md border border-slate-200/60 bg-white/80">
                        <div className="p-6">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 size-5" />
                                <input
                                    type="text"
                                    placeholder="Search people by name, username, bio, or location..."
                                    className="pl-10 sm:pl-12 py-2 w-full border border-gray-200 rounded-md max-sm:text-sm"
                                    value={searchInput}
                                    onChange={(e) => setSearchInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                />
                                {/* Nút xóa */}
                                {searchInput && (
                                    <button
                                        onClick={handleClearSearch}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                                    >
                                        <X size={20} />
                                    </button>
                                )}
                            </div>
                            {/* Hiển thị số kết quả tìm được */}
                            {searchTerm.trim() && (
                                <p className="mt-3 text-sm text-slate-600">
                                    Found <span className="font-medium text-indigo-600">{filteredUsers?.length}</span>{' '}
                                    {filteredUsers?.length === 1 ? 'person' : 'people'}
                                    {filteredUsers?.length === 0 && ' matching your search'}
                                </p>
                            )}
                        </div>
                    </div>
                    {/* user cards */}
                    <div className="flex flex-wrap gap-6">
                        {filteredUsers && filteredUsers.length > 0 ? (
                            filteredUsers.map((user) => <UserCard key={user.id} user={user} fetchUsers={fetchUsers} />)
                        ) : (
                            <div className="col-span-full text-center py-12">
                                <p className="text-slate-500 text-lg">
                                    {searchTerm.trim()
                                        ? 'No people found matching your search.'
                                        : 'No users available.'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            {globalLoading && <Loading />}
            <ScrollToTop containerId="discover-scroll-container" />
        </>
    );
}
