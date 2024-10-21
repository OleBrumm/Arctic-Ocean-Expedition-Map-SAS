Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI3MjdlNWQyOC1hNDBlLTRjOWEtOWM3Yy1lM2MzM2U4NjFlYTAiLCJpZCI6MjQwMjA0LCJpYXQiOjE3MjU4OTMyNDN9.3YkZeW4R11qgiZ0gQk7GKt2-0uukvlIES_NNfTOeKZw';

var viewer = new Cesium.Viewer('cesiumContainer', {

    animation: false,
    timeline: false,
    sceneModePicker: false,
    baseLayerPicker: false, // mulgihet til å endre tiles
    
});

var sentinelImagery = new Cesium.IonImageryProvider({ 
    assetId: 3954  // Sentinel-2 imagery kødder seg ikkje på polene
});

viewer.imageryLayers.addImageryProvider(sentinelImagery);

viewer.camera.setView({
    destination: Cesium.Cartesian3.fromDegrees(0.0, 90.0, 10000000),  // Start kamera på nordpolen
});

viewer.scene.globe.enableLighting = false;  // Fjerner tidsbasert belysning




// Load data
const dataUrl = 'static/data/cesium_data.json'; // JSON data file

loadData(dataUrl).then(data => {
    if (data.length > 0) {
        const cruisePaths = groupCruiseData(data);
        const colors = assignColors(cruisePaths);
        addPolylinesToViewer(viewer, cruisePaths, colors);
        addPointsToViewer(viewer, cruisePaths, colors);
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

function groupCruiseData(data) {
    const cruisePaths = {};
    data.forEach(item => {
        const key = `${item.vessel}-${item.start_date}`;
        const imageUrl = item.image_url || `/static/images/${item.vessel}.png`; 

        if (!cruisePaths[key]) {
            cruisePaths[key] = {
                vessel: item.vessel,
                date: item.start_date,
                contact: item.contact_name,
                positions: []
            };
        }
        cruisePaths[key].positions.push({
            lat: item.lat,
            lon: item.lon,
            description:`
            <div style="width: 200px; height: 200px;">
            <b>Position:</b> lat: ${item.lat.toFixed(2)}, lon: ${item.lon.toFixed(2)}<br>
            <b>Cruise start date:</b> ${item.start_date}<br>
            <b>Contact:</b> ${item.contact_name}<br>
            <img src="${imageUrl}" alt="Expedition Image" style="max-width: 200px; max-height: 200px;">
        </div>`
        });
    });
    return cruisePaths;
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

function addPointsToViewer(viewer, cruisePaths, colors) {
    Object.keys(cruisePaths).forEach(key => {
        const cruise = cruisePaths[key];
        cruise.positions.forEach((pos, index) => {
            viewer.entities.add({
                id: `${key}-point-${index}`,
                name: cruise.vessel,
                position: Cesium.Cartesian3.fromDegrees(pos.lon, pos.lat),
                point: {
                    pixelSize: 10,
                    color: colors[key]
                },
                description: pos.description
            });
        });
    });
}

function addPolylinesToViewer(viewer, cruisePaths, colors) {
    const polylineCollection = new Cesium.PolylineCollection();
    Object.keys(cruisePaths).forEach(key => {
        const cruise = cruisePaths[key];
        const positions = cruise.positions.map(pos => Cesium.Cartesian3.fromDegrees(pos.lon, pos.lat));
        polylineCollection.add({
            positions: positions,
            width: 5,
            material: Cesium.Material.fromType('Color', { color: colors[key].withAlpha(0.5) })
        });
    });
    viewer.scene.primitives.add(polylineCollection);
}







