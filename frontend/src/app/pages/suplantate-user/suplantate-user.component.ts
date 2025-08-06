import { Component, inject, OnInit, resource } from '@angular/core';
import { IonContent, IonGrid, IonRow, IonCol, IonLabel, IonHeader, IonToolbar, IonTitle, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonButton, IonIcon } from "@ionic/angular/standalone";
import { UserService } from 'src/app/services/user.service';
import { WebsocketService } from 'src/app/services/websocket.service';
import { AuthService } from 'src/app/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-suplantate-user',
  templateUrl: './suplantate-user.component.html',
  styleUrls: ['./suplantate-user.component.scss'],
  imports: [IonContent, IonGrid, IonRow, IonCol, IonLabel, IonHeader, IonToolbar, IonTitle, IonCard, IonCardHeader, IonCardTitle, IonIcon, IonCardContent, IonItem, IonButton],
})
export class SuplantateUserComponent {

  public readonly userService = inject(UserService);
  private readonly websocket = inject(WebsocketService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  public readonly availablesUsers = resource({
    params: this.websocket.usuario,
    loader: async () => {
      return this.userService.getAllUser();
    }
  });

  constructor() { }

  async selectUser(user_id: number) {
    const response = await this.authService.loginSuplantation(user_id);
    console.log(response);
    this.router.navigate(['/home']);
    this.websocket.login.set('login ' + Math.floor(Math.random() * 1000000));
    this.websocket.carrito.set('carrito ' + Math.floor(Math.random() * 1000000));
    this.websocket.login.set('usuario ' + Math.floor(Math.random() * 1000000));
  }

}
