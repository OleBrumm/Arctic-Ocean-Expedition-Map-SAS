import React from 'react';

const darkGray = '#333';

const Legend = ({darkMode, vessels }) => {
    return (
        <div
            id="legend"
            style={{
                width: '300px',
                backgroundColor: darkMode ? 'black' : 'white',
                color: darkMode ? 'white' : darkGray, // text color
                fontSize: '12px',
                transition: 'background-color 0.3s',
                maxHeight: '92vh',
                overflowY: 'auto',
                boxSizing: 'border-box',
                padding: '10px',
            }}

        >
            <h2
                style={{
                    marginTop: '20px', 
                    marginBottom: '10px',
                    textAlign: 'center', 
                }}
            >
                Expeditions
            </h2>
            {vessels && vessels.map((vessel, index) => (
                <div
                    key={index}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        marginBottom: '20px',
                    }}
                >
                </div>
            ))}
        </div>
    );
};

export default Legend;
