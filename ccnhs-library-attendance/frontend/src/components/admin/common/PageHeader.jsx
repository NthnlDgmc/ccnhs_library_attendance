const PageHeader = ({ title, description, actions }) => {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-4xl font-semibold text-gray-900">{title}</h1>
        <p className="text-gray-500 text-sm mt-2">{description}</p>
      </div>
      {actions && (
        <div className="flex items-center gap-3">
          {actions}
        </div>
      )}
    </div>
  );
};

export default PageHeader;