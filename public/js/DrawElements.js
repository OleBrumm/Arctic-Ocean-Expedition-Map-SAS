// Draw ice rectangles on viewer
export function drawIce(viewer, datapoints) {
    const rectangles = [];

    datapoints.forEach(point => {
        var alpha = (point.val / 100) * 0.9; // Downscale to make translucent
        var w = 5;
        var h = 1;

        const rectangleInstance = new Cesium.GeometryInstance({
            geometry: new Cesium.RectangleGeometry({
                rectangle: Cesium.Rectangle.fromDegrees(
                    point.lon - w / 2, point.lat - h / 2,
                    point.lon + w / 2, point.lat + h / 2
                ),
                vertexFormat: Cesium.PerInstanceColorAppearance.VERTEX_FORMAT,
                height: 0,
                extrudedHeight: 0,
            }),
            attributes: {
                color: Cesium.ColorGeometryInstanceAttribute.fromColor(Cesium.Color.WHITE.withAlpha(alpha)),
            },
        });

        rectangles.push(rectangleInstance);
    });

    const rectanglePrimitive = new Cesium.Primitive({
        geometryInstances: rectangles,
        appearance: new Cesium.PerInstanceColorAppearance({
            translucent: true,
            closed: true,
        }),
    });

    rectanglePrimitive.id = 'ice'; 
    viewer.scene.primitives.add(rectanglePrimitive);

    return rectanglePrimitive;
}