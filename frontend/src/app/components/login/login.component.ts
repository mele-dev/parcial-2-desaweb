import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { IonGrid, IonRow, IonCol, IonButton, IonInput, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonLabel, IonText, IonImg, IonInputPasswordToggle } from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { GoogleButtonComponent } from '../google-button/google-button.component';
import { WebsocketService } from 'src/app/services/websocket.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  imports: [
    IonGrid,
    IonRow,
    IonCol,
    IonInput,
    IonButton,
    FormsModule,
    RouterLink,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonText,
    GoogleButtonComponent,
    IonInputPasswordToggle
],
})
export class LoginComponent implements OnInit {
  public email = signal<string>('');
  public password = signal<string>('');
  public resultMessage = signal<string>('');

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly websocketService = inject(WebsocketService);

  async ngOnInit() {
    try {
      const token = this.route.snapshot.queryParamMap.get('token');
      console.log('token ' + token);
      const user_id = this.route.snapshot.queryParamMap.get('user_id');
      if ((token && user_id) != null) {
        localStorage.setItem('token', token!);
        localStorage.setItem('user_id', user_id!);
        this.router.navigate(['/home']);
        this.websocketService.login.set('login ' + Math.floor(Math.random() * 1000000));
        this.websocketService.carrito.set('carrito ' + Math.floor(Math.random() * 1000000));
      }
    } catch (error) {
      console.error('Error al loguear con Google:', error);
    }
  }

  async onSubmit() {
    try {
      const response = await this.authService.login(
        this.email(),
        this.password()
      );
      console.log(response);
      this.router.navigate(['/home']);
      this.websocketService.login.set('login ' + Math.floor(Math.random() * 1000000));
      this.websocketService.carrito.set('carrito ' + Math.floor(Math.random() * 1000000));
      this.websocketService.login.set('usuario ' + Math.floor(Math.random() * 1000000));
    } catch (e) {
      if (e instanceof HttpErrorResponse) {
        this.resultMessage.set('Error al iniciar sesión. Corrige los campos e intentalo nuevamente.');
      }
    }
  }
}
