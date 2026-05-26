const StatCards = ({ stats, variant = 'default' }) => {
  const getCards = () => {
    if (variant === 'monthly') {
      return [
        {
          key: 'month',
          label: 'Month',
          value: stats.month,
          bgColor: 'from-sky-50 to-sky-100',
          borderColor: 'border-sky-200',
          textColor: 'text-sky-600',
          iconBgColor: 'bg-sky-600',
          icon: (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          )
        },
        {
          key: 'mostVisitedStrand',
          label: 'Most Visited Strand',
          value: stats.mostVisitedStrand || 'N/A',
          subValue: 'Highest attendance',
          bgColor: 'from-amber-50 to-amber-100',
          borderColor: 'border-amber-200',
          textColor: 'text-amber-600',
          iconBgColor: 'bg-amber-600',
          icon: (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          )
        },
        {
          key: 'topStudent',
          label: 'Top Student Visitor',
          value: stats.topStudent || 'N/A',
          subValue: stats.topStudentSub || 'Most visits',
          bgColor: 'from-rose-50 to-rose-100',
          borderColor: 'border-rose-200',
          textColor: 'text-rose-600',
          iconBgColor: 'bg-rose-600',
          icon: (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          )
        }
      ];
    }

    if (variant === 'daily') {
      return [
        {
          key: 'date',
          label: 'Date',
          value: stats.date,
          bgColor: 'from-sky-50 to-sky-100',
          borderColor: 'border-sky-200',
          textColor: 'text-sky-600',
          iconBgColor: 'bg-sky-600',
          icon: (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          )
        },
        {
          key: 'totalRecords',
          label: 'Total Records',
          value: stats.totalRecords,
          subValue: stats.totalRecordsSub || 'Attendance records',
          bgColor: 'from-rose-50 to-rose-100',
          borderColor: 'border-rose-200',
          textColor: 'text-rose-600',
          iconBgColor: 'bg-rose-600',
          icon: (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          )
        },
        {
          key: 'mostVisitedStrand',
          label: 'Most Visited Strand',
          value: stats.mostVisitedStrand || 'N/A',
          subValue: 'Highest attendance',
          bgColor: 'from-amber-50 to-amber-100',
          borderColor: 'border-amber-200',
          textColor: 'text-amber-600',
          iconBgColor: 'bg-amber-600',
          icon: (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          )
        },
        {
          key: 'topStudent',
          label: 'Top Student Visitor',
          value: stats.topStudent || 'N/A',
          subValue: stats.topStudentSub || 'Most visits',
          bgColor: 'from-purple-50 to-purple-100',
          borderColor: 'border-purple-200',
          textColor: 'text-purple-600',
          iconBgColor: 'bg-purple-600',
          icon: (
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          )
        }
      ];
    }

    return [];
  };

  const cards = getCards();
  const gridCols = cards.length === 4 ? 'grid-cols-1 md:grid-cols-4' : 'grid-cols-1 md:grid-cols-3';

  return (
    <div className={`grid ${gridCols} gap-4`}>
      {cards.map((card) => (
        <div
          key={card.key}
          className={`bg-gradient-to-br ${card.bgColor} rounded-lg border ${card.borderColor} shadow-sm p-4 hover:shadow-md transition-shadow`}
        >
          <div className="flex items-center justify-between mb-2">
            <div className={`text-xs font-bold ${card.textColor} uppercase tracking-wider`}>
              {card.label}
            </div>
            <div className={`w-9 h-9 rounded-lg ${card.iconBgColor} flex items-center justify-center`}>
              {card.icon}
            </div>
          </div>
          <div className="text-xl md:text-2xl font-bold text-gray-900">
            {card.value}
          </div>
          {card.subValue && (
            <div className="text-xs text-gray-600 mt-1">{card.subValue}</div>
          )}
        </div>
      ))}
    </div>
  );
};

export default StatCards;