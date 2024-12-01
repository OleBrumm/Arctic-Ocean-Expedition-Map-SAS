(() => { // IIFE wrapper for å unngå en Uncaught sybtax error. Ikke sikker på hvorfor men det funker
    Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI3MjdlNWQyOC1hNDBlLTRjOWEtOWM3Yy1lM2MzM2U4NjFlYTAiLCJpZCI6MjQwMjA0LCJpYXQiOjE3MjU4OTMyNDN9.3YkZeW4R11qgiZ0gQk7GKt2-0uukvlIES_NNfTOeKZw';

    var viewer = new Cesium.Viewer('cesiumContainer', {

        animation: false,
        timeline: false,
        sceneModePicker: false,
        baseLayerPicker: false, // mulgihet til å endre tiles
        fullscreenButton: false,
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
    
        commandInfo.cancel = true;
    });

    // Variables to track legend items and selected point
    var legendItemsArray = [];
    var selectedPoint = null;

    var iceMonth = 'sept';
    var iceVisible = true;
    
    // Load data
    const organizedUrl = '/static/data/data.json';
    const iceDataPath = 'static/data/ice_by_month';

    loadData(organizedUrl).then(data => {
        if (data) {        
            initializeObjects(viewer, data);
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

    function initializeObjects(viewer, vessels) {
        addStuffToViewer(viewer, vessels);
        createTooltip();
        createViewLegend(vessels);
    }


    function addStuffToViewer(viewer, vessels) {

        addIce(viewer);
    
        // add cruises
        const polylineCollection = new Cesium.PolylineCollection();
        const colors = assignColors(vessels);
        
        Object.keys(vessels).forEach(vesselKey => {
            const cruises = vessels[vesselKey];
            Object.keys(cruises).forEach(cruiseKey => {
                const cruise = cruises[cruiseKey];
                const color = colors[vesselKey];
    
                // Find or create the legend item entry
                let legendEntry = legendItemsArray.find(item => item.vessel === vesselKey && item.cruise === cruiseKey);
                if (!legendEntry) {
                    legendEntry = { vessel: vesselKey, cruise: cruiseKey, entities: [] };
                    legendItemsArray.push(legendEntry);
                }
    
                // Add points and polyline, ensuring both are added to the same legendEntry
                addPointsToViewer(viewer, cruise.positions, color, vesselKey, cruise.contact_person, cruiseKey, legendEntry);
                addPolylineToCollection(polylineCollection, cruise.positions, color, legendEntry); 
            });
        });

        polylineCollection.id = 'cruisePaths';
        
        viewer.scene.primitives.add(polylineCollection);
    }


    function addIce(viewer) {
        if (iceVisible) {
            loadData(`${iceDataPath}/${iceMonth}.json`).then(data => {
                drawIceRectangles(viewer, data);
            });
        }
    }

    function drawIceRectangles(viewer, datapoints) {
        const rectangles = [];
    
        datapoints.forEach(point => {
            var alpha = (point.val/100)*0.9; // Downscale to make translucent
            var w = 5;
            var h = 1;
    
            // Create rectangles
            const rectangleInstance = new Cesium.GeometryInstance({
                geometry: new Cesium.RectangleGeometry({
                    rectangle: Cesium.Rectangle.fromDegrees(
                        point.lon - w/2, point.lat - h/2,
                        point.lon + w/2, point.lat + h/2
                    ),
                    vertexFormat: Cesium.PerInstanceColorAppearance.VERTEX_FORMAT,
                    height: 0, // ensure rectangle is not clamped to terrain
                    extrudedHeight: 0
                }),
                attributes: {
                    color: Cesium.ColorGeometryInstanceAttribute.fromColor(Cesium.Color.WHITE.withAlpha(alpha))
                }
            });
    
            rectangles.push(rectangleInstance);
        });
    
        // make rectangles primitives (non-clickable)
        const rectanglePrimitive = new Cesium.Primitive({
            geometryInstances: rectangles,
            appearance: new Cesium.PerInstanceColorAppearance({
                translucent: true, 
                closed: true
            }),
        });

        rectanglePrimitive.id = 'ice';
        viewer.scene.primitives.add(rectanglePrimitive);
    }

    function toggleIceVisibility() {
        iceVisible = !iceVisible;
        collection = viewer.scene.primitives.get(2);
        if (collection.id == 'ice') collection.show = iceVisible;
    }
    
    
    // add all points for one cruise
    function addPointsToViewer(viewer, positions, color, vesselname, contact_person, start_date, legendEntry) {
        positions.forEach((position, i) => {
            const imageUrl = `/static/images/${vesselname}.png`;  
            const pointEntity = viewer.entities.add({
                name: `${vesselname} | ${start_date}`,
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
    

    function addPolylineToCollection(polylineCollection, positions, color, legendEntry) {
        const cartesianPositions = positions.map(pos => Cesium.Cartesian3.fromDegrees(pos[0], pos[1]));
        
        const semiTransparentColor = new Cesium.Color(color.red, color.green, color.blue, 0.5);
        
        const polyline = polylineCollection.add({
            positions: cartesianPositions,
            width: 5,
            material: Cesium.Material.fromType('Color', { color: semiTransparentColor }),
            show: true // show for toggling on/off
        });
    
        legendEntry.entities.push(polyline);
    }
    
    

    function assignColors(cruisePaths) {
        const colors = {};
        const uniqueKeys = Object.keys(cruisePaths);
        uniqueKeys.forEach((key, index) => {
            const hue = (index / uniqueKeys.length) * 360;
            colors[key] = Cesium.Color.fromHsl(hue / 360, 1.0, 0.5);
        });
        return colors;
    }


    function createIceButton() {
        const toggleIceButton = document.createElement('button');
        toggleIceButton.textContent = iceVisible ? 'Hide Ice' : 'Show Ice';
        toggleIceButton.addEventListener('click', () => {
            toggleIceVisibility();
            toggleIceButton.textContent = iceVisible ? 'Hide Ice' : 'Show Ice';
        });
        toggleIceButton.style.marginBottom = '10px';
        return toggleIceButton;
    }

    // Create a legend with a colored box for each path
    function createViewLegend(vessels) {
        const legendContainer = document.getElementById('legend');

        // ice
        legendContainer.appendChild(createIceButton());

        // Add "Hide All" and "Show All" buttons
        const hideAllButton = document.createElement('button');
        hideAllButton.textContent = 'Hide All';
        hideAllButton.addEventListener('click', () => toggleAllCruises(false));
        hideAllButton.style.marginBottom = '10px';
        legendContainer.appendChild(hideAllButton);

        const showAllButton = document.createElement('button');
        showAllButton.textContent = 'Show All';
        showAllButton.addEventListener('click', () => toggleAllCruises(true));
        legendContainer.appendChild(showAllButton);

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

    function toggleAllCruises(show) {
        legendItemsArray.forEach(item => {
            item.entities.forEach(entity => entity.show = show);
            if (item.legendItem) { 
                item.legendItem.style.opacity = show ? '1.0' : '0.1';
            }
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
        colorBox.style.marginLeft = '5px';
        colorBox.style.borderRadius = '3px';
        colorBox.style.border = '1px solid #000';
    
        const cruiseName = document.createElement('span');
        cruiseName.textContent = `${vessel} - ${cruise}`;
    
        legendItem.appendChild(colorBox);
        legendItem.appendChild(cruiseName);
    
        const legendEntry = legendItemsArray.find(item => item.vessel === vessel && item.cruise === cruise);
    
        // Toggle visibility on individual legend item click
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
    
    

    // Tooltip for hover
    function createTooltip() {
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
})();