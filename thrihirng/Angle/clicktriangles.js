

var canvas;
var gl;

// Hámarksfjöldi þríhyrninga 
var maxNumTriangles = 200;
var maxNumVertices  = maxNumTriangles * 3;
var index = 0;

// hliðarstærðin á þríhyrningunum, finnst þeir ekki sjást ef talan er minni en 5 þannig valdi 5
var sidePx = 5; 

window.onload = function init() {
  canvas = document.getElementById("gl-canvas");

  gl = WebGLUtils.setupWebGL(canvas);
  if (!gl) {
    alert("WebGL isn't available");
  }

  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0.95, 1.0, 1.0, 1.0);

    //
    //  Load shaders and initialize attribute buffers
    //

  var program = initShaders(gl, "vertex-shader", "fragment-shader");
  gl.useProgram(program);

  var vBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, 8 * maxNumVertices, gl.DYNAMIC_DRAW);

  var vPosition = gl.getAttribLocation(program, "vPosition");
  gl.vertexAttribPointer(vPosition, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(vPosition);

  canvas.addEventListener("mousedown", function (e) {
    if (index + 3 > maxNumVertices) return; 

    gl.bindBuffer(gl.ARRAY_BUFFER, vBuffer);

    var x = e.offsetX;
    var y = e.offsetY;

    
    var s = sidePx;
    var h = Math.sqrt(3) * 0.5 * s;

  
    var ptsPx = [
      [x, y - (2 * h) / 3],
      [x - s / 2, y + h / 3],
      [x + s / 2, y + h / 3],
    ];

    function pxToNDC(px, py) {
      var ndcX = (2 * px) / canvas.width - 1;
      var ndcY = (2 * (canvas.height - py)) / canvas.height - 1;
      return vec2(ndcX, ndcY);
    }

    for (var i = 0; i < 3; i++) {
      var v = pxToNDC(ptsPx[i][0], ptsPx[i][1]);
      gl.bufferSubData(gl.ARRAY_BUFFER, 8 * index, flatten(v));
      index++;
    }
  });

  render();
};

function render() {
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, index);
  window.requestAnimFrame(render);
}
