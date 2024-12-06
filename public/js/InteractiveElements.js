
import { toggleYearVisibility, toggleIceVisibility, togglePointsVisibility, refreshIceData } from './main.js';


// BUTTONS

export function createYearButtons() {
    const years = ['All', '2020', '2021', '2022'];
    const buttonContainer = document.createElement('div');
    buttonContainer.style.display = 'flex';
    buttonContainer.style.justifyContent = 'space-around';
    buttonContainer.style.marginBottom = '10px';

    years.forEach(year => {
        const button = document.createElement('button');
        button.textContent = `Show ${year}`;
        button.style.margin = '5px';
        button.addEventListener('click', () => toggleYearVisibility(year));
        buttonContainer.appendChild(button);
    });

    return buttonContainer;
}

export function createIceButton(isIceVisible) {
    const toggleIceButton = document.createElement('button');
    toggleIceButton.textContent = isIceVisible ? 'Hide Ice' : 'Show Ice';
    toggleIceButton.addEventListener('click', () => {
        isIceVisible = !isIceVisible;
        toggleIceVisibility(isIceVisible);
        toggleIceButton.textContent = isIceVisible ? 'Hide Ice' : 'Show Ice';
    });
    toggleIceButton.style.cssText = 'margin-bottom: 10px; margin-left: 60px; margin: 5px;';
    return toggleIceButton;
}

export function createPointsButton(isPointsVisible) {
    const togglePointsButton = document.createElement('button');
    togglePointsButton.textContent = isPointsVisible ? 'Hide all points' : 'Show all points';
    togglePointsButton.addEventListener('click', () => {
        isPointsVisible = !isPointsVisible;
        togglePointsVisibility(isPointsVisible);
        togglePointsButton.textContent = isPointsVisible ? 'Hide all points' : 'Show all points';
    });
    togglePointsButton.style.marginBottom = '10px';
    return togglePointsButton;
}




export function createIceSlider(viewer, iceMonth) {
    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sept', 'oct', 'nov', 'dec'];
    const sliderContainer = document.createElement('div');
    sliderContainer.style.cssText = 'display: flex; flex-direction: column; align-items: center; margin-bottom: 10px;';

    const sliderText = 'Show ice for month:'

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
