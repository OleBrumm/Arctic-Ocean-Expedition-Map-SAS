import { drawIce } from './DrawElements.js';
import { createIceButton, createPointsButton, createYearButtons, createIceSlider, createTooltip } from './InteractiveElements.js';

// Setting access token for Cesium
Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI3MjdlNWQyOC1hNDBlLTRjOWEtOWM3Yy1lM2MzM2U4NjFlYTAiLCJpZCI6MjQwMjA0LCJpYXQiOjE3MjU4OTMyNDN9.3YkZeW4R11qgiZ0gQk7GKt2-0uukvlIES_NNfTOeKZw';

// Initialize the Cesium viewer with disabled UI components not needed
var viewer = new Cesium.Viewer('cesiumContainer', {
    animation: false,
    timeline: false,
    sceneModePicker: false,
    baseLayerPicker: false,
    fullscreenButton: false,
});

// Adding an imagery provider
var sentinelImagery = new Cesium.IonImageryProvider({ assetId: 3954 });
viewer.imageryLayers.addImageryProvider(sentinelImagery);

// Setting the initial view of the camera
viewer.camera.setView({
    destination: Cesium.Cartesian3.fromDegrees(0.0, 89.0, 10000000),
});

// Adjusting camera controls
viewer.scene.globe.enableLighting = false;
viewer.scene.screenSpaceCameraController.constrainedAxis = undefined;
viewer.scene.screenSpaceCameraController.minimumZoomDistance = 50000;

// Ensuring the home button re-centers the camera to the initial view
viewer.homeButton.viewModel.command.beforeExecute.addEventListener(function (commandInfo) {
    viewer.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(0, 89, 10000000),
        duration: 1.0,
    });
    commandInfo.cancel = true;
});

// Data paths
const organizedUrl = '/static/data/data.json';
const iceDataPath = 'static/data/ice_by_month';

// Declaring essential variables for state management
var legendItemsArray = [];
var currentIceMonth = 'sept';
var isIceVisible = true;
var isPointsVisible = true;
let ice = null;

loadData(organizedUrl).then(data => {
    if (data) {        
        initializeObjects(viewer, data);
    } else {
        console.log('No data to display.');
    }
});

// ---------- Main Functions ---------- //

// Initialize objects in the viewer with data loaded
function initializeObjects(viewer, shipData) {
    addStuffToViewer(viewer, shipData);
    createTooltip(viewer);
    addLegend(shipData);
}

// Additional initializations for the viewer
function addStuffToViewer(viewer, shipData) {
    addIce();
    addCruises(shipData);
}

// Handle adding cruises to the viewer
function addCruises(shipData) {
    const linearPaths = new Cesium.PolylineCollection();
    const colors = assignColors(shipData);
    Object.keys(shipData).forEach(shipName => {
        const cruises = shipData[shipName];
        Object.keys(cruises).forEach(startDate => {
            const cruise = cruises[startDate];
            const color = colors[shipName];
            let legendEntry = legendItemsArray.find(item => item.vessel === shipName && item.cruise === startDate);
            if (!legendEntry) {
                legendEntry = { vessel: shipName, cruise: startDate, entities: [] };
                legendItemsArray.push(legendEntry);
            }
            addPointsToViewer(viewer, cruise.positions, color, shipName, cruise.contact_person, startDate, legendEntry);
            addLineToPaths(linearPaths, cruise.positions, color, legendEntry);
        });
    });
    linearPaths.id = 'cruisePaths';
    viewer.scene.primitives.add(linearPaths);
}

