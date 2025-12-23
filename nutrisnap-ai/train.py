from ultralytics import YOLO

# Load YOLOv8 nano pretrained model
model = YOLO("yolov8n.pt")

# Train on your custom food dataset
model.train(
    data="dataset/data.yaml",
    epochs=30,
    imgsz=512,
    device="cpu"
)
