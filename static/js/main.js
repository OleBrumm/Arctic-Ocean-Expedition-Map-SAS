Cesium.Ion.defaultAccessToken = '';

var viewer = new Cesium.Viewer('cesiumContainer', {
  animation: false,
  timeline: false,
  sceneModePicker: false,
  baseLayerPicker: false,
});

// Imagery provider for Sentinel-2 imagery
var sentinelImagery = new Cesium.IonImageryProvider({ assetId: 3954 });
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
    destination: Cesium.Cartesian3.fromDegrees(0, 89, 10000000),
    duration: 1.0,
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

// Load data
const dataUrl = 'static/data/cesium_data_organized.json'; // JSON data file

// Load data from a URL
loadData(dataUrl).then(data => {
  if (data) {
    initializeObjects(viewer, data);
  } else {
    console.log('No data to display.');
  }
});

// Load data from a URL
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

// Initialize objects in the viewer and create the legend
function initializeObjects(viewer, vessels) {
  addStuffToViewer(viewer, vessels);
  createTooltip();
  createViewLegend(vessels);
}

// Add points and polylines to the viewer
function addStuffToViewer(viewer, vessels) {
  const polylineCollection = new Cesium.PolylineCollection();
  const colors = assignColors(vessels);

  Object.keys(vessels).forEach(vesselKey => {
    const cruises = vessels[vesselKey];
    Object.keys(cruises).forEach(cruiseKey => {
      const cruise = cruises[cruiseKey];
      addPointsToViewer(viewer, vesselKey, cruiseKey, cruise, colors[vesselKey]);
      addPolylineToCollection(polylineCollection, cruise.positions, colors[vesselKey]);
    });
  });

  viewer.scene.primitives.add(polylineCollection);
}

// Add points to the viewer, with a point for each position
function addPointsToViewer(viewer, vesselKey, cruiseKey, cruise, color) {
  cruise.positions.forEach(position => {
    viewer.entities.add({
      name: `${vesselKey} - ${cruiseKey}`,
      position: Cesium.Cartesian3.fromDegrees(position[0], position[1]),
      point: {
        pixelSize: 10,
        color: color
      },
      description: `<p><strong>Vessel:</strong> ${vesselKey}</p>
                  <p><strong>Start Date:</strong> ${cruiseKey}</p>
                  <p><strong>Latitude:</strong> ${position[0]}</p>
                  <p><strong>Longitude:</strong> ${position[1]}</p>`,
    });
    let dataSource = new Cesium.CustomDataSource(`${vesselKey} - ${cruise}`);
    addDataSouceToViewer(viewer, vesselKey, cruise, position, color, dataSource);
  });
}

// Add a data source to the viewer, with a point for each position
function addDataSouceToViewer(viewer, vessel, cruise, position, color, dataSource) {
  // Add polyline
  dataSource.entities.add({
    name: `${vessel} - ${cruise.start_date}`,
    point: {
      pixelSize: 10,
      color: color
    },
  });
  dataSource.show = true;
  viewer.dataSources.add(dataSource);
}

// Add a polyline to the collection, with translucent color
function addPolylineToCollection(polylineCollection, positions, color) {
  const cartesianPositions = positions.map(pos => Cesium.Cartesian3.fromDegrees(pos[0], pos[1]));

  // Make the color translucent
  const translucentColor = new Cesium.Color(color.red, color.green, color.blue, 0.5);

  polylineCollection.add({
    positions: cartesianPositions,
    width: 5,
    material: Cesium.Material.fromType('Color', { color: translucentColor })
  });
}

// Create a legend with a colored box for each path
function createViewLegend(vessels) {
  const legendContainer = document.getElementById('legend');
  legendContainer.innerHTML = '<h2>Expeditions</h2>';
  const colors = assignColors(vessels);

  Object.keys(vessels).forEach(vesselKey => {
    const cruises = vessels[vesselKey];
    Object.keys(cruises).forEach(cruiseKey => {
      const cruise = cruises[cruiseKey];
      const color = colors[vesselKey];
      const legendItem = createLegendItem(vesselKey, cruiseKey, color);
      legendContainer.appendChild(legendItem);
    });
  });
}

// Create a legend item, with a colored box and the name of the vessel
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

  const cruiseName = document.createElement('span');
  cruiseName.textContent = `${vessel} - ${cruise}`;

  legendItem.appendChild(colorBox);
  legendItem.appendChild(cruiseName);

  // Toggle visibility on click
  legendItem.addEventListener('click', function () {

  });

  return legendItem;
}

// Assign colors to each path, based on the vessel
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

// Tooltip for hover
function createTooltip() {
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
}
