import React from 'react';

const darkGray = '#333';
const lightGray = '#ddd';

const styles = {
  header: darkMode => ({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px 20px',
    width: '100%',
    backgroundColor: darkMode ? '#222' : '#eee',
    transition: 'background-color 0.3s',
    color: darkMode ? 'white' : darkGray,
    position: 'fixed',
    top: 0,
    zIndex: 1000
  }),
  button: darkMode => ({
    fontSize: '18px',
    fontWeight: 'bold',
    padding: '10px 20px',
    borderRadius: '30px',
    backgroundColor: darkMode ? darkGray : lightGray,
    color: darkMode ? 'white' : 'black',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
    outline: 'none',
    marginRight: '10px',
  }),
  toggleSwitchContainer: {
    marginRight: '50px'
  },
  toggleSwitch: {
    position: 'relative',
    display: 'inline-block',
    width: '60px',
    height: '34px'
  },
  slider: darkMode => ({
    position: 'absolute',
    cursor: 'pointer',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: darkMode ? '#666' : '#ccc',
    transition: '.4s',
    borderRadius: '34px'
  }),
  sliderBefore: darkMode => ({
    position: 'absolute',
    content: '""',
    height: '26px',
    width: '26px',
    left: '4px',
    bottom: '4px',
    backgroundColor: 'white',
    transition: '.4s',
    borderRadius: '50%',
    transform: darkMode ? 'translateX(26px)' : 'none'
  }),
  darkModeText: darkMode => ({
    fontSize: '16px',
    color: darkMode ? 'white' : darkGray,
    marginRight: '40px',
    position: 'relative',
    top: '-10px'
  })
};

const HeaderComponent = ({ darkMode, setDarkMode }) => {
    const toggleTheme = () => setDarkMode(!darkMode);

    const openCesiumPage = () => window.open("https://cesium.com/", "_blank");
    const openSasPage = () => window.open("https://synopticarcticsurvey.w.uib.no/", "_blank");
    const openInf219ProjectPage = () => window.open("https://www4.uib.no/emner/INF219", "_blank");

    return (
        <div style={styles.header(darkMode)}>
            <div>
                <button style={styles.button(darkMode)} onClick={openCesiumPage}>About Cesium</button>
                <button style={styles.button(darkMode)} onClick={openSasPage}>About SAS</button>
                <button style={styles.button(darkMode)} onClick={openInf219ProjectPage}>INF219 Project in informatics</button>
            </div>
            <div style={styles.toggleSwitchContainer}>
            <span style={styles.darkModeText(darkMode)}>{darkMode ? 'Dark Mode': 'Light Mode'}</span>
                <label style={styles.toggleSwitch}>
                    <input type="checkbox" checked={darkMode} onChange={toggleTheme} style={{ display: 'none' }} />
                    <span style={styles.slider(darkMode)}>
                        <span style={styles.sliderBefore(darkMode)}></span>
                    </span>
                </label>
            </div>
        </div>
    );
};


export default HeaderComponent;

