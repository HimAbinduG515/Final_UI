import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';

@Component({
    selector: 'app-drawer',
    standalone: true,
    imports: [CommonModule, MatSidenavModule],
    templateUrl: './sidebar-menu.component.html',
    styleUrls: ['./sidebar-menu.component.css'],
})
export class AppDrawerComponent {
    @Input() opened = false;
    @Input() width = '420px';
    @Input() title = '';

    @Output() closed = new EventEmitter<void>();

    close() {
        this.closed.emit();
    }
}
