from ultralytics import YOLO

# Load YOUR trained model (local file)
model = YOLO("best.pt")

results = model("test.jpg", conf=0.4)

for r in results:
    for c in r.boxes.cls:
        print(model.names[int(c)])
