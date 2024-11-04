import React, { useEffect, useRef } from 'react';

const CesiumComponent = () => {
    const cesiumContainerRef = useRef(null);

    useEffect(() => {
        const script = document.createElement('script');
        script.src = "/js/main.js"; 
        script.async = true;
        document.body.appendChild(script);

        return () => {
            document.body.removeChild(script); 
        };
    }, []);

    return <div id="cesiumContainer" ref={cesiumContainerRef} style={{ width: '100%', height: '100vh' }}></div>;
};

export default CesiumComponent;
