
import { toggleYearVisibility, toggleIceVisibility, togglePointsVisibility, refreshIceData, prettierDates } from './main.js';

const buttonStyle = `
    padding: 10px 20px;
    margin: 5px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: bold;
    border: none;
    cursor: pointer;
    outline: none;
`;

const containerStyle = `
    display: flex;
    justify-content: center;
    align-items: center;
`;


export function createYearButtons() {
    const years = ['2020', '2021', '2022'];
    const buttonContainer = document.createElement('div');
    buttonContainer.style.cssText = containerStyle;

    years.forEach(year => {
        const button = document.createElement('button');
        button.textContent = year;
        button.style.cssText = buttonStyle;
        button.addEventListener('click', () => toggleYearVisibility(year));
        buttonContainer.appendChild(button);
    });

    return buttonContainer;
}

export function createIceButton(isIceVisible) {
    const toggleIceButton = document.createElement('button');
    toggleIceButton.textContent = isIceVisible ? 'Hide Ice' : 'Show Ice';
    toggleIceButton.style.cssText = buttonStyle;
    toggleIceButton.addEventListener('click', () => {
        isIceVisible = !isIceVisible;
        toggleIceVisibility(isIceVisible);
        toggleIceButton.textContent = isIceVisible ? 'Hide Ice' : 'Show Ice';
    });
    return toggleIceButton;
}

export function createCruiseButton(isPointsVisible) {
    const togglePointsButton = document.createElement('button');
    togglePointsButton.textContent = isPointsVisible ? 'Hide all cruises' : 'Show all cruises';
    togglePointsButton.style.cssText = buttonStyle;
    togglePointsButton.addEventListener('click', () => {
        isPointsVisible = !isPointsVisible;
        togglePointsVisibility(isPointsVisible);
        togglePointsButton.textContent = isPointsVisible ? 'Hide all cruises' : 'Show all cruises';
    });
    return togglePointsButton;
}



export function createIceSlider(viewer, iceMonth) {
    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sept', 'oct', 'nov', 'dec'];
    const sliderContainer = document.createElement('div');
    sliderContainer.style.cssText = 'display: flex; flex-direction: column; align-items: center; margin-bottom: 10px;';

    const sliderText = 'ice month:'

    const sliderLabel = document.createElement('label');
    sliderLabel.textContent = `${sliderText} ${capitalizeFirstLetter(iceMonth)}`;
    sliderLabel.style.marginBottom = '5px';
    sliderContainer.appendChild(sliderLabel);

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = 0;
    slider.max = 11;
    slider.value = months.indexOf(iceMonth);
    slider.style.width = '200px';

    const debouncedRefreshIceData = debounce(() => refreshIceData(viewer, iceMonth), 200);

    slider.addEventListener('input', () => {
        iceMonth = months[slider.value];
        sliderLabel.textContent = `${sliderText} ${capitalizeFirstLetter(iceMonth)}`;
        debouncedRefreshIceData();
    });

    sliderContainer.appendChild(slider);
    return sliderContainer;
}


export function createShipTitleElement(shipName, color) {
    const shipHeader = document.createElement('div');
    shipHeader.id = `${shipName}-header`;
    shipHeader.style = 'cursor: pointer; font-weight: bold; margin-bottom: 5px; display: flex; align-items: center; justify-content: space-between; padding: 5px;';

    const title = document.createElement('span');
    title.textContent = shipName;
    const colorBox = createColorBoxElement(color, false);

    shipHeader.appendChild(title);
    shipHeader.appendChild(colorBox);

    return shipHeader;
}

export function createListOfCruisesElement(items, shipName, cruises, color) {
    const cruiseList = document.createElement('div');
    cruiseList.className = 'cruise-list';
    cruiseList.style = 'display: none; margin-left: 10px;';

    // add each cruise to list
    Object.keys(cruises).forEach(startDate => {
        const cruiseItem = createCruiseElement(items, shipName, startDate, color);
        cruiseList.appendChild(cruiseItem);
    });

    return cruiseList;
}


// Tooltip for hover
export function createTooltip(viewer) {
    const MARGIN_TOP_OFFSET = 100;
    var tooltip = document.createElement('div');
    tooltip.style.position = 'absolute';
    tooltip.style.display = 'none';
    tooltip.style.pointerEvents = 'none';
    tooltip.style.padding = '5px';
    tooltip.style.background = 'rgba(0, 0, 0, 0.7)';
    tooltip.style.color = '#fff';
    tooltip.style.borderRadius = '4px';
    document.body.appendChild(tooltip);

    var handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);

    handler.setInputAction(function (movement) {
        var pickedObject = viewer.scene.pick(movement.endPosition);
        if (Cesium.defined(pickedObject) && Cesium.defined(pickedObject.id) && pickedObject.id.point) {
            var entity = pickedObject.id;
            tooltip.style.display = 'block';
            tooltip.style.left = movement.endPosition.x + 20 + 'px';
            tooltip.style.top = movement.endPosition.y + MARGIN_TOP_OFFSET + 'px';
            tooltip.innerHTML = entity.name;
        } else {
            tooltip.style.display = 'none';
        }
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);
}

// ---- local helper functions

function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

function debounce(func, delay) {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
}

function createColorBoxElement(color, rounded) {
    const colorBox = document.createElement('div');
    colorBox.style = `width: 15px; height: 15px; background-color: ${color.toCssColorString() || 'gray'}; margin-right: 5px; margin-left: 5px; border: 1px solid black; border-radius: ${rounded ? '5px' : '0'};`;
    return colorBox;
}

function createCruiseElement(items, shipName, cruise, color) {
    const cruiseElement = document.createElement('div');
    cruiseElement.id = `${cruise}`;
    cruiseElement.style = 'display: flex; align-items: center; cursor: pointer; margin-bottom: 5px;';

    const colorBox = createColorBoxElement(color, true);
    const title = document.createElement('span');
    title.textContent = prettierDates(cruise);

    cruiseElement.appendChild(colorBox);
    cruiseElement.appendChild(title);

    const legendEntry = items.find(item => item.vessel === shipName && item.cruise === cruise);
    cruiseElement.addEventListener('click', () => {
        if (legendEntry) {
            const isVisible = legendEntry.entities.some(entity => entity.show);
            legendEntry.entities.forEach(entity => {
                entity.show = !isVisible;
            });
            cruiseElement.style.opacity = isVisible ? '0.1' : '1.0';
        }
    });

    if (legendEntry) {
        legendEntry.legendItem = cruiseElement;
    }

    return cruiseElement;
}
