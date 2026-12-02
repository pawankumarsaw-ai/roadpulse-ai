from fastapi import FastAPI, File, UploadFile
from ultralytics import YOLO
from huggingface_hub import hf_hub_download
import cv2
import numpy as np

app = FastAPI()

print("Loading pothole model...")
# Wapas successful model par ja rahe hain jo pehle load hua tha
weights_path = hf_hub_download(repo_id="samdutse/pothole-yolov8", filename="best.pt")
model = YOLO(weights_path)
print("Model loaded successfully!")

@app.post("/detect")
async def detect_pothole(file: UploadFile = File(...)):
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    # Confidence threshold 0.15 rakha hai taaki chhoti potholes bhi detect ho
    results = model(img, conf=0.15)
    
    detected = False
    priority = "Low"
    max_confidence = 0.0
    
    for r in results:
        for box in r.boxes:
            class_name = model.names[int(box.cls[0])]
            confidence = float(box.conf[0])
            
            # Model ka class name "Pothole" hai
            if class_name in ["pothole", "Pothole", "Road Damage"]:
                detected = True
                if confidence > max_confidence:
                    max_confidence = confidence
                break

    if detected:
        if max_confidence > 0.7:
            priority = "High"
        elif max_confidence > 0.4:
            priority = "Medium"
        else:
            priority = "Low"
        message = f"Pothole detected! (Confidence: {max_confidence:.2f})"
    else:
        message = "No pothole found. Road looks clear."

    return {
        "pothole_detected": detected, 
        "priority": priority,
        "message": message
    }