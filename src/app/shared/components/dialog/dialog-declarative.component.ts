import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'z-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (zOpen) {
      <div class="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200" (click)="close()">
        <div (click)="$event.stopPropagation()" class="w-full max-w-[480px]">
          <ng-content></ng-content>
        </div>
      </div>
    }
  `
})
export class ZardDialogDeclarativeComponent {
  @Input() zOpen = false;
  @Output() zOpenChange = new EventEmitter<boolean>();

  close() {
    this.zOpen = false;
    this.zOpenChange.emit(false);
  }
}

@Component({
  selector: 'z-dialog-content',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-6 flex flex-col gap-4 animate-in zoom-in-95 duration-200">
      <ng-content></ng-content>
    </div>
  `
})
export class ZardDialogContentComponent {}

@Component({
  selector: 'z-dialog-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col space-y-1.5 text-center sm:text-left">
      <ng-content></ng-content>
    </div>
  `
})
export class ZardDialogHeaderComponent {}

@Component({
  selector: 'z-dialog-title',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h3 class="text-lg font-semibold leading-none tracking-tight text-slate-900 dark:text-slate-50">
      <ng-content></ng-content>
    </h3>
  `
})
export class ZardDialogTitleComponent {}

@Component({
  selector: 'z-dialog-description',
  standalone: true,
  imports: [CommonModule],
  template: `
    <p class="text-sm text-slate-500 dark:text-slate-400">
      <ng-content></ng-content>
    </p>
  `
})
export class ZardDialogDescriptionComponent {}

@Component({
  selector: 'z-dialog-footer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 gap-2 mt-4">
      <ng-content></ng-content>
    </div>
  `
})
export class ZardDialogFooterComponent {}
