import { useState, useEffect } from 'react';

interface AuthenticatedImageProps {
    src: string;
    alt: string;
    className?: string;
    fallback?: React.ReactNode;
}

export function AuthenticatedImage({ src, alt, className, fallback }: AuthenticatedImageProps) {
    const [imageUrl, setImageUrl] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchImage = async () => {
            if (!src) {
                setError(true);
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError(false);

                // Get JWT token from localStorage
                const token = typeof window !== 'undefined'
                    ? localStorage.getItem('jwt_token')
                    : null;

                const headers: HeadersInit = {};
                if (token) {
                    headers['Authorization'] = `Bearer ${token}`;
                }

                // Try different methods to fetch the image
                let response: Response;

                try {
                    // First try GET method (most common for image retrieval)
                    response = await fetch(src, {
                        method: 'GET',
                        headers
                    });
                } catch (getErr) {
                    console.warn('GET method failed, trying without method specification:', getErr);
                    // Try without explicit method (defaults to GET)
                    response = await fetch(src, { headers });
                }

                if (!response.ok) {
                    // If still not ok, try alternative endpoint patterns
                    if (response.status === 405) {
                        console.warn('405 Method Not Allowed - trying alternative endpoint patterns');

                        // Try alternative URLs that might work for photo retrieval
                        const alternativeUrls = [
                            src.replace('/photo', '/photo/image'),
                            src.replace('/photo', '/image'),
                            src + '/image',
                            src.replace('/api/v1', '/api')
                        ];

                        for (const altUrl of alternativeUrls) {
                            try {
                                response = await fetch(altUrl, { headers });
                                if (response.ok) break;
                            } catch (altErr) {
                                console.warn(`Alternative URL ${altUrl} also failed:`, altErr);
                            }
                        }
                    }

                    if (!response.ok) {
                        throw new Error(`Failed to fetch image: ${response.status} ${response.statusText}`);
                    }
                }

                const blob = await response.blob();
                const url = URL.createObjectURL(blob);
                setImageUrl(url);

                // Clean up the blob URL when component unmounts
                return () => URL.revokeObjectURL(url);
            } catch (err) {
                console.error('Error fetching authenticated image:', err);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchImage();
    }, [src]);

    if (loading) {
        return (
            <div className={`bg-gray-200 animate-pulse ${className}`} />
        );
    }

    if (error || !imageUrl) {
        return fallback || <div className={`bg-gray-300 ${className}`} />;
    }

    return (
        <img
            src={imageUrl}
            alt={alt}
            className={className}
        />
    );
}
