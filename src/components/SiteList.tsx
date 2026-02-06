import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

interface Site {
    id: string;
    name: string;
    capacity: number;
}

interface SitesResponse {
    sites: Site[];
    pagination: {
        page: number;
        total: number;
    };
}

const fetchSites = async (page: number): Promise<SitesResponse> => {
    return api.get<SitesResponse>(`/sites?page=${page}`);
};

export const SiteList = () => {
    const [page, setPage] = useState(1);
    const pageSize = 10;

    const { data, isLoading, isError, error, isFetching } = useQuery({
        queryKey: ['sites', page],
        queryFn: () => fetchSites(page),
        refetchOnMount: true,
        refetchInterval: 60000,
        retry: 2,
    });

    if (isLoading) return <div aria-live="polite" className="loading">Loading sites...</div>;
    if (isError) return (
        <div role="alert" className="error-message">
            <h3>Error loading sites</h3>
            <p>{(error as Error).message}</p>
            <button onClick={() => window.location.reload()}>Retry</button>
        </div>
    );

    const totalPages = data?.pagination ? Math.ceil(data.pagination.total / pageSize) : 0;

    return (
        <div className="site-list-container">
            <div className="header">
                <h2>Site List</h2>
                {isFetching && <span className="updating-badge">Updating...</span>}
            </div>

            {!data?.sites || data.sites.length === 0 ? (
                <p>No sites found.</p>
            ) : (
                <ul className="site-list">
                    {data.sites.map((site) => (
                        <li key={site.id} className="site-item card">
                            <div className="site-info">
                                <strong>{site.name}</strong>
                                <span className="capacity-badge">Capacity: {site.capacity}</span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {/* Pagination Controls */}
            <div className="pagination-controls">
                <button
                    onClick={() => setPage((old) => Math.max(old - 1, 1))}
                    disabled={page === 1}
                    className="btn"
                >
                    Previous
                </button>
                <span className="page-info">Page {page} of {totalPages || 1}</span>
                <button
                    onClick={() => setPage((old) => (!totalPages || old >= totalPages ? old : old + 1))}
                    disabled={!totalPages || page >= totalPages}
                    className="btn"
                >
                    Next
                </button>
            </div>

            <style>{`
        .site-list-container {
          padding: 0;
          width: 100%;
          border-top: 1px solid var(--border);
          padding-top: 32px;
          margin-top: 32px;
        }
        .header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 24px;
        }
        .header h2 {
            margin: 0;
            font-size: 1.5rem;
            color: var(--text-main);
        }
        .updating-badge {
            font-size: 0.75rem;
            color: var(--primary);
            background: #e0e7ff;
            padding: 4px 10px;
            border-radius: 9999px;
            font-weight: 600;
            animation: pulse 2s infinite;
        }
        @keyframes pulse {
            0% { opacity: 0.6; }
            50% { opacity: 1; }
            100% { opacity: 0.6; }
        }
        .site-list {
          list-style: none;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 20px;
        }
        .site-item.card {
          border: 1px solid var(--border);
          padding: 24px;
          border-radius: 12px;
          background: var(--surface);
          box-shadow: var(--shadow-sm);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .site-item.card:hover {
            transform: translateY(-4px);
            box-shadow: var(--shadow-lg);
            border-color: var(--primary);
        }
        .site-info {
            display: flex;
            flex-direction: column;
            gap: 6px;
        }
        .site-info strong {
            font-size: 1.125rem;
            color: var(--text-main);
        }
        .capacity-badge {
            align-self: flex-start;
            padding: 4px 10px;
            background: #f1f5f9;
            color: var(--text-secondary);
            border-radius: 6px;
            font-size: 0.85rem;
            font-weight: 500;
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }
        .pagination-controls {
          margin-top: 32px;
          display: flex;
          flex-direction: row;
          gap: 16px;
          align-items: center;
          justify-content: center;
          padding: 12px 24px;
          background: var(--surface);
          border-radius: 9999px; /* Pill shape */
          border: 1px solid var(--border);
          box-shadow: var(--shadow-sm);
          width: max-content; /* Ensure it takes needed space */
          max-width: 100%;
          margin-left: auto;
          margin-right: auto;
        }
        .btn {
            padding: 8px 20px;
            cursor: pointer;
            background: white;
            border: 1px solid var(--border);
            border-radius: 9999px;
            color: var(--text-main);
            font-weight: 600;
            font-size: 0.9rem;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .btn:hover:not(:disabled) {
            border-color: var(--primary);
            color: var(--primary);
            background: #eef2ff;
        }
        .btn:disabled {
            opacity: 0.5;
            cursor: not-allowed;
            background: #f8fafc;
            color: var(--text-secondary);
        }
        .page-info {
            font-variant-numeric: tabular-nums;
            font-weight: 600;
            color: var(--text-secondary);
            font-size: 0.9rem;
            white-space: nowrap; /* Prevent text wrapping */
            min-width: 80px;
            text-align: center;
        }
        .error-message {
            color: #b91c1c;
            padding: 24px;
            border: 1px solid #fecaca;
            border-radius: 12px;
            background: #fef2f2;
            text-align: center;
        }
        .error-message button {
            background: #b91c1c;
            color: white;
            border: none;
            padding: 8px 16px;
            border-radius: 6px;
            margin-top: 12px;
            cursor: pointer;
        }
      `}</style>
        </div>
    );
};
