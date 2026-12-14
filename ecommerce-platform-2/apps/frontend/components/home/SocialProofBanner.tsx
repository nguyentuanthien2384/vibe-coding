export const SocialProofBanner = () => {
  return (
    <div className="bg-primary-fixed py-4 rounded-xl flex items-center justify-center gap-3 border border-primary/10">
      <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
        local_fire_department
      </span>
      <span className="text-sm font-bold text-on-primary-fixed-variant uppercase tracking-wider">
        Hơn 500+ anh em dev đã nạp năng lượng tại đây!
      </span>
    </div>
  );
};