// Adding points for each cruise to the viewer
function addPointsToViewer(viewer, positions, color, vesselname, contact_person, start_date, legendEntry) {
    positions.forEach((position, i) => {
        const imageUrl = `/static/images/${vesselname}.png`;
        const pointEntity = viewer.entities.add({
            name: `${vesselname} | ${prettierDates(start_date)}`,
            position: Cesium.Cartesian3.fromDegrees(position[0], position[1]),
            point: {
                pixelSize: 10,
                color: color
            },
            description: `
            <div style="width: 200px; height: 200px; flex; flex-direction: column; align-items: center; text-align: center; width: 100%;">
                <b>Position (lat, lon):</b> ${position[0].toFixed(2)}, ${position[1].toFixed(2)}<br>
                <b>Contact:</b> ${contact_person}<br>
                <b>Trip Start Date:</b> ${start_date}<br>
                <b>Point nr:</b> ${i} <br>
                <img src="${imageUrl}" alt="Cruise Image" style="max-width: 200px; max-height: 200px; margin-top: 10px;">
            </div>`
        });
        legendEntry.entities.push(pointEntity);
    });
}

// Add lines representing cruise paths
function addLineToPaths(polylineCollection, positions, color, legendEntry) {
    const cartesianPositions = positions.map(pos => Cesium.Cartesian3.fromDegrees(pos[0], pos[1]));
    const semiTransparentColor = new Cesium.Color(color.red, color.green, color.blue, 0.5);
    const polyline = polylineCollection.add({
        positions: cartesianPositions,
        width: 5,
        material: Cesium.Material.fromType('Color', { color: semiTransparentColor }),
        show: true
    });
    legendEntry.entities.push(polyline);
}


// ---------- Exported Functions ---------- //

// Function to refresh ice data based on a new month
export function refreshIceData(viewer, newIceMonth) {
    currentIceMonth = newIceMonth;
    if (ice) {
        viewer.scene.primitives.remove(ice);
        ice = null;
    }
    if (isIceVisible) {
        addIce(viewer);
    }
}

// Toggle visibility of different years
export function toggleYearVisibility(year) {
    legendItemsArray.forEach(item => {
        const cruiseYear = new Date(item.cruise).getFullYear().toString();
        const show = year === 'All' || cruiseYear === year;
        item.entities.forEach(entity => {
            entity.show = show;
        });
        if (item.legendItem) {
            item.legendItem.style.opacity = show ? '1.0' : '0.1';
        }
    });
}

// Toggle visibility of ice data
export function toggleIceVisibility() {
    isIceVisible = !isIceVisible;
    if (ice) {
        ice.show = isIceVisible;
    } else if (isIceVisible) {
        addIce(viewer);
    }
}

// Toggle visibility of points
export function togglePointsVisibility() {
    isPointsVisible = !isPointsVisible;
    legendItemsArray.forEach(item => {
        item.entities.forEach(entity => {
            entity.show = isPointsVisible;
        });
        if (item.legendItem) {
            item.legendItem.style.opacity = isPointsVisible ? '1.0' : '0.1';
        }
    });
}

// ---------- Helper Functions ---------- //

// Function to load data asynchronously
async function loadData(jsonFilePath) {
    console.log("Attempting to load JSON from:", jsonFilePath);  // Log file path
    try {
        const response = await fetch(jsonFilePath);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Error fetching data: ", error);
        throw error;
    }
}


// Load and display ice data
function addIce() {
    loadData(`${iceDataPath}/${currentIceMonth}.json`).then(data => {
        ice = drawIce(viewer, data);
    });
}


// Assign colors for each unique ship path
function assignColors(cruisePaths) {
    const colors = {};
    const uniqueKeys = Object.keys(cruisePaths);
    uniqueKeys.forEach((key, index) => {
        const hue = (index / uniqueKeys.length) * 360;
        colors[key] = Cesium.Color.fromHsl(hue / 360, 1.0, 0.5);
    });
    return colors;
}

