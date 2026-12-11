
// =====================================================
// PROJECT: MNIST HANDWRITTEN DIGIT RECOGNITION
// FRONTEND: JAVASCRIPT
// BACKEND: FASTAPI
// =====================================================


// =====================================================
// 1. GET HTML ELEMENTS
// =====================================================

const canvas = document.getElementById("drawingCanvas");

const ctx = canvas.getContext("2d");

const clearButton = document.getElementById("clearButton");

const predictDrawButton = document.getElementById("predictDrawButton");

const imageUpload = document.getElementById("imageUpload");

const imagePreview = document.getElementById("imagePreview");

const predictUploadButton = document.getElementById("predictUploadButton");

const statusMessage = document.getElementById("statusMessage");

const predictedDigit = document.getElementById("predictedDigit");

const confidence = document.getElementById("confidence");


// =====================================================
// 2. BACKEND API URL
// =====================================================

const API_URL = "https://mnist-ann-api.onrender.com/predict";


// =====================================================
// 3. DRAWING SETTINGS
// =====================================================

ctx.strokeStyle = "white";

ctx.lineWidth = 15;

ctx.lineCap = "round";

ctx.lineJoin = "round";


// =====================================================
// 4. CLEAR CANVAS
// =====================================================

function clearCanvas() {

    // Fill canvas with black background

    ctx.fillStyle = "black";

    ctx.fillRect(0, 0, canvas.width, canvas.height);

}

// Initialize canvas

clearCanvas();


// =====================================================
// 5. DRAWING STATE
// =====================================================

let isDrawing = false;


// =====================================================
// 6. GET MOUSE / TOUCH POSITION
// =====================================================

function getPosition(event) {

    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;

    const scaleY = canvas.height / rect.height;

    return {

        x: (event.clientX - rect.left) * scaleX,

        y: (event.clientY - rect.top) * scaleY

    };

}


// =====================================================
// 7. START DRAWING
// =====================================================

canvas.addEventListener("pointerdown", function(event) {

    event.preventDefault();

    isDrawing = true;

    canvas.setPointerCapture(event.pointerId);

    const position = getPosition(event);

    ctx.beginPath();

    ctx.moveTo(position.x, position.y);

    ctx.lineTo(position.x, position.y);

    ctx.stroke();

});


// =====================================================
// 8. DRAW WHILE MOVING
// =====================================================

canvas.addEventListener("pointermove", function(event) {

    if (!isDrawing) return;

    event.preventDefault();

    const position = getPosition(event);

    ctx.lineTo(position.x, position.y);

    ctx.stroke();

});


// =====================================================
// 9. STOP DRAWING
// =====================================================

function stopDrawing() {

    if (!isDrawing) return;

    isDrawing = false;

    ctx.closePath();

}

canvas.addEventListener("pointerup", stopDrawing);

canvas.addEventListener("pointercancel", stopDrawing);


// =====================================================
// 10. CLEAR BUTTON
// =====================================================

clearButton.addEventListener("click", function() {

    clearCanvas();

    resetPrediction();

});


// =====================================================
// 11. RESET PREDICTION RESULT
// =====================================================

function resetPrediction() {

    predictedDigit.textContent = "-";

    confidence.textContent = "-";

    statusMessage.textContent = "Ready for prediction.";

}


// =====================================================
// 12. IMAGE UPLOAD SETTINGS
// =====================================================

let uploadedFile = null;

let currentImageURL = null;


// =====================================================
// 13. HANDLE IMAGE SELECTION
// =====================================================

imageUpload.addEventListener("change", function(event) {

    const file = event.target.files[0];

    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg"];

    // Validate file type

    if (!allowedTypes.includes(file.type)) {

        alert("Please upload a PNG or JPEG image.");

        resetUpload();

        return;

    }

    // Maximum file size: 5 MB

    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {

        alert("Image size must be less than 5 MB.");

        resetUpload();

        return;

    }

    // Save selected file

    uploadedFile = file;

    // Release previous preview URL

    if (currentImageURL) {

        URL.revokeObjectURL(currentImageURL);

    }

    // Create image preview URL

    currentImageURL = URL.createObjectURL(file);

    imagePreview.innerHTML = "";

    const img = document.createElement("img");

    img.src = currentImageURL;

    img.alt = "Uploaded handwritten digit preview";

    imagePreview.appendChild(img);

    resetPrediction();

});


// =====================================================
// 14. RESET UPLOADED IMAGE
// =====================================================

function resetUpload() {

    imageUpload.value = "";

    uploadedFile = null;

    if (currentImageURL) {

        URL.revokeObjectURL(currentImageURL);

        currentImageURL = null;

    }

    imagePreview.innerHTML = "<p>Image preview will appear here.</p>";

    resetPrediction();

}


// =====================================================
// 15. SEND IMAGE TO FASTAPI
// =====================================================

async function sendImageForPrediction(file, button) {

    try {

        // Show loading message

        statusMessage.textContent = "Predicting... Please wait.";

        predictedDigit.textContent = "-";

        confidence.textContent = "-";

        // Disable button

        button.disabled = true;

        // Create FormData

        const formData = new FormData();

        // Backend expects field name: file

        formData.append("file", file);

        // Send POST request

        const response = await fetch(API_URL, {

            method: "POST",

            body: formData

        });

        // Convert JSON response

        const data = await response.json();

        // Handle API errors

        if (!response.ok) {

            throw new Error(data.detail || "Prediction failed.");

        }

        // Display predicted digit

        predictedDigit.textContent = data.predicted_digit;

        // Display confidence percentage

        confidence.textContent =
            Number(data.confidence).toFixed(2) + "%";

        statusMessage.textContent =
            "Prediction completed successfully!";

    }

    catch (error) {

        console.error("Prediction Error:", error);

        statusMessage.textContent =
            "Error: " + error.message;

        predictedDigit.textContent = "-";

        confidence.textContent = "-";

    }

    finally {

        // Enable button again

        button.disabled = false;

    }

}


// =====================================================
// 16. PREDICT UPLOADED IMAGE
// =====================================================

predictUploadButton.addEventListener("click", function() {

    if (!uploadedFile) {

        statusMessage.textContent =
            "Please upload an image first.";

        return;

    }

    sendImageForPrediction(
        uploadedFile,
        predictUploadButton
    );

});


// =====================================================
// 17. PREDICT DRAWING
// =====================================================

predictDrawButton.addEventListener("click", function() {

    // Convert canvas into PNG image

    canvas.toBlob(function(blob) {

        if (!blob) {

            statusMessage.textContent =
                "Unable to process drawing.";

            return;

        }

        // Convert Blob into File

        const drawingFile = new File(

            [blob],

            "drawing.png",

            { type: "image/png" }

        );

        // Send drawing to FastAPI

        sendImageForPrediction(

            drawingFile,

            predictDrawButton

        );

    }, "image/png");

});


// =====================================================
// END OF JAVASCRIPT
// =====================================================
