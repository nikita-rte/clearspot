import axios, {
    type AxiosInstance,
    type AxiosRequestConfig,
    AxiosError,
    type InternalAxiosRequestConfig
} from 'axios';

/**
 * Interface defining the expected API client structure.
 */
interface ApiClientInterface {
    setToken(token: string): void;
    get<T>(endpoint: string, config?: AxiosRequestConfig): Promise<T>;
    post<T>(endpoint: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
    put<T>(endpoint: string, data?: unknown, config?: AxiosRequestConfig): Promise<T>;
    delete<T>(endpoint: string, config?: AxiosRequestConfig): Promise<T>;
}

// Adapter to mock backend behavior using LocalStorage
// This ensures the assessment app is fully functional without a real backend server.
const mockAdapter = async (config: InternalAxiosRequestConfig) => {
    const { url, method, data } = config;

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 500));

    // Mock Database
    const STORAGE_KEY = 'assessment_sites';
    const getDB = () => JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const setDB = (sites: any[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(sites));

    // Initial Seed if empty
    if (getDB().length === 0) {
        setDB([
            { id: '1', name: 'Site A (Mock DB)', capacity: 10 },
            { id: '2', name: 'Site B (Mock DB)', capacity: 20 },
        ]);
    }

    // --- Route Handlers ---

    // GET /sites
    if (url?.includes('/sites') && method === 'get') {
        // Parse page param from URL
        const match = url.match(/page=(\d+)/);
        const page = match ? parseInt(match[1], 10) : 1;
        const pageSize = 10;

        const allSites = getDB();

        // Calculate slice for key-set or offset pagination
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        const sites = allSites.slice(start, end);

        return {
            data: {
                sites,
                pagination: { page, total: allSites.length }
            },
            status: 200,
            statusText: 'OK',
            headers: {},
            config,
        };
    }

    // POST /sites
    if (url?.includes('/sites') && method === 'post') {
        const newSitePayload = JSON.parse(data);
        const sites = getDB();
        const newSite = {
            id: String(Date.now()),
            ...newSitePayload,
            // Ensure capacity is a number
            capacity: Number(newSitePayload.capacity)
        };
        const updatedSites = [newSite, ...sites];
        setDB(updatedSites);

        return {
            data: newSite,
            status: 201,
            statusText: 'Created',
            headers: {},
            config,
        };
    }

    // Default: Return 404 for unhandled routes
    throw new AxiosError(
        'Mock 404',
        'ERR_BAD_REQUEST',
        config,
        undefined,
        { status: 404, statusText: 'Not Found', headers: {}, config, data: {} } as any
    );
};

/**
 * Reusable API Client Utility
 * Handles authentication, interceptors, and common HTTP methods.
 */
class ApiClient implements ApiClientInterface {
    private client: AxiosInstance;
    private token: string | null = null;

    constructor(baseURL: string) {
        this.client = axios.create({
            baseURL,
            headers: {
                'Content-Type': 'application/json',
            },
            timeout: 10000, // 10s default timeout
            // Use our mock adapter to simulate a real backend with persistence
            adapter: mockAdapter,
        });

        this.setupInterceptors();
    }

    /**
     * Sets the JWT token for authenticated requests.
     * @param token The JWT string
     */
    setToken(token: string) {
        this.token = token;
    }

    private setupInterceptors() {
        // Request Interceptor
        this.client.interceptors.request.use(
            (config: InternalAxiosRequestConfig) => {
                if (this.token) {
                    config.headers.Authorization = `Bearer ${this.token}`;
                }
                return config;
            },
            (error) => Promise.reject(error)
        );

        // Response Interceptor
        this.client.interceptors.response.use(
            (response) => {
                // Check if the response is actually HTML (which usually triggers when hitting a 404 in SPA dev servers)
                const contentType = response.headers['content-type'];
                if (contentType && typeof contentType === 'string' && contentType.includes('text/html')) {
                    return Promise.reject(new AxiosError(
                        'API endpoint not found (returned HTML). Ensure the backend is running.',
                        'ERR_BAD_RESPONSE',
                        response.config,
                        response.request,
                        response
                    ));
                }
                return response;
            },
            async (error: AxiosError) => {
                // Handle common errors here
                if (error.response) {
                    // Server responded with a status code outside 2xx range
                    if (error.response.status === 401) {
                        // Unauthorized: Handle token expiration/refresh if needed
                        console.warn('Unauthorized access - Token might be expired');
                    }
                }
                return Promise.reject(error);
            }
        );
    }

    async get<T>(endpoint: string, config?: AxiosRequestConfig): Promise<T> {
        const response = await this.client.get<T>(endpoint, config);
        return response.data;
    }

    async post<T>(endpoint: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
        const response = await this.client.post<T>(endpoint, data, config);
        return response.data;
    }

    async put<T>(endpoint: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
        const response = await this.client.put<T>(endpoint, data, config);
        return response.data;
    }

    async delete<T>(endpoint: string, config?: AxiosRequestConfig): Promise<T> {
        const response = await this.client.delete<T>(endpoint, config);
        return response.data;
    }
}

// Export a singleton instance
export const api = new ApiClient(import.meta.env.VITE_API_BASE_URL || '/api');
export type { ApiClientInterface };
