import React from 'react';

const LoadingSpinner = ({ size = 'md', text = '' }) => {
    const sizeStyles = {
        sm: { width: '24px', height: '24px' },
        md: { width: '40px', height: '40px' },
        lg: { width: '60px', height: '60px' }
    };

    return (
        <div className="loading-container">
            <div className="flex flex-col items-center gap-md">
                <div className="spinner" style={sizeStyles[size]} />
                {text && <p className="text-muted">{text}</p>}
            </div>
        </div>
    );
};

export default LoadingSpinner;
