import React, { useState, useEffect } from 'react';
import HeaderComponent from './components/HeaderBar';
import CesiumComponent from './components/CesiumComponent';
import Legend from './components/Legend';

function App() {
    const [vessels, setVessels] = useState([]);
    const [darkMode, setDarkMode] = useState(false);

    useEffect(() => {
        document.body.style.backgroundColor = darkMode ? 'black' : 'white';
        document.body.style.color = darkMode ? 'white' : 'black';
        document.body.style.transition = 'background-color 0.3s';
    }, [darkMode]);

    return (
        <div>
            <HeaderComponent darkMode={darkMode} setDarkMode={setDarkMode} />
            <div style={{marginTop: '70px', display: 'flex', gap: '50px'}}>
                <CesiumComponent darkMode={darkMode}/>
                <Legend vessels={vessels} darkMode={darkMode} />
            </div>
        </div>
    );
}

export default App;



