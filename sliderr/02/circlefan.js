/////////////////////////////////////////////////////////////////
//    Sýnidæmi í Tölvugrafík
//     Teikna nálgun á hring sem TRIANGLE_FAN
//
//    Hjálmtýr Hafsteinsson, ágúst 2025
/////////////////////////////////////////////////////////////////
var canvas;
var gl;
var numCirclePoints = 20;       

var radius = 0.5;
var center = vec2(0, 0);

var points = [];

var bufferId;

function render() {
    
    gl.clear( gl.COLOR_BUFFER_BIT );
    
    // Draw circle using Triangle Fan
    gl.drawArrays( gl.TRIANGLE_FAN, 0, numCirclePoints+2 );
}

window.onload = function init() {

    canvas = document.getElementById("gl-canvas");

    gl = WebGLUtils.setupWebGL( canvas );
    if ( !gl ) { alert( "WebGL isn't available" ); return; }

    gl.viewport( 0, 0, canvas.width, canvas.height );
    gl.clearColor( 1.0, 1.0, 1.0, 1.0 );

    //
    //  Load shaders and initialize attribute buffers
    //
    var program = initShaders( gl, "vertex-shader", "fragment-shader" );
    gl.useProgram( program );

    createCirclePoints( center, radius, numCirclePoints );

    bufferId = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bufferId);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(points), gl.STATIC_DRAW);

    var vPosition = gl.getAttribLocation(program, "vPosition");
    gl.vertexAttribPointer(vPosition, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vPosition);
    // sliderinn búinn til hér
    var slider = document.getElementById("slider");
    if (slider) {
        slider.onchange = function (event) {
            numCirclePoints = parseInt(event.target.value, 10);

            createCirclePoints(center, radius, numCirclePoints);

            gl.bindBuffer(gl.ARRAY_BUFFER, bufferId);
            gl.bufferData(gl.ARRAY_BUFFER, flatten(points), gl.STREAM_DRAW);

            render();
        };
    }

    render();
};



// Create the points of the circle
function createCirclePoints( cent, rad, k )
{
    points = [];
    points.push( center );
    
    var dAngle = 2*Math.PI/k;
    for( i=k; i>=0; i-- ) {
    	a = i*dAngle;
    	var p = vec2( rad*Math.sin(a) + cent[0], rad*Math.cos(a) + cent[1] );
    	points.push(p);
    }
}



function buildCircleVerts(n, r, cent) {
    var verts = [];
    // miðja
    verts.push(vec2(cent[0], cent[1]));
    // edges
    for (var i = 0; i <= n; i++) {
        var t = (i / n) * 2.0 * Math.PI;
        verts.push(vec2(cent[0] + r * Math.cos(t), cent[1] + r * Math.sin(t)));
    }
    return verts;
}


function updateBufferFor(n) {
    var verts = buildCircleVerts(n, radius, center);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufferId);   
    gl.bufferData(gl.ARRAY_BUFFER, flatten(verts), gl.STREAM_DRAW);
}

