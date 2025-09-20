/////////////////////////////////////////////////////////////////
//    Sýnidæmi í Tölvugrafík
//     Teikna nálgun á hring sem TRIANGLE_FAN
//
//    Hjálmtýr Hafsteinsson, ágúst 2025
/////////////////////////////////////////////////////////////////

"use strict";

var gl;
var points = [];

// numCirclePoints er fjöldi punkta á hringnum
// Heildarfjöldi punkta er tveimur meiri (miðpunktur + fyrsti punktur kemur tvisvar)
var numCirclePoints = 60;   
var radius = 0.7;

var color = vec4(0.1, 0.2, 0.8, 1.0);
var locColor;

var locTime;       // tími f shader
var iniTime;       // init tími

window.onload = function init() {
    var canvas = document.getElementById("gl-canvas");

    gl = WebGLUtils.setupWebGL(canvas);
    if (!gl) { alert("WebGL isn't available"); }

    buildCircleFan(numCirclePoints, radius);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(1.0, 1.0, 1.0, 1.0);

   //
    //  Load shaders and initialize attribute buffers
    //
    var program = initShaders(gl, "vertex-shader", "fragment-shader");
    gl.useProgram(program);


    var bufferId = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, bufferId);
    gl.bufferData(gl.ARRAY_BUFFER, flatten(points), gl.STATIC_DRAW);

    
    var vPosition = gl.getAttribLocation(program, "vPosition");
    gl.vertexAttribPointer(vPosition, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(vPosition);


    locColor = gl.getUniformLocation(program, "rcolor");
    gl.uniform4fv(locColor, flatten(color));

    
    locTime = gl.getUniformLocation(program, "time");
    iniTime = Date.now();

    // auka til að breyta lit eins og í waveTriangle
    canvas.addEventListener("mousedown", function () {
        var col = vec4(Math.random(), Math.random(), Math.random(), 1.0);
        gl.uniform4fv(locColor, flatten(col));
    });

    render();
};

/**
 * Býr til punkta eins og TRIANGLE_FAN:
 */
function buildCircleFan(N, r) {
    points = [];
    points.push(vec2(0.0, 0.0));
    for (var i = 0; i <= N; i++) {
        var theta = (2 * Math.PI * i) / N;
        var x = r * Math.cos(theta);
        var y = r * Math.sin(theta);
        points.push(vec2(x, y));
    }
}

function render() {
    gl.clear(gl.COLOR_BUFFER_BIT);

    // uppfærir tíma til að fá 
    var msek = Date.now() - iniTime;
    gl.uniform1f(locTime, msek);

    // Draw circle using Triangle fan
    gl.drawArrays(gl.TRIANGLE_FAN, 0, points.length);

    // Endurteiknar til að breytingarnar séu sýnilegar
    window.requestAnimFrame(render);
}
