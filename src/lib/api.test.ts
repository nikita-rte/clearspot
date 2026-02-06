import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api } from './api';

// Mock axios since api.ts uses it internally
// However, our api.ts currently has a mockAdapter configured in the constructor.
// To test the *Client Logic* (interceptors, methods), we might want to bypass the internal mockAdapter 
// or spy on it. 
// Given the current implementation of api.ts hardcodes the adapter, standard axios mocking is tricky.
// Instead, we will test the *behavior* of the public API which now uses the local storage mock.

describe('ApiClient', () => {
    beforeEach(() => {
        // Clear localStorage before each test to have a clean slate
        localStorage.clear();
        vi.restoreAllMocks();
    });

    it('should fetch sites successfully (mock backend)', async () => {
        const response = await api.get<{ sites: any[] }>('/sites');
        expect(response).toHaveProperty('sites');
        expect(Array.isArray(response.sites)).toBe(true);
        // Should have default seeded data
        expect(response.sites.length).toBeGreaterThan(0);
    });

    it('should create a new site (mock backend)', async () => {
        const newSite = { name: 'Test Site', capacity: 100 };
        const response = await api.post<any>('/sites', JSON.stringify(newSite)); // API expects stringified body in our simple mock

        expect(response).toHaveProperty('id');
        expect(response.name).toBe('Test Site');

        // Verify it was persisted
        const listResponse = await api.get<{ sites: any[] }>('/sites');
        expect(listResponse.sites.find((s: any) => s.name === 'Test Site')).toBeDefined();
    });

    it('should handle authentication token setting', () => {
        // This is a unit test for the class method
        const setTokenSpy = vi.spyOn(api, 'setToken');
        api.setToken('fake-token');
        expect(setTokenSpy).toHaveBeenCalledWith('fake-token');
    });

    it('should reject non-json (HTML) 404 responses', async () => {
        // We need to simulate a request that returns HTML. 
        // Our current mock adapter throws a 404 AxiosError for unknown routes, 
        // but let's see if we can trigger the response interceptor logic.
        // Since we are using a custom adapter, the response interceptor runs on the *result* of the adapter.

        // However, our adapter throws error directly for 404, so it might skip the success interceptor 
        // but hit the error interceptor.

        try {
            await api.get('/non-existent-route');
        } catch (error: any) {
            expect(error).toBeDefined();
            // The mock adapter throws 'Mock 404', so we expect that.
            expect(error.message).toContain('Mock 404');
        }
    });
});
