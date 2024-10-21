Cesium.Ion.defaultAccessToken = 'api-token';

var viewer = new Cesium.Viewer('cesiumContainer', {
  animation: false,
  timeline: false,
  sceneModePicker: false,
  baseLayerPicker: false,
});

// Imagery provider
var sentinelImagery = new Cesium.IonImageryProvider({
  assetId: 3954, // Sentinel-2 imagery
});
viewer.imageryLayers.addImageryProvider(sentinelImagery);

// Set initial camera view
viewer.camera.setView({
  destination: Cesium.Cartesian3.fromDegrees(0.0, 89.0, 10000000),
});

// Adjust camera controls
viewer.scene.globe.enableLighting = false;
viewer.scene.screenSpaceCameraController.constrainedAxis = undefined;
viewer.scene.screenSpaceCameraController.minimumZoomDistance = 50000;

// Home button resets expeditions visibility
viewer.homeButton.viewModel.command.beforeExecute.addEventListener(function (commandInfo) {
  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(0.0, 90.0, 10000000),
    duration: 1.5
  });

  // Reset visibility and legend opacity
  viewer.dataSources.forEach(function (ds) {
    ds.show = true;
  });
  legendItemsArray.forEach(function (item) {
    item.legendItem.style.opacity = '1.0';
  });

  commandInfo.cancel = true;
});

// Variables to track legend items and selected point
var legendItemsArray = [];
var selectedPoint = null;

// Function to generate colors for expeditions
function generateExpeditionColors(expeditions) {
  const colors = {};
  const expeditionKeys = Object.keys(expeditions);
  expeditionKeys.forEach((key, index) => {
    colors[key] = Cesium.Color.fromRandom({
      alpha: 1.0,
    });
  });
  return colors;
}

// Function to plot expeditions from JSON data
function plotExpeditionsFromJSON(expeditions) {
  const expeditionColors = generateExpeditionColors(expeditions);
  const legendContainer = document.getElementById('legend');
  legendContainer.innerHTML = '<h2>Expeditions</h2>';

  // Collect unique vessels
  var vesselSet = new Set();

  Object.keys(expeditions).forEach(function (expeditionKey) {
    const expedition = expeditions[expeditionKey];
    const color = expeditionColors[expeditionKey];
    vesselSet.add(expedition.vessel);

    // Create data source
    const dataSource = new Cesium.CustomDataSource(expeditionKey);
    const positions = [];

    expedition.stations.forEach(function (station) {
      const lat = parseFloat(station.lat);
      const lon = parseFloat(station.lon);
      const stationNr = station.station_nr;

      if (!isNaN(lat) && !isNaN(lon)) {
        positions.push(Cesium.Cartesian3.fromDegrees(lon, lat));

        dataSource.entities.add({
          name: 'Station ' + stationNr,
          position: Cesium.Cartesian3.fromDegrees(lon, lat),
          point: {
            pixelSize: 10,
            color: color,
          },
          description: `<p><strong>Vessel:</strong> ${expedition.vessel}</p>
                        <p><strong>Start Date:</strong> ${expedition.start_date}</p>
                        <p><strong>Station Number:</strong> ${stationNr}</p>
                        <p><strong>Latitude:</strong> ${lat}</p>
                        <p><strong>Longitude:</strong> ${lon}</p>`,
        });
      }
    });

    // Add polyline
    dataSource.entities.add({
      name: 'Expedition Path',
      polyline: {
        positions: positions,
        width: 0.5,
        material: color,
        clampToGround: false,
      },
    });

    viewer.dataSources.add(dataSource);

    // Create legend item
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

    const expeditionName = document.createElement('span');
    expeditionName.textContent = expeditionKey;

    legendItem.appendChild(colorBox);
    legendItem.appendChild(expeditionName);

    // Toggle visibility on click
    legendItem.addEventListener('click', function () {
      dataSource.show = !dataSource.show;
      colorBox.style.opacity = dataSource.show ? '1.0' : '0.5';
    });

    // Isolate and zoom on double-click
    legendItem.addEventListener('dblclick', function () {
      viewer.dataSources.forEach(function (ds) {
        ds.show = false;
      });
      dataSource.show = true;

      legendItemsArray.forEach(function (item) {
        item.legendItem.style.opacity = '0.5';
      });
      legendItem.style.opacity = '1.0';

      viewer.flyTo(dataSource, {
        duration: 2.0,
      });
    });

    legendContainer.appendChild(legendItem);

    // Store legend items and data sources
    legendItemsArray.push({
      legendItem: legendItem,
      dataSource: dataSource,
    });
  });

  // Populate vessel filter
  var vesselFilter = document.getElementById('vesselFilter');
  vesselSet.forEach(function (vessel) {
    var option = document.createElement('option');
    option.value = vessel;
    option.textContent = vessel;
    vesselFilter.appendChild(option);
  });
}

// Fetch expeditions data
fetch('/static/data/expeditions.json')
  .then((response) => response.json())
  .then((expeditions) => {
    plotExpeditionsFromJSON(expeditions);
  })
  .catch((error) => {
    console.error('Error loading JSON file:', error);
  });

// Selected entity handling
viewer.selectedEntityChanged.addEventListener(function (entity) {
  if (selectedPoint && selectedPoint.point) {
    selectedPoint.point.pixelSize = 10;
  }

  if (entity && entity.point) {
    entity.point.pixelSize = 10;
    selectedPoint = entity;
  }
});

// Projection selector event listener
var projectionSelector = document.getElementById('projectionSelector');
projectionSelector.addEventListener('change', function () {
  var selectedValue = projectionSelector.value;

  switch (selectedValue) {
    case '3D':
      viewer.scene.mode = Cesium.SceneMode.SCENE3D;
      break;
    case '2D':
      viewer.scene.mode = Cesium.SceneMode.SCENE2D;
      break;
    case 'Columbus':
      viewer.scene.mode = Cesium.SceneMode.COLUMBUS_VIEW;
      break;
  }
});

// Vessel filter event listener
var vesselFilter = document.getElementById('vesselFilter');
vesselFilter.addEventListener('change', function () {
  var selectedVessel = vesselFilter.value;
  legendItemsArray.forEach(function (item) {
    var expedition = expeditions[item.dataSource.name];
    if (selectedVessel === 'all' || expedition.vessel === selectedVessel) {
      item.dataSource.show = true;
      item.legendItem.style.display = 'flex';
    } else {
      item.dataSource.show = false;
      item.legendItem.style.display = 'none';
    }
  });
});

// Tooltip for hover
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
    tooltip.style.left = movement.endPosition.x + 10 + 'px';
    tooltip.style.top = movement.endPosition.y + 10 + 'px';
    tooltip.innerHTML = entity.name;
  } else {
    tooltip.style.display = 'none';
  }
}, Cesium.ScreenSpaceEventType.MOUSE_MOVE);
