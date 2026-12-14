import React from 'react';
import Button from '@/components/ui/Button';

interface UserInfoCardProps {
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  onEdit: () => void;
}

const UserInfoCard: React.FC<UserInfoCardProps> = ({ fullName, email, phone, onEdit }) => {
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <section className="bg-surface-container-lowest rounded-3xl p-10 shadow-xl shadow-black/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32"></div>
      <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
        <div className="w-32 h-32 rounded-full bg-primary flex items-center justify-center text-white text-4xl font-extrabold shadow-2xl shadow-primary/20">
          {getInitials(fullName)}
        </div>
        <div className="text-center md:text-left">
          <h1 className="text-3xl font-extrabold text-on-surface mb-2 tracking-tight">{fullName}</h1>
          <div className="space-y-1">
            <p className="flex items-center justify-center md:justify-start gap-2 text-outline font-medium">
              <span className="material-symbols-outlined text-sm">mail</span>
              {email}
            </p>
            <p className="flex items-center justify-center md:justify-start gap-2 text-outline font-medium">
              <span className="material-symbols-outlined text-sm">call</span>
              {phone}
            </p>
          </div>
        </div>
      </div>
      <button 
        onClick={onEdit}
        className="px-8 py-3 rounded-full border-2 border-primary text-primary font-bold hover:bg-primary hover:text-white transition-all duration-300 z-10 scale-100 hover:scale-105 active:scale-95"
      >
        Chỉnh sửa thông tin
      </button>
    </section>
  );
};

export default UserInfoCard;
