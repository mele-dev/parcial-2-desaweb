import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { IonGrid, IonRow, IonCol, IonInput, IonButton, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonContent, IonText, IonInputPasswordToggle, IonAlert } from '@ionic/angular/standalone';
import { UserService } from 'src/app/services/user.service';
import { User } from 'src/app/models/user.model';
import { JsonPipe } from '@angular/common';
import { ErrorsPipe } from 'src/app/pipes/errors.pipe';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
  imports: [
    FormsModule,
    RouterLink,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonInput,
    IonButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    ErrorsPipe,
    IonText,
    IonInputPasswordToggle,
    IonAlert
],
})
export class RegisterComponent implements OnInit {
  public name = signal<string>('');
  public email = signal<string>('');
  public password = signal<string>('');
  public repeatPassword = signal<string>('');

  public showChangePassword = signal<boolean>(false);
  public currentPassword = signal<string>('');
  public newPassword = signal<string>('');
  public confirmPassword = signal<string>('');

  public resultMessage = signal<string>('');
  public passwordMessage = signal<string>('');

  public showDeleteAlert = signal<boolean>(false);

  public deleteAlertButtons = [
    {
      text: 'Cancelar',
      role: 'cancel',
      handler: () => this.cancelDeleteAccount()
    },
    {
      text: 'Borrar cuenta',
      role: 'destructive',
      handler: () => this.confirmDeleteAccount()
    }
  ];

  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);

  private readonly router = inject(Router);
  public userId = Number(localStorage.getItem('user_id'));

  async ngOnInit() {
    if (this.userId) {
      const response = await this.userService.getUser(this.userId);
      this.populateForm(response);
    }
  }

  private populateForm(form: Omit<User, 'password'>) {
    console.log({ form });
    this.name.set(form.name);
    this.email.set(form.email);
  }

  async onSubmit(): Promise<void> {
    const userBody: Omit<User, 'user_id'> = {
      name: this.name(),
      email: this.email(),
      password: this.password(),
      is_admin: false,
      verified: false,
    };

    if (this.userId) {
      // si hay userId significa que hay alguien, por lo tanto es el form de modify
      try {
        const response = await this.userService.updateUser(
          this.userId,
          userBody
        );
        const { user, message } = response as {
          user: Omit<User, 'password'>;
          message: string;
        };
        this.resultMessage.set(message);
        this.router.navigate(['/home']);
      } catch (e) {
        if (e instanceof HttpErrorResponse) {
          this.resultMessage.set(
            'Error al modificar el usuario: ' + e.error.message
          );
        }
      }
    } else {
      // sino loguea
      if (!this.validatePasswordsRegister()) {
        return;
      }
      try {
        await this.authService.register(userBody);
        this.router.navigate(['/login']);
      } catch (e) {
        if (e instanceof HttpErrorResponse) {
          this.resultMessage.set(
            'Error al registrar el usuario: ' + e.error.message
          );
        }
      }
    }
  }

  toggleChangePassword(): void {
    this.showChangePassword.set(!this.showChangePassword());
    this.clearPasswordFields();
    this.passwordMessage.set('');
  }

  private clearPasswordFields(): void {
    this.currentPassword.set('');
    this.newPassword.set('');
    this.confirmPassword.set('');
  }

  private validatePasswords(): boolean {
    if (this.newPassword() !== this.confirmPassword()) {
      this.passwordMessage.set('Las contraseñas nuevas no coinciden');
      return false;
    }
    if (this.newPassword().length < 8) {
      this.passwordMessage.set('La contraseña debe tener al menos 8 caracteres');
      return false;
    }
    this.passwordMessage.set('');
    return true;
  }

  private validatePasswordsRegister(): boolean {
    if (this.password() !== this.repeatPassword()) {
      this.resultMessage.set('Las contraseñas no coinciden');
      return false;
    }
    if (this.password().length < 8) {
      this.resultMessage.set('La contraseña debe tener al menos 8 caracteres');
      return false;
    }
    this.resultMessage.set('');
    return true;
  }

  async onChangePassword(): Promise<void> {
    if (!this.validatePasswords()) {
      return;
    }

    try {
      const response = await this.userService.changePassword(
        this.userId,
        this.currentPassword(),
        this.newPassword()
      );
      this.passwordMessage.set(response.message);
      this.clearPasswordFields();
      this.showChangePassword.set(false);
    } catch (e) {
      if (e instanceof HttpErrorResponse) {
        this.passwordMessage.set(
          'Error al cambiar contraseña: ' + e.error.message
        );
      }
    }
  }

  onDeleteAccount(): void {
    this.showDeleteAlert.set(true);
  }

  async confirmDeleteAccount(): Promise<void> {
    try {
      await this.userService.deleteUser(this.userId);
      this.authService.logOut();
      this.router.navigate(['/login']);
    } catch (e) {
      if (e instanceof HttpErrorResponse) {
        this.resultMessage.set(
          'Error al borrar la cuenta: ' + e.error.message
        );
      }
    }
    this.showDeleteAlert.set(false);
  }

  cancelDeleteAccount(): void {
    this.showDeleteAlert.set(false);
  }
}
