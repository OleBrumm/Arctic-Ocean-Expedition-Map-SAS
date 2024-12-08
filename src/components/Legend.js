import React, { useEffect } from 'react';
import { getButtonStyle, colors } from './styles';

const Legend = ({ darkMode, vessels }) => {
    useEffect(() => {
        // Apply styles to all buttons within the legend
        const buttons = document.querySelectorAll('#legend button');
        const buttonStyle = getButtonStyle(darkMode);

        buttons.forEach(button => {
            Object.assign(button.style, buttonStyle);
        });
    }, [darkMode]);

    
    const legendStyle = {
        margin: 'auto',
        position: 'relative',
        width: '300px',
        backgroundColor: darkMode ? colors.black : colors.white,
        color: darkMode ? colors.white : colors.darkGray,
        fontSize: '12px',
        transition: 'background-color 0.3s',
        maxHeight: '92vh',
        overflowY: 'auto',
        boxSizing: 'border-box',
        padding: '10px',
    };

    return (
        <div id="legend" style={legendStyle}>
            <h2 style={{
                marginTop: '20px',
                marginBottom: '10px',
                textAlign: 'center',
            }}>
                Expeditions
            </h2>
        </div>
    );
};

export default Legend;

