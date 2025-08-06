import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonList,
  IonItem,
  IonLabel,
  IonModal,
  IonInput,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonCol,
  IonRow,
  IonGrid,
  IonText,
} from '@ionic/angular/standalone';
import { UserService } from 'src/app/services/user.service';

@Component({
  selector: 'app-modal',
  templateUrl: './email-request.component.html',
  imports: [
    IonContent,
    IonButton,
    IonInput,
    FormsModule,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonCol,
    IonRow,
    IonGrid,
    IonText,
    RouterLink,
  ],
})
export class EmailRequestComponent implements OnInit {
  public email = signal<string>('');
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  resultMessage = signal<string>('');

  async solicitar() {
    try {
      const result = (await this.userService.passwordRequest(this.email())) as {
        message: string;
      };
      this.resultMessage.set(result.message);
      this.router.navigate(['/password-reset']);
    } catch (e) {
      if (e instanceof HttpErrorResponse) {
        e.status === 404
          ? this.resultMessage.set('Correo no encontrado o registrado')
          : this.resultMessage.set(e.error.message);
      }
    }
  }

  constructor() {}

  ngOnInit() {}
}
