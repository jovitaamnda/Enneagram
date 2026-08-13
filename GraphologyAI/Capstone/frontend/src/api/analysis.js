import client from "./client";

export const analysisApi = {
    // Upload file gambar nyata (multipart/form-data)
    uploadImage: async (userId, fileOrBase64) => {
        // Jika berupa File object (dari input), kirim multipart
        if (fileOrBase64 instanceof File || fileOrBase64 instanceof Blob) {
            const formData = new FormData();
            formData.append("file", fileOrBase64);
            formData.append("userId", userId);
            return client.post("/api/analysis/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
        }

        // Jika berupa base64 string (dari canvas resize), konversi ke Blob dulu
        if (typeof fileOrBase64 === "string" && fileOrBase64.startsWith("data:")) {
            const res = await fetch(fileOrBase64);
            const blob = await res.blob();
            const formData = new FormData();
            formData.append("file", blob, "handwriting.jpg");
            formData.append("userId", userId);
            return client.post("/api/analysis/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
        }

        // Fallback: kirim sebagai JSON
        return client.post("/api/analysis/upload", { userId, imageData: fileOrBase64 });
    },

    uploadCanvas: async (userId, canvasData) => {
        return client.post("/api/analysis/canvas", { userId, canvasData });
    },

    getHistory: async (userId, page = 1, limit = 10) => {
        return client.get(`/api/analysis/history/${userId}`, {
            params: { page, limit },
        });
    },

    getDetail: async (analysisId) => {
        return client.get(`/api/analysis/${analysisId}`);
    },

    saveValidationResult: async (analysisId, validationData) => {
        // If no analysisId (offline/testing mode), skip the API call
        if (!analysisId) return { success: true };
        try {
            return await client.put(`/api/analysis/${analysisId}/validation`, validationData);
        } catch (err) {
            // Gracefully continue even if backend save fails
            console.warn("Validation save skipped:", err?.message);
            return { success: true, offline: true };
        }
    },
};

