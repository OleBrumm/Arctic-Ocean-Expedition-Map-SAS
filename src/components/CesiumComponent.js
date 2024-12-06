import React, { useRef, useEffect } from 'react';

const CesiumComponent = ({ darkMode }) => {
    const cesiumContainerRef = useRef(null);

    useEffect(() => {
        console.log("CesiumComponent mounted");
        if (!document.querySelector('script[src="/js/main.js"]')) {
            const script = document.createElement('script');
            script.src = "/js/main.js";
            script.async = true;
            script.type = "module";
            document.body.appendChild(script);

            return () => {
                document.body.removeChild(script);
            };
        }
    }, []);

    const containerStyle = {
        width: '70%',
        height: '80vh',
        backgroundColor: darkMode ? 'black' : 'white', 
        padding: '20px',
        transition: 'background-color 0.3s', 
    };

    return (
        <div
            id="cesiumContainer"
            ref={cesiumContainerRef}
            style={containerStyle}
        ></div>
    );
};

export default CesiumComponent;

