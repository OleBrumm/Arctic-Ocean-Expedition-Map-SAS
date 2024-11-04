// src/components/Legend.js

import React from 'react';

const Legend = ({ vessels }) => {
    return (
        <div
            id="legend"
            style={{
                width: '260px',       
                padding: '20px',
                backgroundColor: '#f9f9f9',
                border: '20px solid #ccc',
                borderRadius: '8px',
            }}
        >
            <h2>Expeditions</h2>
            {vessels && vessels.map((vessel, index) => (
                <div
                    key={index}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        marginBottom: '5px',
                    }}
                >
                </div>
            ))}
        </div>
    );
};

export default Legend;
