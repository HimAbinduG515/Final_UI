import { Component, OnInit } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import {
  lucideLayoutDashboard,
  lucideFolder,
  lucideUsers,
  lucideBell,
  lucideSettings,
  lucideHelpCircle,
  lucideSearch,
  lucideLogOut,
  lucideBadgeQuestionMark,
  lucideUser
} from '@ng-icons/lucide';

import { ApiService } from '../../../services/api'; 

@Component({
  selector: 'app-header-page',
  standalone: true,
  imports: [NgIconComponent],
  viewProviders: [provideIcons({
    lucideLayoutDashboard,
    lucideFolder,
    lucideUsers,
    lucideSearch,
    lucideBell,
    lucideSettings,
    lucideHelpCircle,
    lucideBadgeQuestionMark,
    lucideLogOut,
    lucideUser
  })],
  templateUrl: './header-page.html',
  styleUrl: './header-page.css',
})
export class HeaderPage implements OnInit {

 user: any;

constructor(private apiService: ApiService) {}

ngOnInit(): void {
  this.user = this.apiService.getUser();
  console.log(this.user);
}
}