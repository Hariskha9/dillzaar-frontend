import { Component, inject } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-thank-you-page',
  imports: [CommonModule, RouterLink],
  templateUrl: './thank-you-page.html',
  styleUrl: './thank-you-page.css',
})
export class ThankYouPage {
   private location = inject(Location);

  orderNumber: string | null = null;

  constructor() {
    const state = this.location.getState() as {
      orderNumber?: string;
    };

    this.orderNumber = state?.orderNumber || null;
  }
}
