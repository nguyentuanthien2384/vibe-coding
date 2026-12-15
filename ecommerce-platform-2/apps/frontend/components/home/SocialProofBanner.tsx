export const SocialProofBanner = () => {
  return (
    <div className="bg-primary-fixed py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 border border-primary/10">
      <span className="material-symbols-outlined text-primary text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>
        local_fire_department
      </span>
      <span className="text-xs md:text-sm font-bold text-on-primary-fixed-variant uppercase tracking-wider">
        Hơn 500+ anh em dev đã nạp năng lượng tại đây!
      </span>
    </div>
  );
};
