import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true, // gửi kèm cookie refreshToken
});

let accessToken = null;
let refreshPromise = null;
// React StrictMode and simultaneous expired requests share one rotating refresh.
export function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = api.post('/auth/refresh', null, { params: { optional: '1' } })
      .then(({ data }) => data.data)
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

export function setAccessToken(token) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

api.interceptors.request.use(async (config) => {
  if (config.data instanceof FormData) {
    const files = Array.from(config.data.values()).filter(value => value instanceof File);
    if (files.length) {
      const { data: limits } = await api.get('/upload-limits');
      const limit = config.url === '/media/videos' ? limits.video : limits.file;
      const oversized = files.find(file => file.size >= limit);
      if (oversized) {
        const message = `Tệp "${oversized.name}" phải nhỏ hơn ${limit / (1024 * 1024)} MB.`;
        throw new axios.AxiosError(message, 'ERR_BAD_REQUEST', config, null, {
          status: 413, data: { message }, config,
        });
      }
    }
  }
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    const isAuthEndpoint = /\/auth\/(login|refresh|change-password)/.test(originalRequest?.url || '');
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry &&
        !isAuthEndpoint && !originalRequest.url?.startsWith('/public/')) {
      originalRequest._retry = true;
      try {
        // An in-flight request may have used a token superseded by a previous refresh.
        const prior = originalRequest.headers?.Authorization;
        if (accessToken && prior && prior !== 'Bearer ' + accessToken) return api(originalRequest);
        const session = await refreshSession();
        if (!session?.accessToken) throw error;
        setAccessToken(session.accessToken);
        originalRequest.headers.Authorization = 'Bearer ' + session.accessToken;
        return api(originalRequest);
      } catch (refreshError) {
        setAccessToken(null);
        window.dispatchEvent(new CustomEvent('auth:logout'));
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