// Function to convert color components to RGBA string
function colorToRgba(color) {
    const red = Math.round(color.red * 255);
    const green = Math.round(color.green * 255);
    const blue = Math.round(color.blue * 255);
    const alpha = color.alpha;
    return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

// Function to format dates into a more readable format
function prettierDates(cruiseKey) {
    const date = new Date(cruiseKey);
    const options = { year: 'numeric', month: 'long' };
    return date.toLocaleDateString('en-US', options);
}

// ---------- Create Legend ----------

// Create and manage the legend for cruise paths
function addLegend(vessels) {
    
    const legendContainer = document.getElementById('legend');
    legendContainer.appendChild(createIceSlider(viewer, currentIceMonth));
    legendContainer.appendChild(createYearButtons());
    legendContainer.appendChild(createIceButton());
    legendContainer.appendChild(createPointsButton());
    
    const colors = assignColors(vessels);
    Object.keys(vessels).forEach(vesselKey => {
        const cruises = vessels[vesselKey];
        const vesselContainer = document.createElement('div');
        vesselContainer.style.marginBottom = '10px';
        
        const vesselHeader = document.createElement('div');
        vesselHeader.style.cursor = 'pointer';
        vesselHeader.style.fontWeight = 'bold';
        vesselHeader.style.marginBottom = '5px';
        vesselHeader.style.display = 'flex';
        vesselHeader.style.alignItems = 'center';
        vesselHeader.style.justifyContent = 'space-between';
        vesselHeader.style.padding = '5px';
        
        const vesselName = document.createElement('span');
        vesselName.textContent = vesselKey;
        
        const colorBox = document.createElement('div');
        colorBox.style.width = '15px';
        colorBox.style.height = '15px';
        colorBox.style.backgroundColor = colorToRgba(colors[vesselKey]) || 'gray';
        colorBox.style.marginLeft = '10px';
        colorBox.style.border = '1px solid black';
        vesselHeader.appendChild(vesselName);
        vesselHeader.appendChild(colorBox);
        vesselHeader.addEventListener('click', () => {
            const cruiseList = vesselContainer.querySelector('.cruise-list');
            cruiseList.style.display = cruiseList.style.display === 'none' ? 'block' : 'none';
        });
        
        const cruiseList = document.createElement('div');
        cruiseList.className = 'cruise-list';
        cruiseList.style.display = 'none';
        cruiseList.style.marginLeft = '10px';
        Object.keys(cruises).forEach(cruiseKey => {
            const cruise = cruises[cruiseKey];
            const color = colors[vesselKey];
            const cruiseItem = createLegendItem(vesselKey, cruiseKey, color);
            cruiseList.appendChild(cruiseItem);
        });
        vesselContainer.appendChild(vesselHeader);
        vesselContainer.appendChild(cruiseList);
        legendContainer.appendChild(vesselContainer);
    });
}

// Function to create individual legend items for each cruise
function createLegendItem(vessel, cruise, color) {
    const legendItem = document.createElement('div');
    legendItem.style.display = 'flex';
    legendItem.style.alignItems = 'center';
    legendItem.style.cursor = 'pointer';
    legendItem.style.marginBottom = '5px';
    
    const colorBox = document.createElement('div');
    colorBox.style.width = '15px';
    colorBox.style.height = '15px';
    colorBox.style.backgroundColor = color.toCssColorString();
    colorBox.style.marginRight = '5px';
    colorBox.style.marginLeft = '5px';
    colorBox.style.borderRadius = '3px';
    colorBox.style.border = '1px solid #000';
    
    const cruiseName = document.createElement('span');
    cruiseName.textContent = `${prettierDates(cruise)}`;
    legendItem.appendChild(colorBox);
    legendItem.appendChild(cruiseName);
    const legendEntry = legendItemsArray.find(item => item.vessel === vessel && item.cruise === cruise);
    legendItem.addEventListener('click', () => {
        if (legendEntry) {
            const isVisible = legendEntry.entities.some(entity => entity.show);
            legendEntry.entities.forEach(entity => {
                entity.show = !isVisible;
            });
            legendItem.style.opacity = isVisible ? '0.1' : '1.0';
        }
    });
    if (legendEntry) {
        legendEntry.legendItem = legendItem;
    }
    return legendItem;
}

