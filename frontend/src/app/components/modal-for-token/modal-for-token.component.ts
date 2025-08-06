import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonInput,
  IonButton,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonText,
  IonInputPasswordToggle,
} from '@ionic/angular/standalone';
import { UserService } from 'src/app/services/user.service';

@Component({
  selector: 'app-modal-for-token',
  templateUrl: './modal-for-token.component.html',
  styleUrls: ['./modal-for-token.component.scss'],
  imports: [
    FormsModule,
    IonButton,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonInput,
    IonInputPasswordToggle,
    RouterLink,
    IonText
],
})
export class ModalForTokenComponent implements OnInit {
  resultMessage = signal<string>('');
  token = signal<string>('');
  newPassword = signal<string>('');
  repeatedPassword = signal<string>('');
  constructor() {}

  ngOnInit() {}

  private readonly userService = inject(UserService);
  private readonly router = inject(Router);

  // async solicitar() {
  //   try {
  //     const result = await this.userService.passwordRequest(this.email());
  //     this.resultMessage.set('Se ha enviado un correo con un nuevo token.');
  //   } catch (e) {
  //     if (e instanceof HttpErrorResponse) {
  //       this.resultMessage.set(e.error.message);
  //     }
  //   }
  // }

  async guardar() {
    if (this.newPassword() !== this.repeatedPassword()) {
      this.resultMessage.set('Las contraseñas no coinciden.');
    } else {
      const result = await this.userService.resetPassword(
        this.token(),
        this.newPassword()
      );
      this.router.navigate(['/login']);
    }
  }
}
