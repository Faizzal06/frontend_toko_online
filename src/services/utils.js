// Helper to get the backend base URL
export const getBackendUrl = () => {
    const host = window.location.hostname;
    return `http://${host}:5000`;
};

// Placeholder image as data URI (gray box with text)
const PLACEHOLDER_IMAGE = 'data:image/svg+xml,' + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">
  <rect fill="#1a1a2e" width="300" height="200"/>
  <text fill="#64748b" font-family="Arial" font-size="16" x="50%" y="50%" text-anchor="middle" dy=".3em">No Image</text>
</svg>
`);

// Helper to get image URL
export const getImageUrl = (imagePath) => {
    if (!imagePath) {
        return PLACEHOLDER_IMAGE;
    }
    return `${getBackendUrl()}/uploads/${imagePath}`;
};
