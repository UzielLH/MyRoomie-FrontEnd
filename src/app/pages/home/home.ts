import { Component, OnInit, OnDestroy } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-home',
  imports: [MatCardModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent implements OnInit, OnDestroy {
  currentImage: string = 'assets/Imagen.webp';
  imageClass: string = 'fade-in';
  private images: string[] = [
    'assets/Imagen.webp',
    'assets/Imagen2.webp',
    'assets/Imagen3.webp',
    'assets/Imagen4.webp'
  ];
  private currentIndex: number = 0;
  private intervalId: any;

  ngOnInit(): void {
    this.startImageCarousel();
  }

  ngOnDestroy(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }

  private startImageCarousel(): void {
    this.intervalId = setInterval(() => {
      // Iniciar transición fade-out
      this.imageClass = 'fade-out';
      
      // Después de 400ms (mitad de la transición), cambiar la imagen
      setTimeout(() => {
        this.currentIndex = (this.currentIndex + 1) % this.images.length;
        this.currentImage = this.images[this.currentIndex];
        // Iniciar fade-in
        this.imageClass = 'fade-in';
      }, 400);
    }, 15000); // 15 segundos
  }

  
  previousImage(): void {
    this.changeImage(-1);
  }

  nextImage(): void {
    this.changeImage(1);
  }

  private changeImage(direction: number): void {
    // Reiniciar el intervalo automático
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.startImageCarousel();
    }

    // Iniciar transición fade-out
    this.imageClass = 'fade-out';
    
    // Después de 400ms, cambiar la imagen
    setTimeout(() => {
      if (direction === 1) {
        this.currentIndex = (this.currentIndex + 1) % this.images.length;
      } else {
        this.currentIndex = (this.currentIndex - 1 + this.images.length) % this.images.length;
      }
      this.currentImage = this.images[this.currentIndex];
      // Iniciar fade-in
      this.imageClass = 'fade-in';
    }, 400);
  }
}