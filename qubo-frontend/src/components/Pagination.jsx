export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label='Pagination' className='pagination'>
      <button
        type='button'
        disabled={currentPage === 1}
        onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
        className='pagination-btn'
      >
        Previous
      </button>

      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
        <button
          key={page}
          type='button'
          onClick={() => onPageChange(page)}
          className={`pagination-number ${currentPage === page ? 'active' : ''}`}
        >
          {page}
        </button>
      ))}

      <button
        type='button'
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
        className='pagination-btn'
      >
        Next
      </button>
    </nav>
  );
}
