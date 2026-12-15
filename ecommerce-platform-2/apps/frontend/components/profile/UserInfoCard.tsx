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
    <section className="bg-surface-container-lowest rounded-2xl p-5 md:p-6 shadow-lg shadow-black/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-5 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-48 h-48 bg-primary/5 rounded-full -mr-24 -mt-24"></div>
      <div className="flex flex-col md:flex-row items-center gap-5 relative z-10">
        <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white text-xl font-extrabold shadow-lg shadow-primary/20">
          {getInitials(fullName)}
        </div>
        <div className="text-center md:text-left">
          <h1 className="text-xl md:text-2xl font-extrabold text-on-surface mb-1 tracking-tight">{fullName}</h1>
          <div className="space-y-0.5 text-sm">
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
        className="px-5 py-2 text-sm rounded-full border-2 border-primary text-primary font-bold hover:bg-primary hover:text-white transition-all duration-300 z-10 scale-100 hover:scale-105 active:scale-95"
      >
        Chỉnh sửa thông tin
      </button>
    </section>
  );
};

export default UserInfoCard;
