import { Component } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import {
  lucideLayoutDashboard,
  lucideFolder,
  lucideUsers,
  lucideBell,
  lucideSettings,
  lucideHelpCircle,
  lucideSearch,
  lucideLogOut
} from '@ng-icons/lucide';

@Component({
  selector: 'app-header-page',
  imports: [NgIconComponent],

  viewProviders: [ons({
    lucideLayoutDashboard,
    lucideFolder,
    lucideUsers,
    lucideSearch,
    lucideBell,
    lucideSettings,
    lucideHelpCircle,
    lucideLogOut
  })],
  templateUrl: './header-page.html',
  styleUrl: './header-page.css',
})
export class HeaderPage { }
