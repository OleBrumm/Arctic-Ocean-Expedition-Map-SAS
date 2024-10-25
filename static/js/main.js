Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI3MjdlNWQyOC1hNDBlLTRjOWEtOWM3Yy1lM2MzM2U4NjFlYTAiLCJpZCI6MjQwMjA0LCJpYXQiOjE3MjU4OTMyNDN9.3YkZeW4R11qgiZ0gQk7GKt2-0uukvlIES_NNfTOeKZw';

var viewer = new Cesium.Viewer('cesiumContainer', {

    animation: false,
    timeline: false,
    sceneModePicker: false,
    baseLayerPicker: false, // mulgihet til å endre tiles
    
});

var style = document.createElement('style');
style.innerHTML = `
    .cesium-infoBox {
        width: 350px !important;
    }
`;
document.head.appendChild(style);



var sentinelImagery = new Cesium.IonImageryProvider({ 
    assetId: 3954  // Sentinel-2 imagery kødder seg ikkje på polene
});

viewer.imageryLayers.addImageryProvider(sentinelImagery);

viewer.camera.setView({
    destination: Cesium.Cartesian3.fromDegrees(0.0, 90.0, 10000000),  // Start kamera på nordpolen
});

viewer.scene.globe.enableLighting = false;  // Fjerner tidsbasert belysning



// Load data
const tracksUrl = 'static/data/ship_tracks.json'; 
const organizedUrl = 'static/data/cesium_data_organized.json';

loadData(tracksUrl).then(data => {
    if (data) {        
        addTracksToViewer(viewer, data);
    } else {
        console.log('No data to display.');
    }
});

loadData(organizedUrl).then(data => {
    if (data) {        
        addStationsToViewer(viewer, data);
    } else {
        console.log('No data to display.');
    }
});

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


function addTracksToViewer(viewer, trackData) {
    const polylineCollection = new Cesium.PolylineCollection();
    const colors = assignColors(trackData);
    Object.keys(trackData).forEach(vesselKey => {
        const vesselData = trackData[vesselKey];
        const positions = Object.keys(vesselData).map(timestamp => vesselData[timestamp][0]);
        addPolylineToCollection(polylineCollection, positions, colors[vesselKey]);
    });
    viewer.scene.primitives.add(polylineCollection);
}

function addStationsToViewer(viewer, stationData) {
    const colors = assignColors(stationData); 
    Object.keys(stationData).forEach(vesselKey => {
        const vesselData = stationData[vesselKey];
        const color = colors[vesselKey];  
        if (!vesselData) {
            console.warn(`No data for vessel: ${vesselKey}`);
            return;
        }
        Object.keys(vesselData).forEach(dateKey => {
            const dateData = vesselData[dateKey];
            const positions = dateData.positions;
            const contact_person = dateData.contact_person;
            if (positions && positions.length > 0) {
                addPointsToViewer(viewer, positions, color, vesselKey, contact_person, dateKey);
            } else {
                console.warn(`No positions for date: ${dateKey} in vessel: ${vesselKey}`);
            }
        });
    });
}



// add all points for one cruise
function addPointsToViewer(viewer, positions, color, vesselname, contact_person, start_date) {

    positions.forEach((position,i) => {
        const imageUrl = `/static/images/${vesselname}.png`;  
        viewer.entities.add({
            name: `Vessel: ${vesselname} - Point nr ${i + 1}`,
            position: Cesium.Cartesian3.fromDegrees(position[0], position[1]),
            point: {
                pixelSize: 10,
                color: color
            },
            description: `
            <div style="width: 200px; height: 200px; flex; flex-direction: column; align-items: center; text-align: center; width: 100%;">
                <b>Position (lat, lon):</b> ${position[0].toFixed(2)}, ${position[1].toFixed(2)}<br>
                <b>Trip start date:</b> ${start_date}<br>
                <b>Contact:</b> ${contact_person}<br>
                <img src="${imageUrl}" alt="Cruise Image" style="max-width: 200px; max-height: 200px; margin-top: 10px;">
            </div>`
        });
    });
    
}

function addPolylineToCollection(polylineCollection, positions, color) {
    const cartesianPositions = positions.map(pos => Cesium.Cartesian3.fromDegrees(pos[0], pos[1]));
    
    // make color semitransparent
    const semiTransparentColor = new Cesium.Color(color.red, color.green, color.blue, 0.5);
    
    polylineCollection.add({
        positions: cartesianPositions,
        width: 5,
        material: Cesium.Material.fromType('Color', { color: semiTransparentColor })
    });
}

function assignColors(cruisePaths) {
    const colors = {};
    const uniqueKeys = Object.keys(cruisePaths);
    uniqueKeys.forEach((key, index) => {
        // Generate a unique color for each path
        const hue = (index / uniqueKeys.length) * 360;
        colors[key] = Cesium.Color.fromHsl(hue / 360, 1.0, 0.5);
    });
    return colors;
}
