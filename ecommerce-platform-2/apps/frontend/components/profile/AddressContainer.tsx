'use client';

import React, { useState, useEffect } from 'react';
import ProfileSidebar from './ProfileSidebar';
import AddressItem from './AddressItem';
import AddressModal from './AddressModal';
import { Address, CreateAddressPayload } from '@/lib/types';
import { fetchAddresses, createAddress, updateAddress, deleteAddress, setDefaultAddress } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import ChangePasswordModal from './ChangePasswordModal';

const AddressContainer: React.FC = () => {
  const router = useRouter();
  const { user: authUser, isLoading: authLoading, logout } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const loadAddresses = async () => {
    setIsLoading(true);
    try {
      const data = await fetchAddresses();
      setAddresses(data);
    } catch (error) {
      console.error('Fetch addresses error:', error);
      toast.error('Không thể tải danh sách địa chỉ');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!authUser) {
      router.push('/login');
      return;
    }
    loadAddresses();
  }, [authLoading, authUser, router]);

  const handleCreate = async (payload: CreateAddressPayload) => {
    try {
      await createAddress(payload);
      toast.success('Đã thêm địa chỉ mới');
      loadAddresses();
    } catch (error: any) {
      toast.error(error.message || 'Lỗi khi thêm địa chỉ');
      throw error;
    }
  };

  const handleUpdate = async (payload: CreateAddressPayload) => {
    if (!editingAddress) return;
    try {
      await updateAddress(editingAddress.id, payload);
      toast.success('Đã cập nhật địa chỉ');
      loadAddresses();
    } catch (error: any) {
      toast.error(error.message || 'Lỗi khi cập nhật địa chỉ');
      throw error;
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa địa chỉ này?')) return;
    try {
      await deleteAddress(id);
      toast.success('Đã xóa địa chỉ');
      loadAddresses();
    } catch (error: any) {
      toast.error(error.message || 'Lỗi khi xóa địa chỉ');
    }
  };

  const handleSetDefault = async (id: number) => {
    try {
      await setDefaultAddress(id);
      toast.success('Đã đặt làm mặc định');
      loadAddresses();
    } catch (error: any) {
      toast.error(error.message || 'Lỗi khi thiết lập mặc định');
    }
  };

  const openAddModal = () => {
    setEditingAddress(null);
    setIsModalOpen(true);
  };

  const openEditModal = (address: Address) => {
    setEditingAddress(address);
    setIsModalOpen(true);
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Đã đăng xuất');
  };

  if (isLoading && addresses.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
      </div>
    );
  }

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 lg:px-6 py-6 flex flex-col md:flex-row gap-6">
      <ProfileSidebar 
        userName={authUser?.fullName || ''} 
        onLogout={handleLogout} 
        onChangePassword={() => setIsChangePasswordModalOpen(true)}
        activeTab="address" 
      />

      <div className="flex-1 min-w-0 flex flex-col gap-5">
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap justify-between items-center gap-3 px-1">
            <div>
              <h2 className="text-xl md:text-2xl font-black text-on-surface tracking-tight">Địa chỉ nhận hàng</h2>
              <p className="text-xs md:text-sm text-outline font-medium mt-0.5">Quản lý các địa chỉ giao hàng của bạn</p>
            </div>
            <button 
              onClick={openAddModal}
              className="flex items-center gap-1.5 px-4 py-2 bg-primary text-white rounded-xl font-bold hover:shadow-lg hover:shadow-primary/20 transition-all uppercase tracking-wider text-xs"
            >
              <span className="material-symbols-outlined text-lg">add</span>
              Thêm địa chỉ mới
            </button>
          </div>

          {addresses.length > 0 ? (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {addresses.map(address => (
                <AddressItem 
                  key={address.id} 
                  address={address} 
                  onEdit={openEditModal}
                  onDelete={handleDelete}
                  onSetDefault={handleSetDefault}
                />
              ))}
            </div>
          ) : (
            <div className="bg-surface-container-lowest rounded-3xl p-16 text-center border border-dashed border-outline-variant/30 flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-surface-container flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-outline/30 text-5xl">location_off</span>
              </div>
              <h3 className="text-xl font-bold text-on-surface mb-2">Chưa có địa chỉ nào</h3>
              <p className="text-outline font-medium max-w-xs mx-auto mb-8">Bạn cần thêm địa chỉ để chúng tôi có thể giao hàng đến tận tay bạn.</p>
              <button 
                onClick={openAddModal}
                className="px-8 py-3.5 bg-surface-container text-on-surface font-black rounded-2xl hover:bg-surface-container-high transition-all"
              >
                Thêm địa chỉ ngay
              </button>
            </div>
          )}
        </section>
      </div>

      <AddressModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={editingAddress ? handleUpdate : handleCreate}
        initialData={editingAddress}
        title={editingAddress ? 'Chỉnh sửa địa chỉ' : 'Thêm địa chỉ mới'}
      />

      <ChangePasswordModal
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
      />
    </div>
  );
};

export default AddressContainer;
