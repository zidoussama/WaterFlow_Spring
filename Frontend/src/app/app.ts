import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Appbar } from './component/appbar';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Appbar],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('my-angular-app');
}
