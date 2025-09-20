/////////////////////////////////////////////////////////////////
//    Upprunnlega Sýnidæmi í Tölvugrafík eftir Hjálmtýr Hafsteinsson, september 2025
//   
//
//    Aðlagað fyrir dæmi 5 í tölvugrafík hd3
/////////////////////////////////////////////////////////////////
var canvas;
var gl;

var box = vec2( 0.0, 0.0 );

// Stefna/hraði fernings
var dX;
var dY;

var maxX = 1.0;
var maxY = 1.0;


var boxRad = 0.05;

var vertices = [
    vec2(-0.05, -0.05),
    vec2( 0.05, -0.05),
    vec2( 0.05,  0.05),
    vec2(-0.05,  0.05)
];

var boxColors = [
    vec4(1.0,0.0,0.0,1.0),
    vec4(1.0,0.0,0.0,1.0),
    vec4(1.0,0.0,0.0,1.0),
    vec4(1.0,0.0,0.0,1.0)
];


var paddleVertices = [
    vec2( -0.1, -0.9 ),
    vec2( -0.1, -0.86 ),
    vec2(  0.1, -0.86 ),
    vec2(  0.1, -0.9 ) 
];
var paddleColors = [
    vec4(0.0,0.0,1.0,1.0),
    vec4(0.0,0.0,1.0,1.0),
    vec4(0.0,0.0,1.0,1.0),
    vec4(0.0,0.0,1.0,1.0)
];

var mouseX;             
var movement = false;   

var locBox;
var vPosition, vColor;

var boxBuf, boxColBuf, paddleBuf, paddleColBuf;

window.onload = function init() {

    canvas = document.getElementById( "gl-canvas" );
    
    gl = WebGLUtils.setupWebGL( canvas );
    if ( !gl ) { alert( "WebGL isn't available" ); }
    
    gl.viewport( 0, 0, canvas.width, canvas.height );
    gl.clearColor( 0.8, 0.8, 0.8, 1.0 );
    
    //random stefna
    dX = Math.random()*0.1-0.05;
    dY = Math.random()*0.1-0.05;

    //
    //  Load shaders and initialize attribute buffers
    //
    var program = initShaders( gl, "vertex-shader", "fragment-shader" );
    gl.useProgram( program );
    
    boxBuf = gl.createBuffer();
    gl.bindBuffer( gl.ARRAY_BUFFER, boxBuf );
    gl.bufferData( gl.ARRAY_BUFFER, flatten(vertices), gl.DYNAMIC_DRAW );

    boxColBuf = gl.createBuffer();
    gl.bindBuffer( gl.ARRAY_BUFFER, boxColBuf );
    gl.bufferData( gl.ARRAY_BUFFER, flatten(boxColors), gl.STATIC_DRAW );

    paddleBuf = gl.createBuffer();
    gl.bindBuffer( gl.ARRAY_BUFFER, paddleBuf );
    gl.bufferData( gl.ARRAY_BUFFER, flatten(paddleVertices), gl.DYNAMIC_DRAW );

    paddleColBuf = gl.createBuffer();
    gl.bindBuffer( gl.ARRAY_BUFFER, paddleColBuf );
    gl.bufferData( gl.ARRAY_BUFFER, flatten(paddleColors), gl.STATIC_DRAW );

    vPosition = gl.getAttribLocation( program, "vPosition" );
    vColor = gl.getAttribLocation( program, "vColor" );
    gl.enableVertexAttribArray( vPosition );
    gl.enableVertexAttribArray( vColor );

    locBox = gl.getUniformLocation( program, "boxPos" );

    // lykla input - mús betri
    window.addEventListener("keydown", function(e){
        switch( e.keyCode ) {
            case 38:	
                dX *= 1.1;
                dY *= 1.1;
                break;
            case 40:
                dX /= 1.1;
                dY /= 1.1;
                break;
        }
    } );

    //mús listeners
    canvas.addEventListener("mousedown", function(e){
        movement = true;
        mouseX = e.offsetX;
    } );

    canvas.addEventListener("mouseup", function(e){
        movement = false;
    } );

    canvas.addEventListener("mousemove", function(e){
        if(movement) {
            var xmove = 2*(e.offsetX - mouseX)/canvas.width;
            mouseX = e.offsetX;
            for(var i=0; i<4; i++) {
                paddleVertices[i][0] += xmove;
            }
            gl.bindBuffer(gl.ARRAY_BUFFER, paddleBuf);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, flatten(paddleVertices));
        }
    } );

    render();
}


function render() {
    

    if (Math.abs(box[0] + dX) > maxX - boxRad) dX = -dX;
    if (Math.abs(box[1] + dY) > maxY - boxRad) dY = -dY;

    var nextX = box[0] + dX;
    var nextY = box[1] + dY;

    // árekstrar stuff
    var pLeft = paddleVertices[0][0];
    var pRight = paddleVertices[2][0];
    var pBottom = paddleVertices[0][1];
    var pTop = paddleVertices[1][1];

    if (nextY - boxRad <= pTop && nextY + boxRad >= pBottom &&
        nextX + boxRad >= pLeft && nextX - boxRad <= pRight &&
        dY < 0.0) {
        dY = -dY;
        nextY = pTop + boxRad;
        var pCenter = (pLeft + pRight) * 0.5;
        var rel = nextX - pCenter;
        dX += 0.02 * rel / ((pRight - pLeft) * 0.5);
    }

    
    box[0] = nextX;
    box[1] = nextY;
    
    gl.clear( gl.COLOR_BUFFER_BIT );
    
    
    gl.bindBuffer(gl.ARRAY_BUFFER, boxBuf);
    gl.vertexAttribPointer( vPosition, 2, gl.FLOAT, false, 0, 0 );
    gl.bindBuffer(gl.ARRAY_BUFFER, boxColBuf);
    gl.vertexAttribPointer( vColor, 4, gl.FLOAT, false, 0, 0 );
    gl.uniform2fv( locBox, flatten(box) );
    gl.drawArrays( gl.TRIANGLE_FAN, 0, 4 );

    gl.bindBuffer(gl.ARRAY_BUFFER, paddleBuf);
    gl.vertexAttribPointer( vPosition, 2, gl.FLOAT, false, 0, 0 );
    gl.bindBuffer(gl.ARRAY_BUFFER, paddleColBuf);
    gl.vertexAttribPointer( vColor, 4, gl.FLOAT, false, 0, 0 );
    gl.uniform2fv( locBox, flatten(vec2(0.0, 0.0)) );
    gl.drawArrays( gl.TRIANGLE_FAN, 0, 4 );

    window.requestAnimFrame(render);
}
