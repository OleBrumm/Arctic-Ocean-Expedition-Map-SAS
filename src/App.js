import React, { useState } from 'react';
import CesiumComponent from './/components/CesiumComponent';
import Legend from './/components/Legend';

function App() {
    const [vessels, setVessels] = useState([
    ]);

    return (
        <div style={{ display: 'flex' }}>
            <CesiumComponent />
            <Legend vessels={vessels} />
        </div>
    );
}

export default App;
