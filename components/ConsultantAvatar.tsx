import { useState } from 'react';
import { Camera, Upload } from 'lucide-react';
import { photoStorage } from '../utils/photoStorage';

interface ConsultantAvatarProps {
    consultantId: string;
    currentPhoto?: string | undefined;
    firstName: string;
    lastName: string;
    onPhotoUpdate: (photoUrl: string) => void;
}

export function ConsultantAvatar({ consultantId, currentPhoto, firstName, lastName, onPhotoUpdate }: ConsultantAvatarProps) {
    const [uploading, setUploading] = useState(false);

    const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Validate file type and size
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file');
            return;
        }

        if (file.size > 5 * 1024 * 1024) { // 5MB limit
            alert('Image size should be less than 5MB');
            return;
        }

        setUploading(true);
        try {
            // Convert file to base64 and store locally
            const base64Data = await photoStorage.fileToBase64(file);
            photoStorage.savePhoto(consultantId, base64Data);

            // Also try to upload to backend if available (but don't fail if it doesn't work)
            try {
                const { consultantPhotoApi } = await import('../services/api');
                await consultantPhotoApi.uploadPhoto(consultantId, file);
            } catch (backendError) {
                console.warn('Backend upload failed, but photo saved locally:', backendError);
            }

            // Update with local base64 URL
            onPhotoUpdate(base64Data);
        } catch (error) {
            console.error('Failed to process photo:', error);
            alert('Failed to process photo. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    // Try to get photo from local storage first, then use currentPhoto prop
    const localPhoto = photoStorage.getPhoto(consultantId);
    const displayPhoto = localPhoto || currentPhoto;

    // If direct image loading failed, try authenticated fetch
    const AuthenticatedImageFallback = () => {
        const [imageUrl, setImageUrl] = useState('');
        const [loading, setLoading] = useState(true);

        useState(() => {
            const fetchWithAuth = async () => {
                try {
                    const token = typeof window !== 'undefined'
                        ? localStorage.getItem('jwt_token')
                        : null;

                    const headers: HeadersInit = {};
                    if (token) {
                        headers['Authorization'] = `Bearer ${token}`;
                    }

                    // Try different approaches
                    const attempts = [
                        // Direct GET with auth
                        () => fetch(currentPhoto!, { method: 'GET', headers }),
                        // GET without explicit method
                        () => fetch(currentPhoto!, { headers }),
                        // Try with different content types
                        () => fetch(currentPhoto!, {
                            method: 'GET',
                            headers: { ...headers, 'Accept': 'image/*' }
                        }),
                    ];

                    let response: Response | null = null;

                    for (const attempt of attempts) {
                        try {
                            response = await attempt();
                            if (response.ok) break;
                        } catch (err) {
                            console.warn('Attempt failed:', err);
                        }
                    }

                    if (response && response.ok) {
                        const blob = await response.blob();
                        const url = URL.createObjectURL(blob);
                        setImageUrl(url);
                        return () => URL.revokeObjectURL(url);
                    } else {
                        throw new Error(`All attempts failed. Last status: ${response?.status}`);
                    }
                } catch (err) {
                    console.error('Authenticated fetch also failed:', err);
                } finally {
                    setLoading(false);
                }
            };

            if (currentPhoto) {
                fetchWithAuth();
            } else {
                setLoading(false);
            }
        });

        if (loading) {
            return <div className="h-full w-full bg-gray-200 animate-pulse" />;
        }

        if (imageUrl) {
            return (
                <img
                    src={imageUrl}
                    alt={`${firstName} ${lastName}`}
                    className="h-full w-full object-cover"
                />
            );
        }

        // Final fallback to initials
        return (
            <div className="h-full w-full bg-blue-500 flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                    {firstName.charAt(0)}{lastName.charAt(0)}
                </span>
            </div>
        );
    };

    return (
        <div className="relative group">
            <div className="h-10 w-10 rounded-full overflow-hidden bg-gray-200">
                {displayPhoto ? (
                    <img
                        src={displayPhoto}
                        alt={`${firstName} ${lastName}`}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="h-full w-full bg-blue-500 flex items-center justify-center">
                        <span className="text-white text-sm font-medium">
                            {firstName.charAt(0)}{lastName.charAt(0)}
                        </span>
                    </div>
                )}
            </div>

            <label className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                {uploading ? (
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                ) : (
                    <Upload className="h-4 w-4 text-white" />
                )}
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    disabled={uploading}
                />
            </label>
        </div>
    );
}
