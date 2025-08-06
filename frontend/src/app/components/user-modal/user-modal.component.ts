import { Component, OnInit } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonButton,
  IonTitle,
  IonButtons,
  IonContent,
  IonItem,
} from '@ionic/angular/standalone';
import { IonInput } from '../../../../node_modules/@ionic/angular/standalone/directives/input';
import { ModalController } from '@ionic/angular';
import { RegisterComponent } from "../register/register.component";

@Component({
  selector: 'app-user-modal',
  templateUrl: './user-modal.component.html',
  styleUrls: ['./user-modal.component.scss'],
  imports: [
    IonContent,
    RegisterComponent
],
})
export class UserModalComponent implements OnInit {
  ngOnInit() {}

  name!: string;

  constructor(private modalCtrl: ModalController) {}

}
