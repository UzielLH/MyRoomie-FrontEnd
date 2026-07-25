import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-rating-stars',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rating-stars.component.html',
  styleUrls: ['./rating-stars.component.css']
})
export class RatingStarsComponent {
  @Input() rating: number = 0;
  @Input() maxStars: number = 5;
  @Input() readonly: boolean = false;
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
  @Output() ratingChange = new EventEmitter<number>();

  stars: number[] = [];
  hoveredStar: number = 0;

  ngOnInit() {
    this.stars = Array.from({length: this.maxStars}, (_, i) => i + 1);
  }

  onStarClick(star: number) {
    if (!this.readonly) {
      this.rating = star;
      this.ratingChange.emit(this.rating);
    }
  }

  onStarHover(star: number) {
    if (!this.readonly) {
      this.hoveredStar = star;
    }
  }

  onMouseLeave() {
    if (!this.readonly) {
      this.hoveredStar = 0;
    }
  }

  getStarClass(star: number): string {
    const classes = ['star', this.size];
    
    if (this.readonly) {
      classes.push('readonly');
    }

    const displayRating = this.hoveredStar || this.rating;
    
    if (star <= displayRating) {
      classes.push('filled');
    } else {
      classes.push('empty');
    }

    if (!this.readonly && this.hoveredStar && star <= this.hoveredStar) {
      classes.push('hovered');
    }

    return classes.join(' ');
  }
}
