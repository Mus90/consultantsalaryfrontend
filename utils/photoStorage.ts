// Local storage utility for consultant photos
const PHOTO_STORAGE_KEY = 'consultant_photos';

interface StoredPhotos {
    [consultantId: string]: string; // base64 image data
}

export const photoStorage = {
    // Save photo to localStorage
    savePhoto: (consultantId: string, base64Data: string) => {
        if (typeof window === 'undefined') return;

        try {
            const existing = photoStorage.getPhotos();
            existing[consultantId] = base64Data;
            localStorage.setItem(PHOTO_STORAGE_KEY, JSON.stringify(existing));
        } catch (error) {
            console.error('Failed to save photo to localStorage:', error);
        }
    },

    // Get photo from localStorage
    getPhoto: (consultantId: string): string | null => {
        if (typeof window === 'undefined') return null;

        try {
            const existing = photoStorage.getPhotos();
            return existing[consultantId] || null;
        } catch (error) {
            console.error('Failed to get photo from localStorage:', error);
            return null;
        }
    },

    // Get all stored photos
    getPhotos: (): StoredPhotos => {
        if (typeof window === 'undefined') return {};

        try {
            const stored = localStorage.getItem(PHOTO_STORAGE_KEY);
            return stored ? JSON.parse(stored) : {};
        } catch (error) {
            console.error('Failed to parse stored photos:', error);
            return {};
        }
    },

    // Remove photo from localStorage
    removePhoto: (consultantId: string) => {
        if (typeof window === 'undefined') return;

        try {
            const existing = photoStorage.getPhotos();
            delete existing[consultantId];
            localStorage.setItem(PHOTO_STORAGE_KEY, JSON.stringify(existing));
        } catch (error) {
            console.error('Failed to remove photo from localStorage:', error);
        }
    },

    // Convert file to base64
    fileToBase64: (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }
};
