Cesium.Ion.defaultAccessToken = '';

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
const dataUrl = 'static/data/cesium_data_organized.json'; // JSON data file


loadData(dataUrl).then(data => {
    
    if (data) {        
        addStuffToViewer(viewer, data);
    } else {
        console.log('No data to display.');
    }

});

function loadData(url) {
    return fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .catch(e => {
            console.error('Error fetching data: ', e);
            return [];
        });
}

function addStuffToViewer(viewer, vessels) {
    const polylineCollection = new Cesium.PolylineCollection();
    const colors = assignColors(vessels);

    Object.keys(vessels).forEach(vesselKey => {
        const cruises = vessels[vesselKey];
        Object.keys(cruises).forEach(cruiseKey => {
            const cruise = cruises[cruiseKey];
            addPointsToViewer(viewer, cruise.positions, colors[vesselKey], vesselKey, cruise.contact_person, cruiseKey);
            addPolylineToCollection(polylineCollection, cruise.positions, colors[vesselKey]);
        });
    });

    viewer.scene.primitives.add(polylineCollection);
}

// add all points for one cruise
function addPointsToViewer(viewer, positions, color, vesselname, contact_person, start_date) {

    positions.forEach((position,i) => {
        const imageUrl = `/static/images/${vesselname}.png`;  
        viewer.entities.add({
            name: `Vessel: ${vesselname} - Station nr ${i + 1}`,
            position: Cesium.Cartesian3.fromDegrees(position[0], position[1]),
            point: {
                pixelSize: 15,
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
