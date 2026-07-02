import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-breadc',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './breadc.html',
  styleUrl: './breadc.css',
})
export class Breadc {
  // This input will receive the list of breadcrumb links
  @Input() crumbs: { label: string, url?: string }[] = [];
}