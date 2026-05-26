import { Search, ChevronDown } from 'lucide-react';

const FilterPanel = ({
  searchTerm,
  onSearchChange,
  onClearSearch,
  searchPlaceholder = "Search by name or student ID...",
  searchLoading = false,
  searchInputRef = null,
  filterGrade,
  onFilterGradeChange,
  filterStrand,
  onFilterStrandChange,
  filterStatus,
  onFilterStatusChange,
  yearOptions = [],
  strandOptions = [],
  statusOptions = [],
  showStatusFilter = true,
  customFilters = [],
}) => {
  return (
    <div className="bg-white rounded-md border border-gray-200 shadow-sm p-4">
      <div className="flex flex-wrap gap-3 items-center">
        {/* Search - takes more space */}
        <div className="flex-1 min-w-64">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={onSearchChange}
              className="w-full pl-9 pr-9 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
            />
            {searchTerm && (
              <button
                onClick={onClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                title="Clear search"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
            {searchLoading && (
              <div className="absolute right-10 top-1/2 -translate-y-1/2">
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-gray-500"></div>
              </div>
            )}
          </div>
        </div>

        {/* Year Filter */}
        <div className="w-32">
          <div className="relative">
            <select
              value={filterGrade}
              onChange={(e) => onFilterGradeChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent appearance-none bg-white text-sm font-medium cursor-pointer pr-8"
              title="Filter by year"
            >
              <option value="">All Years</option>
              {yearOptions.map((grade) => (
                <option key={grade} value={grade}>
                  {grade}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600 pointer-events-none" />
          </div>
        </div>

        {/* Strand Filter */}
        <div className="w-32">
          <div className="relative">
            <select
              value={filterStrand}
              onChange={(e) => onFilterStrandChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent appearance-none bg-white text-sm font-medium cursor-pointer pr-8"
              title="Filter by strand"
            >
              <option value="">All Strands</option>
              {strandOptions.map((strand) => (
                <option key={strand} value={strand}>
                  {strand}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600 pointer-events-none" />
          </div>
        </div>

        {/* Status Filter */}
        {showStatusFilter && (
          <div className="w-32">
            <div className="relative">
              <select
                value={filterStatus || ''}
                onChange={(e) => onFilterStatusChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent appearance-none bg-white text-sm font-medium cursor-pointer pr-8"
                title="Filter by status"
              >
                <option value="">All Status</option>
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600 pointer-events-none" />
            </div>
          </div>
        )}

        {/* Custom Filters */}
        {customFilters.map((filter) => (
          <div key={filter.key} className="w-32">
            {filter.type === 'date' ? (
              <div className="relative">
                {filter.icon && (
                  <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                    {filter.icon}
                  </div>
                )}
                <input
                  type="date"
                  value={filter.value}
                  onChange={filter.onChange}
                  max={filter.max}
                  className={`w-full ${filter.icon ? 'pl-9' : 'px-3'} py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm`}
                  title={filter.label}
                />
              </div>
            ) : filter.type === 'select' ? (
              <div className="relative">
                <select
                  value={filter.value}
                  onChange={filter.onChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent appearance-none bg-white text-sm font-medium cursor-pointer pr-8"
                  title={filter.label}
                >
                  {filter.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600 pointer-events-none" />
              </div>
            ) : (
              <input
                type={filter.type || 'text'}
                value={filter.value}
                onChange={filter.onChange}
                placeholder={filter.placeholder}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
                title={filter.label}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FilterPanel;