import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

interface Site {
    id: string;
    name: string;
    capacity: number;
}

export const SiteForm = () => {
    const [name, setName] = useState('');
    const [capacity, setCapacity] = useState(0);
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (newSite: { name: string; capacity: number }) => {
            // Assuming POST /sites creates a site
            // In a real scenario, this would post to the API.
            // Since we don't have a backend, this will fail in keeping with the 'real API' requirement
            // unless we mock it. But the requirement says "Replace mock with Real API", 
            // thus we implement the real call.
            return api.post<Site>('/sites', newSite);
        },
        onMutate: async (newSite) => {
            // Cancel any outgoing refetches
            await queryClient.cancelQueries({ queryKey: ['sites'] });

            // Snapshot the previous value
            const previousSites = queryClient.getQueryData(['sites', 1]);
            // Note: In a real app we might need to update a specific page or list.
            // Here we optimistically assume page 1.

            // Optimistically update to the new value
            queryClient.setQueryData(['sites', 1], (old: any) => {
                if (!old) return { sites: [{ id: 'temp-' + Date.now(), ...newSite }], pagination: { total: 1 } };
                return {
                    ...old,
                    sites: [
                        { id: 'temp-' + Date.now(), ...newSite, capacity: Number(newSite.capacity) },
                        ...old.sites,
                    ]
                };
            });

            return { previousSites };
        },
        onError: (err, _newSite, context: any) => {
            // Revert if it fails
            if (context?.previousSites) {
                queryClient.setQueryData(['sites', 1], context.previousSites);
            }
            // Note: Since we don't have a real backend, this will always happen if we run it.
            // We can console log or alert.
            console.error("Mutation failed", err);
            // alert("Failed to add site (Expected if no backend is running)");
        },
        onSettled: () => {
            // Always refetch 
            queryClient.invalidateQueries({ queryKey: ['sites'] });
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name) return;
        mutation.mutate({ name, capacity });
        setName('');
        setCapacity(0);
    };

    return (
        <div className="site-form-container">
            <form onSubmit={handleSubmit} className="site-form">
                <h3>Add New Site</h3>
                <p className="hint">This form optimistic updates the list and persists to Local Storage.</p>
                <div className="form-group">
                    <label htmlFor="site-name">Name:</label>
                    <input
                        id="site-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={mutation.isPending}
                        placeholder="Site Name"
                        required
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="site-capacity">Capacity:</label>
                    <input
                        id="site-capacity"
                        type="number"
                        value={capacity}
                        onChange={(e) => setCapacity(Number(e.target.value))}
                        disabled={mutation.isPending}
                        min="0"
                        required
                    />
                </div>
                <button type="submit" disabled={mutation.isPending}>
                    {mutation.isPending ? 'Adding...' : 'Add Site'}
                </button>
            </form>
            <style>{`
            .site-form-container {
               margin-top: 20px;
               display: flex;
               justify-content: center;
               width: 100%;
            }
            .site-form {
                width: 100%;
                max-width: 600px;
                padding: 32px; 
                border: 1px solid var(--border);
                border-radius: 16px;
                background-color: var(--surface);
                box-shadow: var(--shadow-md);
            }
            .site-form h3 {
                margin-top: 0;
                color: var(--text-main);
                font-size: 1.5rem;
                margin-bottom: 8px;
            }
            .hint { 
                font-size: 0.9rem; 
                color: var(--text-secondary); 
                margin-bottom: 24px; 
                display: block;
            }
            .form-group { 
                margin-bottom: 20px; 
                display: flex; 
                flex-direction: column; 
                gap: 8px; 
            }
            label { 
                font-weight: 500; 
                font-size: 0.95rem; 
                color: var(--text-main);
            }
            input { 
                padding: 12px 16px; 
                border: 1px solid var(--border); 
                border-radius: 8px; 
                font-size: 1rem; 
                background: #f8fafc;
                transition: all 0.2s;
                font-family: inherit;
            }
            input:focus {
                outline: none;
                border-color: var(--primary);
                background: white;
                box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
            }
            button { 
                background: var(--primary); 
                color: white; 
                padding: 14px; 
                border: none; 
                border-radius: 8px; 
                cursor: pointer; 
                width: 100%; 
                font-weight: 600;
                font-size: 1rem;
                transition: all 0.2s;
                margin-top: 10px;
                box-shadow: 0 4px 6px -1px rgba(99, 102, 241, 0.4);
            }
            button:disabled { 
                opacity: 0.7; 
                cursor: wait; 
                box-shadow: none;
            }
            button:hover:not(:disabled) { 
                background: var(--primary-dark);
                transform: translateY(-1px);
            }
    `}</style>
        </div>
    );
};
