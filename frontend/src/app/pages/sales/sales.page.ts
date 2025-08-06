import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, resource, signal } from '@angular/core';
import { IonIcon, IonCard, IonCardContent, IonItemGroup, IonItemDivider, IonItem, IonLabel, IonSpinner, IonContent, IonChip, IonText, IonCardTitle, IonCardHeader, IonCardSubtitle, IonCol, IonGrid, IonRow, IonTitle } from '@ionic/angular/standalone';
import { SalesService } from 'src/app/services/sales.service';
import { UserService } from 'src/app/services/user.service';
import { WebsocketService } from 'src/app/services/websocket.service';

@Component({
  selector: 'app-sales',
  templateUrl: './sales.page.html',
  styleUrls: ['./sales.page.scss'],
  imports: [
    IonCard,
    IonCardContent,
    IonLabel,
    IonSpinner,
    IonContent,
    IonText,
    IonCardTitle,
    IonCardHeader,
    IonCardSubtitle,
    IonCol,
    IonGrid,
    IonRow,
    CurrencyPipe,
    IonTitle
],
})
export class SalesPage implements OnInit {
  private readonly saleService = inject(SalesService);
  private readonly userService = inject(UserService);
  private readonly websocket = inject(WebsocketService);
  public readonly wsSays = this.websocket.carrito;
  public isAdmin = signal<boolean>(false);

  public userId = Number(localStorage.getItem('user_id'));
  constructor() {}

  async ngOnInit() {
    const user = await this.userService.getUser(this.userId);
    this.isAdmin.set(user.is_admin);
  }

  public readonly usersPurchases = resource({
    params: this.wsSays,
    loader: async () => {
      try {
        return await this.saleService.getAllForUser(this.userId);
      } catch (e) {
        console.log((e as Error).message);
        return [];
      }
    },
  });

  public readonly allSales = resource({
    params: this.wsSays,
    loader: async () => {
      try {
        return await this.saleService.getAllForAdmin();
      } catch (e) {
        console.log((e as Error).message);
        return [];
      }
    },
  });
}
