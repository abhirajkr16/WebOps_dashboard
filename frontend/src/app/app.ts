
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  LucideChartColumn,
  LucideFileText,
  LucideLayers,
  LucideLayoutDashboard,
} from '@lucide/angular';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    LucideLayers,
    LucideLayoutDashboard,
    LucideFileText,
    LucideChartColumn,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
