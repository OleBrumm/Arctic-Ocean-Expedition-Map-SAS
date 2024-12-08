export const colors = {
    darkGray: '#333',
    lightGray: '#eee',
    black: '#000',
    white: '#fff'
};

export const sharedButtonStyle = {
    padding: '10px 20px',
    margin: '5px',
    marginButtom: '10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 'bold',
    border: 'none',
    cursor: 'pointer',
    outline: 'none',
};

export const getButtonStyle = (darkMode) => ({
    ...sharedButtonStyle,
    backgroundColor: darkMode ? colors.darkGray : colors.lightGray,
    color: darkMode ? colors.white : colors.black,
    transition: 'background-color 0.2s'
});
