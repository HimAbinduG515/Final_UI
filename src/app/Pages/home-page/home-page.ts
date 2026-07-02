import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderPage } from '../header-page/header-page';
import { VNav } from '../v-nav/v-nav';

@Component({
  selector: 'app-home-page',
  imports: [ HeaderPage, VNav, RouterOutlet],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {}
