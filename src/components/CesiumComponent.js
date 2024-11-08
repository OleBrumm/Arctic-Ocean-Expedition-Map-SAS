import React, { useEffect, useRef } from 'react';

const CesiumComponent = () => {
    const cesiumContainerRef = useRef(null);
    
    useEffect(() => {
        console.log("CesiumComponent mounted");
        if (!document.querySelector('script[src="/js/main.js"]')) {
            const script = document.createElement('script');
            script.src = "/js/main.js";
            script.async = true;
            document.body.appendChild(script);

            return () => {
                document.body.removeChild(script);
            };
        }
    }, []);

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '20px',
            marginTop: '110px',
            border: '2px solid #ccc',
            borderRadius: '8px',
            backgroundColor: '#f0f0f0',
            width: '90%', 
        }}>
            <div style={{
                marginBottom: '20px',
                display: 'flex',
                gap: '10px',
                position: 'fixed',
                top: '30px',
                zIndex: 1000,
                backgroundColor: '#f0f0f0',
                padding: '10px',
                borderRadius: '8px',
            }}>
                <button style={{ padding: '10px 20px', borderRadius: '5px' }}>About Cesium</button>
                <button style={{ padding: '10px 20px', borderRadius: '5px' }}>About SAS</button>
                <button style={{ padding: '10px 20px', borderRadius: '5px' }}>INF219 Project in informatics</button>
            </div>
            <div
                id="cesiumContainer"
                ref={cesiumContainerRef}
                style={{
                    width: '100%',
                    height: '80vh',
                    border: '1px solid #999'
                }}
            ></div>
        </div>
    );
};

export default CesiumComponent;
