import { ChevronDown } from 'lucide-react';

const DataTable = ({
  columns,
  data,
  actions,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  totalResults,
  emptyMessage = "No records found",
  getRowKey = (row, index) => row.id || index
}) => {
  const totalPages = Math.ceil(totalResults / itemsPerPage);
  const start = (currentPage - 1) * itemsPerPage;

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-300">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-6 py-4 text-left text-xs font-bold text-gray-800 whitespace-nowrap tracking-wider"
                  style={{ width: column.width }}
                >
                  {column.label}
                </th>
              ))}
              {actions && (
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-800 whitespace-nowrap tracking-wider">
                  ACTIONS
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? (
              data.map((row, index) => (
                <tr key={getRowKey(row, index)} className="border-b border-gray-200 hover:bg-gray-100 transition-colors duration-200">
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`px-6 py-3.5 text-sm whitespace-nowrap ${column.cellClassName || 'text-gray-700'}`}
                    >
                      {column.render ? column.render(row[column.key], row) : (row[column.key] || '-')}
                    </td>
                  ))}
                  {actions && (
                    <td className="px-6 py-3.5 text-sm whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        {actions(row)}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length + (actions ? 1 : 0)}
                  className="px-6 py-10 text-center text-gray-400"
                >
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalResults > 0 && (
        <div className="flex items-center justify-between px-6 py-5 border-t border-gray-200 bg-gray-50">
          <div className="text-sm text-gray-600 font-semibold">
            Showing <span className="text-gray-900">{totalResults === 0 ? 0 : start + 1}</span> to{' '}
            <span className="text-gray-900">{Math.min(start + itemsPerPage, totalResults)}</span> of{' '}
            <span className="text-gray-900">{totalResults}</span> results
          </div>
          <div className="flex items-center gap-5">
            <div className="relative">
              <select
                value={itemsPerPage}
                onChange={(e) => onItemsPerPageChange(parseInt(e.target.value))}
                className="px-3.5 py-2 pr-10 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent cursor-pointer bg-white appearance-none"
              >
                <option value={10}>Show 10</option>
                <option value={25}>Show 25</option>
                <option value={50}>Show 50</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 pointer-events-none" />
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3.5 py-2 border border-gray-300 rounded-md text-sm font-semibold text-gray-700 hover:bg-gray-100 hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
              >
                Previous
              </button>
              <div className="flex gap-1.5">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => onPageChange(page)}
                    className={`w-9 h-9 rounded-md text-sm font-semibold transition-colors ${
                      currentPage === page
                        ? 'bg-gray-900 text-white shadow-sm'
                        : 'border border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-gray-400'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>
              <button
                onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3.5 py-2 border border-gray-300 rounded-md text-sm font-semibold text-gray-700 hover:bg-gray-100 hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;