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
            }}

        >
            <h2>Expeditions</h2>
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
