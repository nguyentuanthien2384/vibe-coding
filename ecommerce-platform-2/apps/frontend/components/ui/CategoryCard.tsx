export interface Category {
  id: string;
  name: string;
  icon: string;
  colorClass: string;
}

export const CategoryCard = ({ category }: { category: Category }) => {
  return (
    <div className="group bg-surface-container-lowest rounded-xl p-8 flex flex-col items-center justify-center hover:-translate-y-2 cursor-pointer transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-primary/10 border border-transparent hover:border-primary/20">
      <div className={`w-16 h-16 bg-surface-container-low rounded-full flex items-center justify-center transition-colors ${category.colorClass}`}>
        <span className={`material-symbols-outlined text-3xl ${category.colorClass.replace('bg-', 'text-').replace('-fixed', '').replace('-container', '')}`}>
          {category.icon}
        </span>
      </div>
      <span className={`mt-4 font-bold text-on-surface transition-colors ${category.colorClass.replace('bg-', 'group-hover:text-').replace('-fixed', '').replace('-container', '')}`}>
        {category.name}
      </span>
    </div>
  );
};
