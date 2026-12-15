import React from 'react';

interface QuickStatsProps {
  orderCount: number;
  points: number;
  vouchers: number;
}

const QuickStats: React.FC<QuickStatsProps> = ({ orderCount, points, vouchers }) => {
  const stats = [
    { label: 'Đơn hàng', value: orderCount, color: 'primary' },
    { label: 'Điểm tích lũy', value: points > 1000 ? `${(points/1000).toFixed(1)}k` : points, color: 'secondary' },
    { label: 'Voucher', value: vouchers < 10 ? `0${vouchers}` : vouchers, color: 'tertiary' },
  ];

  const colorMap = {
    primary: 'bg-primary/5 border-primary/10 text-primary',
    secondary: 'bg-secondary/5 border-secondary/10 text-secondary',
    tertiary: 'bg-tertiary/5 border-tertiary/10 text-tertiary',
  };

  return (
    <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {stats.map((stat) => (
        <div 
          key={stat.label}
          className={`${colorMap[stat.color as keyof typeof colorMap]} rounded-2xl p-4 border flex flex-col items-center text-center`}
        >

          <span className="text-2xl font-extrabold mb-0.5">{stat.value}</span>
          <span className="text-xs font-bold text-outline uppercase tracking-wider">{stat.label}</span>
        </div>
      ))}
    </section>
  );
};

export default QuickStats;
