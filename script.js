const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
// const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
// const ctx = canvas.getContext("2d"); // allows us to draw to the canvas

const n = 128;

const form = document.getElementById("form")
const styleInputs = document.querySelectorAll('input[name="style"]');

function getSelectedStyle() {
    const checked = document.querySelector('input[name="style"]:checked');
    return checked ? checked.value : "lines";
}

form.addEventListener("change", (event) => {
    if (event.target.matches('input[name="style"]')) {
        handleStyleChange(event.target.value);
    }
});

function handleStyleChange(style) {
    if (style === "lines") {
        loadGraph("lines");
        console.log("Switched to lines mode");
    } else if (style === "circle") {
        loadGraph("circle")
        console.log("Switched to circle mode");
    }
}
const graphOptions = {
    "pointsOfInterest": false,
    "expressionsCollapsed": true,
    "settingsMenu": false,
}
let graphState = {};
async function loadGraph(name) {
    const response = await fetch(`./graphs/${name}.json`);
    if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
    }
    graphState = await response.json();
    calculator.setState(graphState);
}

var elt = document.getElementById('calculator');
var calculator = Desmos.GraphingCalculator(elt, graphOptions);
loadGraph("lines");

file.onchange = () => { // makes the function run whenever you upload a file
    if (!file.files.length) return; // only run if a file was selected

    audio.src = URL.createObjectURL(file.files[0]); // turn your audio into usable data for your script
};

let audioCtx; // lets us interact with the browser's audio
let analyzer; // the audio analyzer!
let data; // frequency data

audio.onplay = () => { // upon playing the song
    if (!audioCtx) { // make sure everything is only initialized once
        audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

        const source = audioCtx.createMediaElementSource(audio); // audio source
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); // connect analyzer to the audio 
        analyzer.connect(audioCtx.destination); // send to your speakers

        analyzer.fftSize = 2 * n; // scary fast fourier transform, the math that lets this happen

        analyzer.smoothingTimeConstant = 0.8;

        data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!

        draw();
    }

    audioCtx.resume();
};

function draw() { // define a function called 'draw'
    analyzer.getByteFrequencyData(data);

    exp = "d_{raw} = \\left[" + data.toString() + "\\right]"
    calculator.setExpression({ id: 'data', latex: exp });
    requestAnimationFrame(draw);
}

calculator.setExpression({ id: 'n', latex: `n=${n}` });