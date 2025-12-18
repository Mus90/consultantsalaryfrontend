import { useState } from 'react';
import { Camera, Upload } from 'lucide-react';
import { AuthenticatedImage } from './AuthenticatedImage';

interface PhotoUploadProps {
    consultantId: string;
    currentPhoto?: string | undefined;
    firstName: string;
    lastName: string;
    onPhotoUpdate: (photoUrl: string) => void;
}

export function PhotoUpload({ consultantId, currentPhoto, firstName, lastName, onPhotoUpdate }: PhotoUploadProps) {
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
            // Import here to avoid SSR issues
            const { consultantPhotoApi } = await import('../services/api');
            await consultantPhotoApi.uploadPhoto(consultantId, file);

            // Generate new photo URL with timestamp to bypass cache
            const newPhotoUrl = `${consultantPhotoApi.getPhotoUrl(consultantId)}?t=${Date.now()}`;
            onPhotoUpdate(newPhotoUrl);
        } catch (error) {
            console.error('Failed to upload photo:', error);
            alert('Failed to upload photo. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="relative group">
            <div className="h-10 w-10 rounded-full overflow-hidden bg-gray-200">
                {currentPhoto ? (
                    <AuthenticatedImage
                        src={currentPhoto}
                        alt={`${firstName} ${lastName}`}
                        className="h-full w-full object-cover"
                        fallback={
                            <div className="h-full w-full bg-blue-500 flex items-center justify-center">
                                <span className="text-white text-sm font-medium">
                                    {firstName.charAt(0)}{lastName.charAt(0)}
                                </span>
                            </div>
                        }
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
