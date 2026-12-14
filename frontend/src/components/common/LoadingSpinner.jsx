export const LoadingSpinner = ({ label = 'Loading data...' }) => {
  return (
    <div className="spinner-wrap">
      <div className="spinner" />
      <span>{label}</span>
    </div>
  );
};
