import { Component, inject, signal, resource } from '@angular/core';
import { CartService } from '../../services/cart.service';
import {
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonButton,
  IonBadge,
  IonIcon,
  IonButtons,
} from '@ionic/angular/standalone';
import { CurrencyPipe } from '@angular/common';
import { WebsocketService } from 'src/app/services/websocket.service';
import { addIcons } from 'ionicons';
import { addOutline, removeOutline, trashOutline } from 'ionicons/icons';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss'],
  standalone: true,
  imports: [
    IonIcon,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonButton,
    IonBadge,
    CurrencyPipe,
    IonButtons,
  ],
})
export class CartComponent {
  constructor() {
    addIcons({
      add: addOutline,
      trash: trashOutline,
      remove: removeOutline,
    });
  }

  private readonly cartService = inject(CartService);
  private readonly websocket = inject(WebsocketService);

  public readonly isLoading = signal<boolean>(false);
  public readonly wsSays = this.websocket.carrito;
  public userId = signal<number>(0);

  public readonly cartSummary = resource({
    params: this.wsSays,
    loader: async () => {
      console.log(this.userId())
      this.userId.set(Number(localStorage.getItem('user_id')));
      console.log('me refresco');
      console.log(this.userId())
      return await this.cartService.getSummary(this.userId());
    },
  });

  async onEmptyCart(): Promise<void> {
    if (!this.userId) return;

    try {
      this.isLoading.set(true);
      await this.cartService.emptyCart(this.userId());
      this.cartSummary.set(undefined);
    } catch (e) {
      console.error(`Error vaciando carrito ${e}`);
    } finally {
      this.isLoading.set(false);
    }
  }

  async onDelete(productId: number): Promise<void> {
    if (!this.userId) return;

    try {
      this.isLoading.set(true);
      await this.cartService.removeProduct(this.userId(), productId);
    } catch (e) {
      console.error(`Error borrando producto: ${(e as Error).message}`);
    } finally {
      this.isLoading.set(false);
    }
  }

  async onChangedQuantity(
    productId: number,
    newQuantity: number
  ): Promise<void> {
    if (!this.userId) return;

    try {
      this.isLoading.set(true);
      await this.cartService.updateProductQuantity(
        this.userId(),
        productId,
        newQuantity
      );
    } catch (e) {
      console.error(`Error actualizando cantidad: ${(e as Error).message}`);
    } finally {
      this.isLoading.set(false);
    }
  }

  async onCheckout(): Promise<void> {
    if (!this.userId) return;

    try {
      this.isLoading.set(true);
      const result = await this.cartService.checkout(this.userId());
      console.log('Compra finalizada exitosamente:', result);

      // reseteo el carrito después de la compra
      this.cartSummary.set(undefined);
    } catch (e) {
      console.error(`Error finalizando compra: ${e}`);
      alert('Error al finalizar la compra. Por favor, intente nuevamente.');
    } finally {
      this.isLoading.set(false);
    }
  }
}
