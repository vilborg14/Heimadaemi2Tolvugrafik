"use strict";

var canvas;
var gl;

var points = [];

var NumTimesToSubdivide = 5;

window.onload = function init() {
  canvas = document.getElementById("gl-canvas");

  gl = WebGLUtils.setupWebGL(canvas);
  if (!gl) {
    alert("WebGL isn't available");
  }

  // Upphafsferningurinn, punktar í röðinni NV, NH, EV, EH
  var a = vec2(-1, -1); 
  var b = vec2(1, -1);  
  var c = vec2(1, 1);   
  var d = vec2(-1, 1);  

  divideSquare(a, b, c, d, NumTimesToSubdivide);

  // shaders
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(1.0, 1.0, 1.0, 1.0);

  var program = initShaders(gl, "vertex-shader", "fragment-shader");
  gl.useProgram(program);

  var bufferId = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bufferId);
  gl.bufferData(gl.ARRAY_BUFFER, flatten(points), gl.STATIC_DRAW);

  var vPosition = gl.getAttribLocation(program, "vPosition");
  gl.vertexAttribPointer(vPosition, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(vPosition);

  render();
};

// tveir þríhyrningar=ferhyrningu slay!
function square(a, b, c, d) {
  points.push(a, b, c);
  points.push(a, c, d);
}

function blerp(a, b, c, d, tx, ty) {
  var bottom = mix(a, b, tx);
  var top = mix(d, c, tx);
  return mix(bottom, top, ty);
}

function divideSquare(a, b, c, d, count) {
  if (count === 0) {
    square(a, b, c, d);
    return;
  }

  // 16 hnútar gefa 9 ferhyrninga 
  var tvals = [0.0, 1.0 / 3.0, 2.0 / 3.0, 1.0];

  // gera punktanet
  var P = new Array(4);
  for (var i = 0; i < 4; i++) {
    P[i] = new Array(4);
    for (var j = 0; j < 4; j++) {
      P[i][j] = blerp(a, b, c, d, tvals[i], tvals[j]);
    }
  }

  for (var i = 0; i < 3; i++) {
    for (var j = 0; j < 3; j++) {
      if (i === 1 && j === 1) continue; 
      var a2 = P[i][j];
      var b2 = P[i + 1][j];
      var c2 = P[i + 1][j + 1];
      var d2 = P[i][j + 1];
      divideSquare(a2, b2, c2, d2, count - 1);
    }
  }
}

function render() {
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, points.length);
}
