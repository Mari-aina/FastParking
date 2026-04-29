import { Component, ElementRef, AfterViewInit, ViewChild } from '@angular/core';
import * as tf from '@tensorflow/tfjs';
import * as cocossd from '@tensorflow-models/coco-ssd';

@Component({
  selector: 'app-camera',
  templateUrl: './camera.component.html',
  styleUrls: ['./camera.component.scss']
})
export class CameraComponent implements AfterViewInit {
  @ViewChild('webcamVideo', { static: false }) webcamVideo!: ElementRef<HTMLVideoElement>;
  @ViewChild('objectDetectionCanvas', { static: false }) objectDetectionCanvas!: ElementRef<HTMLCanvasElement>;
  private model: cocossd.ObjectDetection | null = null;
  private videoWidth = 0;
  private videoHeight = 0;
  public isCarDetected = false; // Tornando a variável pública
  public isParkingOccupied = false; // Variável de controle para o estacionamento

  ngAfterViewInit() {
    this.setupWebcam();
    this.loadObjectDetectionModel();
  }

  async setupWebcam() {
    const video = this.webcamVideo.nativeElement;
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
    await video.play();

    this.videoWidth = video.videoWidth;
    this.videoHeight = video.videoHeight;

    this.objectDetectionCanvas.nativeElement.width = this.videoWidth;
    this.objectDetectionCanvas.nativeElement.height = this.videoHeight;
  }

  async loadObjectDetectionModel() {
    this.model = await cocossd.load();
    this.detectObjects();
  }


  async detectObjects() {
    const video = this.webcamVideo.nativeElement;
    const canvas = this.objectDetectionCanvas.nativeElement;
    const context = canvas.getContext('2d');

    if (!context) {
      console.error('Canvas context is not available.');
      return;
    }

    while (true) {
      context.drawImage(video, 0, 0, this.videoWidth, this.videoHeight);

      const predictions = await this.model?.detect(canvas);
      if (predictions) {

        this.drawBoundingBoxes(predictions, context);

        this.isCarDetected = predictions.some(prediction => prediction.class === 'car');

        this.isParkingOccupied = this.isCarDetected;
      }
      await tf.nextFrame();
    }
  }

  drawBoundingBoxes(predictions: cocossd.DetectedObject[], context: CanvasRenderingContext2D) {
    predictions.forEach(prediction => {
      context.beginPath();
      context.rect(
        prediction.bbox[0],
        prediction.bbox[1],
        prediction.bbox[2],
        prediction.bbox[3]
      );
      context.lineWidth = 2;
      context.stroke();
      context.fillText(
        `${prediction.class} (${Math.round(prediction.score * 100)}%)`,
        prediction.bbox[0],
        prediction.bbox[1] > 10 ? prediction.bbox[1] - 5 : 10
      );
    });
  }
}
