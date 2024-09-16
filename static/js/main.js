Cesium.Ion.defaultAccessToken = '';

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



// Function to parse CSV file and plot points
function plotPointsFromCSV(csvData) {
    var dataSource = new Cesium.CustomDataSource("csvPoints");
    var lines = csvData.split("\n");

    lines.forEach(function(line) {
        var coords = line.split(",");
        var lat = parseFloat(coords[0]);
        var lon = parseFloat(coords[1]);

        if (!isNaN(lat) && !isNaN(lon)) {
            dataSource.entities.add({
                name: 'Station',
                position: Cesium.Cartesian3.fromDegrees(lon, lat),
                point: {
                    pixelSize: 10,
                    color: Cesium.Color.PINK,
                },
                description: `<p>Latitude: ${lat}</p><p>Longitude: ${lon}</p>` // her kan alt legges til i html
            });
        }
        else {
            console.log('NaN');
        }
    });

    viewer.dataSources.add(dataSource);
}

// Load CSV file from data folder
fetch('/static/data/points.csv')
    .then(response => response.text())
    .then(csvData => {
        plotPointsFromCSV(csvData);
    })
    .catch(error => {
        console.error('Error loading CSV file:', error);
    });




var selectedPoint = null;

// Listen for selection changes
viewer.selectedEntityChanged.addEventListener(function(entity) {
    
    if (selectedPoint && selectedPoint.point) {
        // Reset color of previously selected entity
        selectedPoint.point.color = Cesium.Color.PINK;
    }

    if (entity && entity.point) {
        // Change color of selected entity
        entity.point.color = Cesium.Color.RED;
        selectedPoint = entity;
    }
});




