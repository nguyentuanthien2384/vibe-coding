import Link from 'next/link';

interface FooterProps {
  siteName?: string;
  copyright?: string;
  menu?: Array<{ label: string; url: string }>;
  contact?: {
    hotline?: string;
    email?: string;
    address?: string;
  };
  social?: {
    facebook_url?: string;
    instagram_url?: string;
    twitter_url?: string;
  };
}

export const Footer = ({ 
  siteName, 
  copyright, 
  menu = [],
  contact,
  social
}: FooterProps) => {
  const displaySiteName = siteName || "TechBite";
  const displayCopyright = copyright || "© 2026 TechBite. All rights reserved.";
  return (
    <footer className="w-full bg-slate-50 dark:bg-slate-950 mt-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4 lg:px-6 py-10 max-w-7xl mx-auto">
        {/* Contact */}
        <div className="flex flex-col gap-3.5">
          <h4 className="font-headline font-bold text-gray-900 dark:text-white uppercase text-xs tracking-widest">THÔNG TIN LIÊN HỆ</h4>
          <div className="flex flex-col gap-2.5 text-sm text-gray-600 dark:text-gray-400 font-body">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-secondary" style={{ fontSize: '18px' }}>call</span>
              <span className="font-medium">Hotline: {contact?.hotline || "1900 6789"}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-secondary" style={{ fontSize: '18px' }}>mail</span>
              <span className="font-medium">Email: {contact?.email || "cskh@techbite.vn"}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="material-symbols-outlined text-secondary" style={{ fontSize: '18px' }}>location_on</span>
              <span className="font-medium leading-relaxed">{contact?.address || "Toà nhà Bitexco, Q.1, TP.HCM"}</span>
            </div>
          </div>

          {/* Social Icons */}
          <div className="flex items-center gap-3 mt-1">
            {social?.facebook_url && (
              <a href={social.facebook_url} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-blue-600/10 flex items-center justify-center text-sm text-blue-600 hover:bg-blue-600 hover:text-white transition-all">
                <i className="fa-brands fa-facebook-f"></i>
              </a>
            )}
            {social?.instagram_url && (
              <a href={social.instagram_url} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-pink-600/10 flex items-center justify-center text-sm text-pink-600 hover:bg-pink-600 hover:text-white transition-all">
                <i className="fa-brands fa-instagram"></i>
              </a>
            )}
            {social?.twitter_url && (
              <a href={social.twitter_url} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-full bg-sky-500/10 flex items-center justify-center text-sm text-sky-500 hover:bg-sky-500 hover:text-white transition-all">
                <i className="fa-brands fa-twitter"></i>
              </a>
            )}
          </div>
        </div>

        {/* Footer Menu */}
        <div className="flex flex-col gap-3.5">
          <h4 className="font-headline font-bold text-gray-900 dark:text-white uppercase text-xs tracking-widest">LIÊN KẾT</h4>
          <ul className="flex flex-col gap-2.5 text-sm text-gray-600 dark:text-gray-400">
            {menu.length > 0 ? (
              menu.map((item, index) => (
                <li key={index}>
                  <Link className="hover:text-blue-600 transition-colors font-medium" href={item.url}>
                    {item.label}
                  </Link>
                </li>
              ))
            ) : (
              <>
                <li><Link className="hover:text-blue-600 transition-colors font-medium" href="#">Chính sách bảo hành</Link></li>
                <li><Link className="hover:text-blue-600 transition-colors font-medium" href="#">Điều khoản dịch vụ</Link></li>
                <li><Link className="hover:text-blue-600 transition-colors font-medium" href="#">Chính sách bảo mật thông tin</Link></li>
              </>
            )}
          </ul>
        </div>

        {/* App Links */}
        <div className="flex flex-col gap-3.5">
          <h4 className="font-headline font-bold text-gray-900 dark:text-white uppercase text-xs tracking-widest">TẢI ỨNG DỤNG</h4>
          <div className="flex flex-col gap-2.5">
            <button className="flex items-center justify-center gap-2.5 bg-inverse-surface text-inverse-on-surface px-4 py-2 rounded-xl hover:opacity-90 transition-all border border-outline/20">
              <span className="material-symbols-outlined text-[20px]">ios</span>
              <div className="text-left">
                <p className="text-[10px] uppercase opacity-70 leading-tight">Download on the</p>
                <p className="text-xs font-bold">App Store</p>
              </div>
            </button>
            <button className="flex items-center justify-center gap-2.5 bg-inverse-surface text-inverse-on-surface px-4 py-2 rounded-xl hover:opacity-90 transition-all border border-outline/20">
              <span className="material-symbols-outlined text-[20px]">play_arrow</span>
              <div className="text-left">
                <p className="text-[10px] uppercase opacity-70 leading-tight">Get it on</p>
                <p className="text-xs font-bold">Google Play</p>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="w-full py-5 border-t border-surface-variant/20 flex flex-col items-center justify-center gap-2">
        <span className="text-base font-bold text-blue-600">{displaySiteName}</span>
        <p className="text-gray-600 dark:text-gray-400 uppercase font-bold text-[11px] tracking-widest">{displayCopyright}</p>
      </div>
    </footer>
  );
};
