import axios from "axios";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const client = axios.create({
    baseURL: apiUrl,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true,
});

// Interceptor untuk menambahkan token ke setiap request
client.interceptors.request.use(
    (config) => {
        if (typeof window !== "undefined") {
            const token = window.localStorage.getItem("authToken");
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor untuk handling error global (opsional)
client.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const status = error.response?.status;
        const serverMessage = error.response?.data?.message;
        const isNetworkError = error.code === "ERR_NETWORK" || error.message === "Network Error";

        let message = serverMessage || "Terjadi kesalahan";

        if (isNetworkError) {
            message = `Tidak dapat terhubung ke server. Pastikan backend berjalan di ${apiUrl}`;
        } else if (status === 401) {
            message = serverMessage || "Sesi login Anda telah berakhir, silakan login kembali.";
        }

        return Promise.reject(new Error(message));
    }
);

export default client;
